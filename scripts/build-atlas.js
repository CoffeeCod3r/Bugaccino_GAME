// Składa klatki z art-src/<nazwa>/ w atlas public/assets/<nazwa>.png + .json (Phaser, JSON Hash).
//
//   npm run atlas          wszystkie foldery z art-src
//   npm run atlas -- mug   tylko wybrane
//
// 1. Jeśli nie ma art-src/<nazwa>/sorted/, tworzy go: tnie spritesheety (PNG z plikiem JSON
//    o tej samej nazwie) na klatki, a pozostałe PNG kopiuje. Oryginałów nie zmienia.
//    Po podmianie oryginałów usuń sorted/, żeby powstał od nowa.
// 2. Układa klatki z sorted/ w jednym obrazie, bez skalowania i wygładzania.
import fs from 'node:fs';
import path from 'node:path';
import { PNG } from 'pngjs';

const ROOT = path.join(import.meta.dirname, '..');
const SOURCE = path.join(ROOT, 'art-src');
const TARGET = path.join(ROOT, 'public', 'assets');
const ATLAS_WIDTH = 512;
const PADDING = 2; // odstęp, żeby sąsiednie klatki nie przebijały

const readPng = (file) => PNG.sync.read(fs.readFileSync(file));
const listPngs = (dir) => fs.readdirSync(dir).filter((file) => /\.png$/i.test(file));
const cleanName = (name) => name.toLowerCase().replace(/\s+/g, '_');

function sortFrames(dir, sorted) {
  fs.mkdirSync(sorted);
  for (const file of listPngs(dir)) {
    const name = path.parse(file).name;
    const image = readPng(path.join(dir, file));
    const json = path.join(dir, `${name}.json`);

    const frames = fs.existsSync(json)
      ? Object.values(JSON.parse(fs.readFileSync(json, 'utf8')).frames).map(({ frame }) => frame)
      : [{ x: 0, y: 0, w: image.width, h: image.height }];

    frames.forEach(({ x, y, w, h }, index) => {
      const frame = new PNG({ width: w, height: h });
      PNG.bitblt(image, frame, x, y, w, h, 0, 0);
      const numbered = !fs.existsSync(json) && /_\d+$/.test(name);
      const frameName = cleanName(numbered ? name : `${name}_${index}`);
      fs.writeFileSync(path.join(sorted, `${frameName}.png`), PNG.sync.write(frame));
    });
  }
}

function buildAtlas(name) {
  const dir = path.join(SOURCE, name);
  const sorted = path.join(dir, 'sorted');
  if (!fs.existsSync(sorted)) sortFrames(dir, sorted);

  const images = listPngs(sorted)
    .map((file) => ({ key: path.parse(file).name, image: readPng(path.join(sorted, file)) }))
    // Najwyższe najpierw, żeby rzędy były równe. Numery klatek po kolei: 2 przed 10.
    .sort((a, b) => b.image.height - a.image.height || a.key.localeCompare(b.key, 'en', { numeric: true }));
  if (images.length === 0) throw new Error(`Brak klatek PNG w ${sorted}`);

  const width = Math.max(ATLAS_WIDTH, ...images.map(({ image }) => image.width));
  let x = 0;
  let y = 0;
  let rowHeight = 0;
  for (const item of images) {
    if (x + item.image.width > width) {
      x = 0;
      y += rowHeight + PADDING;
      rowHeight = 0;
    }
    Object.assign(item, { x, y });
    x += item.image.width + PADDING;
    rowHeight = Math.max(rowHeight, item.image.height);
  }
  const height = y + rowHeight;

  const atlas = new PNG({ width, height });
  const frames = {};
  for (const { key, image, x, y } of images) {
    const { width: w, height: h } = image;
    PNG.bitblt(image, atlas, 0, 0, w, h, x, y);
    frames[key] = {
      frame: { x, y, w, h },
      rotated: false,
      trimmed: false,
      spriteSourceSize: { x: 0, y: 0, w, h },
      sourceSize: { w, h },
    };
  }

  const meta = { image: `${name}.png`, format: 'RGBA8888', size: { w: width, h: height }, scale: '1' };
  fs.mkdirSync(TARGET, { recursive: true });
  fs.writeFileSync(path.join(TARGET, `${name}.png`), PNG.sync.write(atlas, { deflateLevel: 9 }));
  fs.writeFileSync(path.join(TARGET, `${name}.json`), JSON.stringify({ frames, meta }));
  console.log(`${name}: ${images.length} klatek, atlas ${width}x${height}`);
}

const requested = process.argv.slice(2);
const folders = fs
  .readdirSync(SOURCE, { withFileTypes: true })
  .filter((entry) => entry.isDirectory())
  .map((entry) => entry.name);
for (const name of requested.length > 0 ? requested : folders) buildAtlas(name);
