require('dotenv').config();
const express = require('express');
const cors = require('cors');

const app = express();
app.use(cors());
app.use(express.json());

app.get('/api/test', (req, res) => {
  res.json({ status: 'TechPath is running!' });
});

app.post('/api/register', (req, res) => {
  res.json({ success: true, message: 'Register working' });
});

app.post('/api/login', (req, res) => {
  res.json({ success: true, message: 'Login working' });
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`✅ TechPath running on http://localhost:${PORT}`);
});
