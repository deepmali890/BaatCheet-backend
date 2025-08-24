const express = require('express');
require('dotenv').config();
require('./src/db/config')
const cors = require('cors');

const http = require('http')

const app = express();

const server = http.createServer(app)

app.use(express.json({limit:"4mb"}));
app.use(cors())

app.use('/api/status', (req,res)=> res.send("server is running"))

const PORT = process.env.PORT || 1200;
app.listen(PORT, () => {
    console.log(`🚀 Server is live at: http://localhost:${PORT}`);
    console.log(`🌍 Environment: ${process.env.NODE_ENV || 'development'}`);
});
