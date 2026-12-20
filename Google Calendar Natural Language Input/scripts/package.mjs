// Builds the zip to upload to the Chrome Web Store: dist/gcal-nl-input-v<version>.zip
// Fails if manifest.json and package.json disagree on the version.
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import archiver from 'archiver';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const extensionDir = path.join(root, 'chrome-extension');
const manifest = JSON.parse(fs.readFileSync(path.join(extensionDir, 'manifest.json'), 'utf8'));
const pkg = JSON.parse(fs.readFileSync(path.join(root, 'package.json'), 'utf8'));

if (manifest.version !== pkg.version) {
  console.error(`Version mismatch: manifest.json is ${manifest.version}, package.json is ${pkg.version}. Bump both.`);
  process.exit(1);
}

const distDir = path.join(root, 'dist');
fs.mkdirSync(distDir, { recursive: true });
const zipPath = path.join(distDir, `gcal-nl-input-v${manifest.version}.zip`);

const output = fs.createWriteStream(zipPath);
const archive = archiver('zip', { zlib: { level: 9 } });
archive.on('warning', (err) => { throw err; });
archive.on('error', (err) => { throw err; });
output.on('close', () => {
  console.log(`Created ${path.relative(root, zipPath)} (${(archive.pointer() / 1024).toFixed(1)} KB)`);
});
archive.pipe(output);
archive.glob('**/*', { cwd: extensionDir, ignore: ['**/.DS_Store'] });
await archive.finalize();
