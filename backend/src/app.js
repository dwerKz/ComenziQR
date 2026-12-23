require('dotenv').config();
const express = require('express');
const cors = require('cors');
const path = require('path');
const meniuRoutes = require('./routes/meniu.routes');
const meseRoutes = require('./routes/mese.routes');
const comenziRoutes = require('./routes/comenzi.routes');
const viziteRoutes = require('./routes/vizite.routes');
const authRoutes = require('./routes/auth.routes');
const adminCategoriiRoutes = require('./routes/admin/categorii.routes');
const adminProduseRoutes = require('./routes/admin/produse.routes');
const adminUploadRoutes = require('./routes/admin/upload.routes');
const adminComenziRoutes = require('./routes/admin/comenzi.routes');
const adminMeseRoutes = require('./routes/admin/mese.routes');
const adminViziteRoutes = require('./routes/admin/vizite.routes');
const asyncHandler = require('./utils/asyncHandler');
const statistici = require('./controllers/admin/statistici.controller');
const { verificaAdmin, permite } = require('./middleware/auth.middleware');

const app = express();
// În spatele proxy-ului Render, altfel toți au același IP la limita de login
if (process.env.RENDER) app.set('trust proxy', 1);

app.use(cors({ origin: process.env.CORS_ORIGIN || false }));
app.use(express.json());
app.use('/uploads', express.static(path.join(__dirname, '../uploads')));

const { evenimente, anunta } = require('./utils/live');
app.use('/api', anunta);
app.get('/api/evenimente', evenimente);
app.use('/api/meniu', meniuRoutes);
app.use('/api/mese', meseRoutes);
app.use('/api/comenzi', comenziRoutes);
app.use('/api/vizite', viziteRoutes);
app.use('/api/admin/auth', authRoutes);
app.use('/api/admin/categorii', verificaAdmin, permite('admin'), adminCategoriiRoutes);
app.use('/api/admin/produse', verificaAdmin, permite('admin'), adminProduseRoutes);
app.use('/api/admin/upload', verificaAdmin, permite('admin'), adminUploadRoutes);
app.use('/api/admin/comenzi', verificaAdmin, adminComenziRoutes);
app.use('/api/admin/mese', verificaAdmin, permite('admin', 'ospatar'), adminMeseRoutes);
app.use('/api/admin/vizite', verificaAdmin, permite('admin', 'ospatar'), adminViziteRoutes);

app.get('/api/admin/statistici', verificaAdmin, permite('admin'), asyncHandler(statistici));

// În producție backendul servește și frontendul compilat
const dist = path.join(__dirname, '../../frontend/dist');
if (require('fs').existsSync(dist)) {
  app.use(express.static(dist));
  app.get(/^\/(?!api|uploads).*/, (req, res) => res.sendFile(path.join(dist, 'index.html')));
}

app.use((req, res) => {
  res.status(404).json({ eroare: 'Ruta nu există' });
});

app.use((err, req, res, next) => {
  console.error(err);

  if (err.code === 'P2025') {
    return res.status(404).json({ eroare: 'Resursa nu a fost găsită' });
  }
  if (err.code === 'P2002') {
    return res.status(409).json({ eroare: 'Există deja o înregistrare cu această valoare' });
  }
  if (err.code === 'P2003') {
    return res.status(409).json({ eroare: 'Operația încalcă o relație existentă în date' });
  }

  res.status(500).json({ eroare: 'Eroare de server' });
});

if (require.main === module) {
  if ((process.env.JWT_SECRET || '').length < 32) {
    throw new Error('JWT_SECRET trebuie să aibă minim 32 de caractere (vezi .env.example)');
  }
  const port = process.env.PORT || 4000;
  app.listen(port, () => console.log('Server pornit pe portul ' + port));
}

module.exports = app;
