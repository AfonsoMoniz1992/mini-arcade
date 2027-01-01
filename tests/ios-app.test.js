const fs = require('node:fs');
const path = require('node:path');
const assert = require('node:assert/strict');

const root = path.join(__dirname, '..');
const read = (file) => fs.readFileSync(path.join(root, file), 'utf8');
const project = read('MiniArcade.xcodeproj/project.pbxproj');

for (const file of [
  'MiniArcade/MiniArcadeApp.swift',
  'MiniArcade/ContentView.swift',
  'MiniArcade/ArcadeWebView.swift',
  'MiniArcade/Info.plist',
  'MiniArcade/Assets.xcassets/AppIcon.appiconset/AppIcon.png',
  'MiniArcade.xcodeproj/xcshareddata/xcschemes/MiniArcade.xcscheme',
]) {
  assert.ok(fs.existsSync(path.join(root, file)), `missing iOS file: ${file}`);
}

for (const resource of ['index.html', 'css', 'js', 'jogos']) {
  assert.ok(project.includes(`path = ${resource};`), `missing resource reference: ${resource}`);
  assert.ok(project.includes(`${resource} in Resources`), `resource is not in the bundle: ${resource}`);
}

for (const source of ['MiniArcadeApp.swift', 'ContentView.swift', 'ArcadeWebView.swift']) {
  assert.ok(project.includes(`${source} in Sources`), `source is not compiled: ${source}`);
}

const webView = read('MiniArcade/ArcadeWebView.swift');
assert.match(webView, /loadFileURL\(indexURL, allowingReadAccessTo: rootURL\)/);
assert.match(webView, /configuration\.websiteDataStore = \.default\(\)/);
assert.match(webView, /WKNavigationDelegate/);

const htmlFiles = [path.join(root, 'index.html')];
for (const entry of fs.readdirSync(path.join(root, 'jogos'), { withFileTypes: true })) {
  if (entry.isDirectory()) htmlFiles.push(path.join(root, 'jogos', entry.name, 'index.html'));
}

for (const file of htmlFiles) {
  assert.ok(fs.existsSync(file), `missing page: ${file}`);
  const html = fs.readFileSync(file, 'utf8');
  for (const match of html.matchAll(/(?:src|href)=["']([^"']+)["']/g)) {
    const reference = match[1];
    if (/^(?:[a-z]+:|\/\/|#)/i.test(reference)) continue;
    const localPath = reference.split('#')[0].split('?')[0];
    if (!localPath) continue;
    const resolved = path.resolve(path.dirname(file), localPath);
    assert.ok(resolved === root || resolved.startsWith(root + path.sep), `external local reference in ${file}: ${reference}`);
    assert.ok(fs.existsSync(resolved), `broken reference in ${path.relative(root, file)}: ${reference}`);
    assert.ok(!fs.statSync(resolved).isDirectory(), `directory reference in ${path.relative(root, file)}; use index.html: ${reference}`);
  }
}

for (const match of read('index.html').matchAll(/url:'([^']+)'/g)) {
  const resolved = path.resolve(root, match[1]);
  assert.ok(fs.existsSync(resolved), `broken game URL: ${match[1]}`);
  assert.ok(fs.statSync(resolved).isFile(), `game URL must name index.html: ${match[1]}`);
}

console.log('PASS iOS project, bundled resources, and local page references');
