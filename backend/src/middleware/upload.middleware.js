const multer = require('multer');
const path = require('path');
const crypto = require('crypto');

const storage = multer.diskStorage({
  destination: path.join(__dirname, '../../uploads'),
  filename: (req, file, cb) => {
    cb(null, crypto.randomUUID() + path.extname(file.originalname));
  },
});

function filtruFisier(req, file, cb) {
  if (!file.mimetype.startsWith('image/')) {
    return cb(new Error('Fișierul trebuie să fie o imagine'));
  }
  cb(null, true);
}

const upload = multer({ storage, fileFilter: filtruFisier, limits: { fileSize: 5 * 1024 * 1024 } });

module.exports = upload;
