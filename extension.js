const fs = require('fs');
const net = require('net');
const os = require('os');
const path = require('path');
const vscode = require('vscode');

const socketDir = path.join(os.homedir(), '.hosted-clipboard');

function handleCopy(socket) {
  const chunks = [];
  socket.on('error', () => {});
  socket.on('data', (chunk) => chunks.push(chunk));
  socket.on('end', async () => {
    // Browsers only allow clipboard writes from the focused tab.
    if (!vscode.window.state.focused) return socket.end('unfocused');
    try {
      await vscode.env.clipboard.writeText(Buffer.concat(chunks).toString('utf8'));
      socket.end('ok');
    } catch {
      socket.end('failed');
    }
  });
}

function activate(context) {
  fs.mkdirSync(socketDir, { recursive: true, mode: 0o700 });
  const socketPath = path.join(socketDir, `${process.pid}.sock`);
  fs.rmSync(socketPath, { force: true });

  const server = net.createServer({ allowHalfOpen: true }, handleCopy);
  server.on('error', (error) => console.error('hosted-clipboard:', error));
  server.listen(socketPath);
  context.subscriptions.push({ dispose: () => server.close() });

  const env = context.environmentVariableCollection;
  env.description = 'Lets terminal programs copy to your clipboard';
  env.prepend('PATH', path.join(context.extensionPath, 'bin') + path.delimiter);
  env.replace('HOSTED_CLIPBOARD_NODE', process.execPath);
  // Programs only try wl-copy when this is set.
  env.replace('WAYLAND_DISPLAY', 'hosted-clipboard');
}

module.exports = { activate };
