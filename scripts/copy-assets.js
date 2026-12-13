
const fs = require('fs');
const path = require('path');

const root = path.join(__dirname, '..');

const source = path.join(
  root,
  'node_modules',
  '@fortawesome',
  'fontawesome-free'
);

const destination = path.join(
  root,
  'assets',
  'fontawesome'
);

const cssSource = path.join(source, 'css', 'all.min.css');
const cssDestination = path.join(
  destination,
  'css',
  'all.min.css'
);

const fontsSource = path.join(source, 'webfonts');
const fontsDestination = path.join(destination, 'webfonts');

if (!fs.existsSync(cssSource)) {
  throw new Error('FontAwesome CSS tidak ditemukan: ' + cssSource);
}

if (!fs.existsSync(fontsSource)) {
  throw new Error('FontAwesome webfonts tidak ditemukan: ' + fontsSource);
}

fs.mkdirSync(path.dirname(cssDestination), { recursive: true });
fs.copyFileSync(cssSource, cssDestination);

fs.cpSync(fontsSource, fontsDestination, {
  recursive: true
});

console.log('FontAwesome berhasil disalin ke folder assets.');
