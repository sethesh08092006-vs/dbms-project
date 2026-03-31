require('dotenv').config();
const initDb = require('./backend/models/initDb');

const PORT = process.env.PORT || 4000;

(async () => {
  try {
    await initDb();
    const app = require('./backend/server');
    app.listen(PORT, () => {
      console.log(`Customer Service Portal backend running on http://localhost:${PORT}`);
    });
  } catch (err) {
    console.error('Failed to initialize database:', err);
    process.exit(1);
  }
})();

