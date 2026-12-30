// Optimize only the exported copies; preserve the original images in public/.
const sharp = require('sharp');
const fs = require('node:fs/promises');
const path = require('node:path');

const assets = [
  ['images/hero.jpg', 1200, 'jpeg', 80],
  ['images/logo.png', 192, 'png', 90],
  ['projects/tnabbah.jpg', 1100, 'jpeg', 80],
  ['projects/hiremail.jpg', 1100, 'jpeg', 80],
];

async function main() {
  for (const [relative, size, format, quality] of assets) {
    const file = path.join('out', relative);
    const original = await fs.readFile(file);
    let image = sharp(original).rotate().resize({
      width: size, height: size, fit: 'inside', withoutEnlargement: true
    });
    image = format === 'png' ? image.png({ compressionLevel: 9, palette: true, quality }) : image.jpeg({ quality, mozjpeg: true });
    const optimized = await image.toBuffer();
    if (optimized.length < original.length) await fs.writeFile(file, optimized);
    console.log(relative + ': ' + original.length + ' -> ' + Math.min(original.length, optimized.length) + ' bytes');
  }
}
main().catch(error => { console.error(error); process.exitCode = 1; });
