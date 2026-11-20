const app = require('./app');
const { connectDB } = require('./config/db');

const PORT = process.env.PORT || 5000;

const startServer = async () => {
  await connectDB();
  
  app.listen(PORT, () => {
    console.log(`
=====================================================
  JARVIS — Personal AI Assistant Server Online
=====================================================
  [URL]      http://localhost:${PORT}
  [Health]   http://localhost:${PORT}/api/health
  [Provider] ${process.env.AI_PROVIDER || 'ollama'}
=====================================================
    `);
  });
};

startServer();
