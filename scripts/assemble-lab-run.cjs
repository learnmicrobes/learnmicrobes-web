const fs = require('node:fs');
const { createHash } = require('node:crypto');

// Keep the transfer parts outside public. Serve one seekable MP4 per free episode.
const episodes = [
  ['sputum', 10, '3335f4ee527e1fc9d4eabd6b70b57df195fa0c67a8b8ad0b7da86ea45e5c1914'],
  ['urine', 9, '7774134602fbf22ba60ec075d82ce8a40dde2433b6187fdb4ed6820e2dd2df7f'],
  ['blood', 8, '9e8a2b7f524eff5eca4cf1ebc68cb521e409f929b95712cea7dc4a0e22d86c1f'],
  ['wound', 6, 'f8cbbce66bb57ef9dd091796e4678e13d9482a6c3ec91a13627db05d8259ba19'],
  ['stool', 13, 'ad6d7d86fdb9e110c3cff40ccb431d0f6f40c99ed7fcba1489542ba89b4589d0'],
  ['csf', 15, '15227fcab586583b7eb059d9b85dcaed01e929d2be3ed00db74aaf2c35e2b589'],
  ['staphylococcus-aureus', 55, '1600a6906a244ba5b28651b79e081cc314beb3bc04e24cdbda7e157177e7d9fa']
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
