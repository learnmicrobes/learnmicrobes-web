const fs = require('node:fs');
const { createHash } = require('node:crypto');

// Keep the transfer parts outside public. Serve one seekable MP4 per free episode.
const episodes = [
  ['escherichia-coli', 35, '00028c5c17b8f0013d0ed904f8ac06aeb07e1206466a08f1dca6cc79e8d499c9', '21ecedd63f454773d15816db4cebefbe4156446d990628abf158ba088ec3dc16'],
  ['sputum', 9, 'f12215e09b9948bb846c467b8b00d4a0940a660b6b6c079a5ba8d33dfa043286', '27bff1466084e953d9ef6e3c50c19476fcf1811a9067677d341fe25d42af5529'],
  ['urine', 10, 'fc6e823ad147b8ead60b0f85c730d66a31eb8f8908a742b3d5d46bb4dd1a1a3a', '29070608c099760e0d2db07d833ad373b333e97660af1af3a7915c39eb990bf8'],
  ['blood', 8, '3997557624b6e86c1937545da76fbdca69afcc04dc1eca08b7c1117919c617c9', '80a0327c0a08ea2f77ae9a0578642a72c1e1c04dc45d6ca6c42a0a70a1ed48b1'],
  ['wound', 5, 'b22001a002ece78388c5975bec8dba0af70da96476c7383fc90436e01e4ec138', 'baeb85ba8dbb449ca3fadccf65870661a2e8e69d161e41af5a25ecbe18b55654'],
  ['stool', 12, 'ced666ac88b1353825db5963d4dfeccb31ea20399c796fc5716a1294e2ee366a', '5af9b5d24e98c169717cd09c2c9e99a11e5f67fb7e1524f5bad27dffd0075d84'],
  ['csf', 14, 'f7bc0b1678e03c2a9194a44ac4c73103233a1c6f214dc119ee96f3fa772ffd2e', 'c90948240388f366b0d90f242c0305b9e547bda65d29cdbb4af8f969a0fa2763'],
  ['staphylococcus-aureus', 48, 'a5e500a5475f66b3ff5642c4ff9672cd56a83c6d294ceb85225efbc3dc10785b', '4c64a89ec5bb73ffc13bec6a373ef7a5dd559c0ca674b5b75a9a6e796e0dd5dd']
];

for (const [slug, parts, hash, captionHash] of episodes) {
  const movie = Buffer.concat(Array.from({ length: parts }, (_, index) =>
    fs.readFileSync('media/lab-run/' + slug + '.' + index)
  ));
  if (createHash('sha256').update(movie).digest('hex') !== hash) {
    throw new Error('Lab Run ' + slug + ' failed its integrity check');
  }
  const captions = fs.readFileSync('public/lab-run/' + slug + '.vtt');
  if (createHash('sha256').update(captions).digest('hex') !== captionHash) {
    throw new Error('Lab Run ' + slug + ' captions failed their integrity check');
  }
  fs.writeFileSync('public/lab-run/' + slug + '.mp4', movie);
}
