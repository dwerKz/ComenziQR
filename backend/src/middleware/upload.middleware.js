const multer = require('multer');
const path = require('path');
const crypto = require('crypto');

// Extensia vine din tipul permis, nu din numele trimis de client (SVG/HTML = XSS)
const EXTENSII = { 'image/jpeg': '.jpg', 'image/png': '.png', 'image/webp': '.webp', 'image/gif': '.gif' };

const storage = multer.diskStorage({
  destination: path.join(__dirname, '../../uploads'),
  filename: (req, file, cb) => {
    cb(null, crypto.randomUUID() + EXTENSII[file.mimetype]);
  },
});

function filtruFisier(req, file, cb) {
  if (!EXTENSII[file.mimetype]) {
    return cb(new Error('Fișierul trebuie să fie JPG, PNG, WebP sau GIF'));
  }
  cb(null, true);
}

const upload = multer({ storage, fileFilter: filtruFisier, limits: { fileSize: 5 * 1024 * 1024 } });

module.exports = upload;
