// Server-Sent Events: anunță doar că s-a schimbat ceva, fără date
const clienti = new Set();

function evenimente(req, res) {
  res.set({ 'Content-Type': 'text/event-stream', 'Cache-Control': 'no-cache', 'X-Accel-Buffering': 'no' });
  res.write(': ok\n\n');
  clienti.add(res);
  req.on('close', () => clienti.delete(res));
}

function anunta(req, res, next) {
  if (req.method !== 'GET') {
    res.on('finish', () => {
      if (res.statusCode < 300) clienti.forEach((c) => c.write('data: 1\n\n'));
    });
  }
  next();
}

module.exports = { evenimente, anunta };
