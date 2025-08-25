// socket.js
const { Server } = require("socket.io");

let io;
const userSocketMap = {};

function initializeSocket(server) {
    io = new Server(server, {
        cors: { origin: "*" }
    });

    io.on("connection", (socket) => {
        const userId = socket.handshake.query.userId;
        console.log("User Connected", userId);

        if (userId) userSocketMap[userId] = socket.id;

        io.emit("getOnlineUsers", Object.keys(userSocketMap));

        socket.on("disconnect", () => {
            console.log("User Disconnected", userId);
            delete userSocketMap[userId];
            io.emit("getOnlineUsers", Object.keys(userSocketMap));
        });
    });
}

function getIO() {
    return io;
}

function getUserSocketMap() {
    return userSocketMap;
}

module.exports = { initializeSocket, getIO, getUserSocketMap };
