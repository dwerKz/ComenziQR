const express = require('express');
const path = require('path');
const fs = require('fs/promises');
const upload = require('../../middleware/upload.middleware');

let sharp = null;
try {
  sharp = require('sharp');
} catch {
  console.warn('Pachetul "sharp" nu e instalat; imaginile încărcate nu vor fi redimensionate automat.');
}

const router = express.Router();

router.post('/', (req, res) => {
  upload.single('imagine')(req, res, async (eroareUpload) => {
    if (eroareUpload) {
      return res.status(400).json({ eroare: eroareUpload.message });
    }
    if (!req.file) {
      return res.status(400).json({ eroare: 'Niciun fișier primit' });
    }

    if (!sharp) {
      return res.status(201).json({ url: '/uploads/' + req.file.filename });
    }

    const caleOriginala = req.file.path;
    const numeRedimensionat = path.parse(req.file.filename).name + '-redim.jpg';
    const caleRedimensionata = path.join(path.dirname(caleOriginala), numeRedimensionat);

    try {
      await sharp(caleOriginala)
        .resize({ width: 1200, height: 1200, fit: 'inside', withoutEnlargement: true })
        .jpeg({ quality: 80 })
        .toFile(caleRedimensionata);

      await fs.unlink(caleOriginala);

      res.status(201).json({ url: '/uploads/' + numeRedimensionat });
    } catch (eroareRedimensionare) {
      console.warn('Redimensionarea a eșuat, se păstrează imaginea originală:', eroareRedimensionare.message);
      res.status(201).json({ url: '/uploads/' + req.file.filename });
    }
  });
});

module.exports = router;
