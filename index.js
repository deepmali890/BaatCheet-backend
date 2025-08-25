const express = require('express');
require('dotenv').config();
require('./src/db/config')
const cors = require('cors');
const authRoutes = require('./src/routes/user.routes')
const messageRoutes = require('./src/routes/message.routes')

const http = require('http');
const { initializeSocket } = require('./socket');

const app = express();

const server = http.createServer(app)




initializeSocket(server);


app.use(express.json({ limit: "4mb" }));
app.use(cors())

app.use('/api/status', (req, res) => res.send("server is running"))


app.use('/api/auth', authRoutes);
app.use('/api/message', messageRoutes)

const PORT = process.env.PORT || 1200;
server.listen(PORT, () => {
    console.log(`🚀 Server is live at: http://localhost:${PORT}`);
    console.log(`🌍 Environment: ${process.env.NODE_ENV || 'development'}`);
});
