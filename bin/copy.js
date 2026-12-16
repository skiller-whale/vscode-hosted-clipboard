const fs = require('fs');
const net = require('net');
const os = require('os');
const path = require('path');

const socketDir = path.join(os.homedir(), '.hosted-clipboard');
const TIMEOUT_MS = 3000;

// Follows wl-copy: text comes from the arguments, or stdin if there are none.
function readInput(args) {
  const words = [];
  for (let i = 0; i < args.length; i++) {
    const arg = args[i];
    if (arg === '--') {
      words.push(...args.slice(i + 1));
      break;
    }
    if (['-t', '--type', '-s', '--seat'].includes(arg)) i++;
    else if (!arg.startsWith('-')) words.push(arg);
  }
  return words.length ? Buffer.from(words.join(' ')) : fs.readFileSync(0);
}

function offer(socketPath, text) {
  return new Promise((resolve, reject) => {
    let reply = '';
    const socket = net.connect(socketPath, () => socket.end(text));
    socket.on('data', (data) => (reply += data));
    socket.on('end', () => (reply === 'ok' ? resolve() : reject(new Error(reply))));
    socket.on('error', (error) => {
      // The editor window that owned this socket has gone.
      if (error.code === 'ECONNREFUSED') fs.rmSync(socketPath, { force: true });
      reject(error);
    });
  });
}

function fail() {
  console.error('wl-copy: no focused editor window accepted the text');
  process.exit(1);
}

const args = process.argv.slice(2);
// Browsers have no primary selection, and clearing the clipboard isn't supported.
if (args.some((arg) => ['-p', '--primary', '-c', '--clear'].includes(arg))) process.exit(0);

const text = readInput(args);
const sockets = fs.existsSync(socketDir) ? fs.readdirSync(socketDir) : [];
setTimeout(fail, TIMEOUT_MS);
Promise.any(sockets.map((name) => offer(path.join(socketDir, name), text))).then(() => process.exit(0), fail);
