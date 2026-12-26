const fs = require('node:fs');
const { createHash } = require('node:crypto');

// Keep the transfer parts outside public. Serve one seekable MP4 per free episode.
const episodes = [
  ['staphylococcus-aureus-desktop', 3, '48925c3adfc1b34249eabee65f6293ac12aa640bce1e7b9f4c9f63b950ee9b99', '754d1602e455757e87c401673df07c43e504aeba54b2badb2cf0f48131a58e3d', 'staphylococcus-aureus-web2'],
  ['staphylococcus-aureus-mobile', 3, '31d6079efa92b72693ee98b0f29357edaf190a04b6a8bb4e0abae3833a33bdf4', '754d1602e455757e87c401673df07c43e504aeba54b2badb2cf0f48131a58e3d', 'staphylococcus-aureus-web2'],
  ['staphylococcus-epidermidis-desktop', 3, '631a27a38802d6c1a9b5abe7af6f9242c2eb679982ad5311e60377f52e09bde1', '4370bde8724e16c1f98ace837c9a5e1463814d0c0bdce947e68160ed97a0fdef', 'staphylococcus-epidermidis-web2'],
  ['staphylococcus-epidermidis-mobile', 3, 'f21145c327f3e8070179b2e41c576826b4a083153044b31c8fec95506951991a', '4370bde8724e16c1f98ace837c9a5e1463814d0c0bdce947e68160ed97a0fdef', 'staphylococcus-epidermidis-web2'],
  ['staphylococcus-epidermidis', 28, 'da6fe37d0250e0d099255d33b2b9771254c39f63cf2df2d98b8acdd7a4fc38a1', 'e94b7b44ad65d2fef258f8b2f2b248ef1148a531843a7b78916363eda652f67b'],
  ['klebsiella-pneumoniae', 34, '409b61e138f7e3953536c0add87dfe9d88bdc80b56bdffd5e17ed2a928d55ce8', '4c602fbb06f12b888528de0869914651e89ae007e30477b216e93df0d7b4ede2'],
  ['klebsiella-oxytoca', 32, '89c680140352d18f50d63f13caea8f00270e1868815e8bc79fa84461e82f20bd', 'dc1db3f17c0a1d826e398092c4e1976bce0f886db6ba8de4352c229e5bcb973e'],
  ['escherichia-coli', 35, '00028c5c17b8f0013d0ed904f8ac06aeb07e1206466a08f1dca6cc79e8d499c9', '21ecedd63f454773d15816db4cebefbe4156446d990628abf158ba088ec3dc16'],
  ['sputum', 9, 'f12215e09b9948bb846c467b8b00d4a0940a660b6b6c079a5ba8d33dfa043286', '27bff1466084e953d9ef6e3c50c19476fcf1811a9067677d341fe25d42af5529'],
  ['urine', 10, 'fc6e823ad147b8ead60b0f85c730d66a31eb8f8908a742b3d5d46bb4dd1a1a3a', '29070608c099760e0d2db07d833ad373b333e97660af1af3a7915c39eb990bf8'],
  ['blood', 8, '3997557624b6e86c1937545da76fbdca69afcc04dc1eca08b7c1117919c617c9', '80a0327c0a08ea2f77ae9a0578642a72c1e1c04dc45d6ca6c42a0a70a1ed48b1'],
  ['wound', 5, 'b22001a002ece78388c5975bec8dba0af70da96476c7383fc90436e01e4ec138', 'baeb85ba8dbb449ca3fadccf65870661a2e8e69d161e41af5a25ecbe18b55654'],
  ['stool', 12, 'ced666ac88b1353825db5963d4dfeccb31ea20399c796fc5716a1294e2ee366a', '5af9b5d24e98c169717cd09c2c9e99a11e5f67fb7e1524f5bad27dffd0075d84'],
  ['csf', 14, 'f7bc0b1678e03c2a9194a44ac4c73103233a1c6f214dc119ee96f3fa772ffd2e', 'c90948240388f366b0d90f242c0305b9e547bda65d29cdbb4af8f969a0fa2763'],
  ['staphylococcus-aureus', 48, 'a5e500a5475f66b3ff5642c4ff9672cd56a83c6d294ceb85225efbc3dc10785b', '4c64a89ec5bb73ffc13bec6a373ef7a5dd559c0ca674b5b75a9a6e796e0dd5dd']
];

for (const [slug, parts, hash, captionHash, captionSlug = slug] of episodes) {
  const movie = Buffer.concat(Array.from({ length: parts }, (_, index) =>
    fs.readFileSync('media/lab-run/' + slug + '.' + index)
  ));
  if (createHash('sha256').update(movie).digest('hex') !== hash) {
    throw new Error('Lab Run ' + slug + ' failed its integrity check');
  }
  const captions = fs.readFileSync('public/lab-run/' + captionSlug + '.vtt');
  if (createHash('sha256').update(captions).digest('hex') !== captionHash) {
    throw new Error('Lab Run ' + slug + ' captions failed their integrity check');
  }
  fs.writeFileSync('public/lab-run/' + slug + '.mp4', movie);
}
