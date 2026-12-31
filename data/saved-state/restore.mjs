import fs from 'node:fs';

const [savedFile = 'data/saved-state/rooms-2026-12-31.json', roomsFile = 'data/rooms.json'] = process.argv.slice(2);
const savedRooms = JSON.parse(fs.readFileSync(savedFile, 'utf8'));
const currentRooms = fs.existsSync(roomsFile) ? JSON.parse(fs.readFileSync(roomsFile, 'utf8')) : [];
const savedNumbers = savedRooms.map(({ roomNumber }) => roomNumber);
const rooms = [...currentRooms.filter(({ roomNumber }) => !savedNumbers.includes(roomNumber)), ...savedRooms];
if (fs.existsSync(roomsFile)) fs.copyFileSync(roomsFile, 'data/saved-state/rooms-before-restore.json');
fs.writeFileSync(`${roomsFile}.restore`, JSON.stringify(rooms, null, 2));
fs.renameSync(`${roomsFile}.restore`, roomsFile);
console.log('Restored rooms', savedNumbers.join(', '), '- now restart the server');
