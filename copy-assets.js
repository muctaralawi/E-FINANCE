const fs = require('fs');
const path = require('path');
const source = path.join(__dirname, '..', 'node_modules', '@fortawesome', 'fontawesome-free', 'css');
const fonts = path.join(__dirname, '..', 'node_modules', '@fortawesome', 'fontawesome-free', 'webfonts');
const target = path.join(__dirname, '..', 'assets', 'fontawesome');
fs.mkdirSync(path.join(target, 'css'), { recursive: true });
fs.mkdirSync(path.join(target, 'webfonts'), { recursive: true });
fs.copyFileSync(path.join(source, 'all.min.css'), path.join(target, 'css', 'all.min.css'));
for (const file of fs.readdirSync(fonts)) {
  fs.copyFileSync(path.join(fonts, file), path.join(target, 'webfonts', file));
}
console.log('Aset Font Awesome berhasil disiapkan secara lokal.');
