/**
 * Renders public/favicon.ico from public/favicon.svg with headless Chrome, the
 * same browser the prerender step already uses. No new dependency.
 *
 * The app icons (apple-touch-icon.png, icon-192.png, icon-512.png and
 * icon-maskable-512.png) are resized from the 3D notebook render, not from this
 * SVG, so this script leaves them alone.
 */
import { readFile, writeFile } from 'node:fs/promises';
import { existsSync } from 'node:fs';
import path from 'node:path';
import puppeteer from 'puppeteer-core';

const BROWSER_CANDIDATES = [
  process.env.PUPPETEER_EXECUTABLE_PATH,
  'C:/Program Files/Google/Chrome/Application/chrome.exe',
  'C:/Program Files (x86)/Google/Chrome/Application/chrome.exe',
  'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',
  'C:/Program Files/Microsoft/Edge/Application/msedge.exe'
];

const ROOT = process.cwd();
const svg = await readFile(path.join(ROOT, 'public/favicon.svg'), 'utf8');

const executablePath = BROWSER_CANDIDATES.find((c) => c && existsSync(c));
if (!executablePath) throw new Error('No Chrome or Edge found. Set PUPPETEER_EXECUTABLE_PATH.');

const browser = await puppeteer.launch({ executablePath, headless: true });

// favicon.ico carries 16, 32 and 48 as PNG payloads. The .ico container allows
// PNG entries and every browser that reads .ico at all supports them.
const icoSizes = [16, 32, 48];
const icoParts = [];

for (const size of icoSizes) {
  const page = await browser.newPage();
  await page.setViewport({ width: size, height: size, deviceScaleFactor: 1 });
  const sized = svg.replace('<svg ', '<svg width="' + size + '" height="' + size + '" ');
  await page.setContent(
    '<!doctype html><html><head><style>html,body{margin:0;padding:0;width:' + size +
    'px;height:' + size + 'px;overflow:hidden;background:transparent}svg{display:block}</style></head><body>' +
    sized + '</body></html>',
    { waitUntil: 'load' }
  );
  icoParts.push({ size, data: await page.screenshot({ type: 'png', omitBackground: true }) });
  await page.close();
}

const header = Buffer.alloc(6);
header.writeUInt16LE(0, 0); // reserved
header.writeUInt16LE(1, 2); // type: icon
header.writeUInt16LE(icoParts.length, 4);

let offset = 6 + icoParts.length * 16;
const entries = [];

for (const part of icoParts) {
  const entry = Buffer.alloc(16);
  entry.writeUInt8(part.size, 0); // width
  entry.writeUInt8(part.size, 1); // height
  entry.writeUInt8(0, 2); // palette colours
  entry.writeUInt8(0, 3); // reserved
  entry.writeUInt16LE(1, 4); // colour planes
  entry.writeUInt16LE(32, 6); // bits per pixel
  entry.writeUInt32LE(part.data.length, 8);
  entry.writeUInt32LE(offset, 12);
  offset += part.data.length;
  entries.push(entry);
}

await writeFile(
  path.join(ROOT, 'public/favicon.ico'),
  Buffer.concat([header, ...entries, ...icoParts.map((part) => part.data)])
);
console.log('wrote favicon.ico', icoSizes.join('/'));

await browser.close();
