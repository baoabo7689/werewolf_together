# Ma Sói Together

Game Ma Sói online cho nhóm, chạy trên máy nhà (host local). Plan đầy đủ:
[docs/werewolf.html](docs/werewolf.html).

## Cấu trúc

```
shared/   kiểu dữ liệu dùng chung (protocol socket, hình học bàn tròn)
server/   Node + Express + Socket.IO; phục vụ luôn web đã build
web/      React + Vite + TypeScript
resources/roles/  ảnh lá bài và ảnh nhỏ cho danh sách (thumbnails/)
docs/     plan, luật gốc (werewolf.xlsx)
```

npm workspaces: một lần `npm install` ở thư mục gốc cài cho cả ba.

## Lệnh

| Lệnh | Việc |
|---|---|
| `npm install` | Cài dependency |
| `npm run dev` | Server :3000 + Vite :5173 (mở http://localhost:5173, nhiều tab = nhiều người) |
| `npm run build` | Build web vào `web/dist` |
| `npm start` | Server :3000 phục vụ `web/dist` + Socket.IO (dùng khi host thật) |
| `npm test` | Unit test (Vitest) |
| `npm run typecheck` | Kiểm tra TypeScript cả ba package |

Cấu hình qua biến môi trường (xem `.env.example`): `PORT` (mặc định
3000), `HOST` (mặc định `127.0.0.1` — chỉ Caddy/tunnel trên cùng máy
được gọi vào, không mở thẳng ra Internet).

## Quyền Quản trò

Checkbox "Vào với vai trò Quản trò" ở màn hình đăng nhập chỉ hiện với
người có **mã chủ phòng**. Lần đầu chạy, server tự tạo mã, lưu ở
`data/host-key.txt` (không commit) và in ra console dạng
`/?host=<mã>`. Mở `http://localhost:5173/?host=<mã>` (dev) hoặc
`https://<tên miền>/?host=<mã>` một lần: trình duyệt nhớ mã và xoá nó
khỏi thanh địa chỉ. Muốn đổi mã: xoá file đó hoặc đặt `HOST_KEY` trong
`.env`. Server luôn kiểm tra lại mã — người khác sửa giao diện cũng
không vào được với quyền Quản trò.

## Chat

Một khung chat cho mỗi phòng. Server quyết định ai nhận tin bằng hàm
`chatAudienceFor` trong `server/src/chatRules.ts`: trả về `'everyone'`
(cả phòng), danh sách tên người nhận, hoặc `null` (không được chat).
Mỗi tin được ghi một dòng JSON vào `data/chat-log.jsonl` (không commit).
Lịch sử gửi cho người chơi chỉ gồm tin từ lần khởi động server gần nhất.

## Dữ liệu phòng

Phòng được tạo khi có người đăng nhập vào số phòng đó. Phòng, giai đoạn
(ngày/đêm), tên và mật khẩu đã băm của người chơi lưu ở
`data/rooms.json` (không commit), nên khởi động lại server không mất
phòng hay đăng nhập. Muốn xoá hết phòng: tắt server rồi xoá file đó.

## Setup mặc định

Phòng chưa lưu setup sẽ mở "Setup game" với các vai trong
`data/default-setup.json` (có commit). Mỗi dòng gồm tên vai, mã lá bài và
số lượng. Sửa file là có hiệu lực ngay, không cần build hay khởi động lại.

## Host cho mọi người vào

Xem mục 1 trong plan: kiểm tra CGNAT → DuckDNS + Caddy + forward
80/443, hoặc Cloudflare Tunnel / Tailscale Funnel. Cần HTTPS thì trình
duyệt mới cho bật micro.
