// The cancel guide exactly as the app holds it (lib/cancellation-guides.ts), so every step a video
// shows is the app's own words and changes when the guide does. Prints JSON.
//   node tools/reels/howto/guide.js "Disney+" en
const ts = require('typescript');
const fs = require('fs');
const path = require('path');
const src = fs.readFileSync(path.join(__dirname, '../../../lib/cancellation-guides.ts'), 'utf8');
const js = ts.transpileModule(src, { compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2019 } }).outputText;
const mod = { exports: {} };
new Function('module', 'exports', 'require', js)(mod, mod.exports, require);
if (require.main === module) {
  const [name, lang = 'en'] = process.argv.slice(2);
  if (!mod.exports.hasCancellationGuide(name)) { console.error('no guide for ' + name); process.exit(1); }
  console.log(JSON.stringify(mod.exports.getCancellationGuide(name, lang)));
}
module.exports = mod.exports;
