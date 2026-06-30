const app = require('./app');

const PORT = process.env.PORT || 3000;

app.listen(PORT, () => {
  console.log(`===================================================`);
  console.log(`  Smart Budget Tracker server is running on:`);
  console.log(`  👉 http://localhost:${PORT}`);
  console.log(`===================================================`);
});
