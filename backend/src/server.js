require('dotenv').config();
const db = require('./config/db');
const app = require('./app');

const PORT = parseInt(process.env.PORT, 10) || 5050;

db.ready
  .then(() => {
    const server = app.listen(PORT, () => {
      console.log(`Corollary API + web app on http://localhost:${PORT}`);
      console.log(`Health check: http://localhost:${PORT}/api/health`);
    });
    server.on('error', (err) => {
      console.error(err.code === 'EADDRINUSE' ? `Port ${PORT} is busy. Set PORT in backend/.env.` : err);
      process.exit(1);
    });
  })
  .catch((err) => {
    console.error('Database failed to start:', err.message);
    console.error('If you use Supabase, check DATABASE_URL (use the Session pooler string, see README).');
    process.exit(1);
  });
