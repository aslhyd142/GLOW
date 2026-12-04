require('dotenv').config();

const express = require('express');
const cors = require('cors');
const authRoutes = require('./routes/auth.routes');

const app = express();
const port = Number(process.env.PORT || 4000);

app.use(cors());
app.use(express.json());
app.use('/api/auth', authRoutes);

app.listen(port, () => {
  console.log(`Glow Girl API listening on port ${port}`);
});
