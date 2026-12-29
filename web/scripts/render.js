/* Renders web/*.html from data/site-content.json.
   Usage: node scripts/render.js
   No dependencies. Blocks without structured edits render verbatim from rawBlocks. */
const fs = require('fs');
const path = require('path');
const CMS = require('../assets/render-core.js');

const web = path.resolve(__dirname, '..');
const content = JSON.parse(fs.readFileSync(path.join(web, 'data', 'site-content.json'), 'utf8'));
const files = fs.readdirSync(web).filter((f) => f.endsWith('.html'));
const map = {};
files.forEach((f) => { map[f] = fs.readFileSync(path.join(web, f), 'utf8'); });

const rendered = CMS.renderAll(content, map);
let changed = 0;
files.forEach((f) => {
  if (rendered[f] !== map[f]) {
    fs.writeFileSync(path.join(web, f), rendered[f], 'utf8');
    changed++;
    console.log('rendered', f);
  }
});
console.log('Done. Files changed:', changed);
