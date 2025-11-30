const express = require('express');
ws.playerName = data.playerName || 'guest';
rooms[roomId].clients.add(ws);
// 回傳房間目前狀態
ws.send(JSON.stringify({ type: 'room-state', board: rooms[roomId].board, turn: rooms[roomId].turn }));
// 廣播有人加入
broadcastRoom(roomId, { type: 'player-joined', playerName: ws.playerName });
}


if (data.type === 'move') {
const { room: roomId, x, y, color } = data;
const room = rooms[roomId];
if (!room) return;
// 基本驗證：空格、輪到該顏色
if (room.board[y][x] !== null) return;
if (room.turn !== color) return;
room.board[y][x] = color;
room.turn = (room.turn === 'black') ? 'white' : 'black';
// 廣播新棋步
broadcastRoom(roomId, { type: 'move', x, y, color, turn: room.turn });
// TODO: 檢查勝利
const winner = checkWin(room.board, x, y, color);
if (winner) {
broadcastRoom(roomId, { type: 'win', winner: color });
}
}


if (data.type === 'reset') {
const roomId = data.room;
if (!rooms[roomId]) return;
rooms[roomId].board = Array.from({ length: 15 }, () => Array(15).fill(null));
rooms[roomId].turn = 'black';
broadcastRoom(roomId, { type: 'reset' });
}


} catch (e) {
console.error('invalid message', e);
}
});


ws.on('close', () => {
const roomId = ws.roomId;
if (roomId && rooms[roomId]) {
rooms[roomId].clients.delete(ws);
broadcastRoom(roomId, { type: 'player-left', playerName: ws.playerName });
}
});
});


function broadcastRoom(roomId, payload) {
if (!rooms[roomId]) return;
const str = JSON.stringify(payload);
rooms[roomId].clients.forEach(c => {
if (c.readyState === WebSocket.OPEN) c.send(str);
});
}


const PORT = process.env.PORT || 3000;
server.listen(PORT, () => console.log('Server on', PORT));