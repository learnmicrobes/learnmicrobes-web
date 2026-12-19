const fs = require('node:fs');
const { createHash } = require('node:crypto');

// Keep the transfer parts outside public. Serve one seekable MP4 per free episode.
const episodes = [
  ['sputum', 10, '3335f4ee527e1fc9d4eabd6b70b57df195fa0c67a8b8ad0b7da86ea45e5c1914'],
  ['urine', 10, '5f31b807d0797c22040ed8970830a60d1ddceb04bf8331f1982919adaf3fe2d0'],
  ['blood', 8, 'dea5996362b5ef214dc4d59938ce59531e77310ed82cd5c283607461b05f1c71'],
  ['wound', 6, 'f8cbbce66bb57ef9dd091796e4678e13d9482a6c3ec91a13627db05d8259ba19']
];

for (const [slug, parts, hash] of episodes) {
  const movie = Buffer.concat(Array.from({ length: parts }, (_, index) =>
    fs.readFileSync('media/lab-run/' + slug + '.' + index)
  ));
  if (createHash('sha256').update(movie).digest('hex') !== hash) {
    throw new Error('Lab Run ' + slug + ' failed its integrity check');
  }
  fs.writeFileSync('public/lab-run/' + slug + '.mp4', movie);
}
