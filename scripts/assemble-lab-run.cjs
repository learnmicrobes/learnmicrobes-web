const fs = require('node:fs');
const { createHash } = require('node:crypto');

// Keep the transfer parts outside public. Serve one seekable MP4 per free episode.
const episodes = [
  ['sputum', 10, '3335f4ee527e1fc9d4eabd6b70b57df195fa0c67a8b8ad0b7da86ea45e5c1914', '27bff1466084e953d9ef6e3c50c19476fcf1811a9067677d341fe25d42af5529'],
  ['urine', 9, '7774134602fbf22ba60ec075d82ce8a40dde2433b6187fdb4ed6820e2dd2df7f', '29070608c099760e0d2db07d833ad373b333e97660af1af3a7915c39eb990bf8'],
  ['blood', 8, '9e8a2b7f524eff5eca4cf1ebc68cb521e409f929b95712cea7dc4a0e22d86c1f', '80a0327c0a08ea2f77ae9a0578642a72c1e1c04dc45d6ca6c42a0a70a1ed48b1'],
  ['wound', 6, 'f8cbbce66bb57ef9dd091796e4678e13d9482a6c3ec91a13627db05d8259ba19', 'baeb85ba8dbb449ca3fadccf65870661a2e8e69d161e41af5a25ecbe18b55654'],
  ['stool', 13, 'ad6d7d86fdb9e110c3cff40ccb431d0f6f40c99ed7fcba1489542ba89b4589d0', '5af9b5d24e98c169717cd09c2c9e99a11e5f67fb7e1524f5bad27dffd0075d84'],
  ['csf', 15, '15227fcab586583b7eb059d9b85dcaed01e929d2be3ed00db74aaf2c35e2b589', 'c90948240388f366b0d90f242c0305b9e547bda65d29cdbb4af8f969a0fa2763'],
  ['staphylococcus-aureus', 55, '1600a6906a244ba5b28651b79e081cc314beb3bc04e24cdbda7e157177e7d9fa', '4c64a89ec5bb73ffc13bec6a373ef7a5dd559c0ca674b5b75a9a6e796e0dd5dd']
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
