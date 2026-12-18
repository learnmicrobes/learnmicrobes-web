const fs = require('node:fs');
const { createHash } = require('node:crypto');

// Keep the transfer parts outside public. Serve one seekable MP4.
const movie = Buffer.concat(Array.from({ length: 10 }, (_, index) =>
  fs.readFileSync('media/lab-run/sputum.' + index)
));
if (createHash('sha256').update(movie).digest('hex') !== '3335f4ee527e1fc9d4eabd6b70b57df195fa0c67a8b8ad0b7da86ea45e5c1914') {
  throw new Error('Lab Run episode 1 failed its integrity check');
}
fs.writeFileSync('public/lab-run/sputum.mp4', movie);
