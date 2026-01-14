const express = require("express");
const app = express();
const http = require("http").createServer(app);
const io = require("socket.io")(http);

app.use(express.static("public"));

let players = {};

io.on("connection", socket => {
    console.log("Player connected:", socket.id);

    players[socket.id] = {
        x: 0,
        z: 0
    };

    socket.emit("currentPlayers", players);
    socket.broadcast.emit("newPlayer", { id: socket.id, player: players[socket.id] });

    socket.on("move", data => {
        players[socket.id] = data;
        socket.broadcast.emit("playerMoved", { id: socket.id, player: data });
    });

    socket.on("disconnect", () => {
        delete players[socket.id];
        io.emit("playerDisconnected", socket.id);
        console.log("Player disconnected:", socket.id);
    });
});

http.listen(3000, () => {
    console.log("Server running on http://localhost:3000");
});
