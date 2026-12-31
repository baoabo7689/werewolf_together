import type { InfoSection } from './infoSection';

export const guideSections: InfoSection[] = [
  {
    title: 'Tổng quan',
    blocks: [
      {
        points: [
          'Cả hệ thống chạy trên một máy tính, gọi là máy chủ phòng. Người chơi chỉ cần trình duyệt.',
          'Máy chủ phòng tắt, ngủ hoặc mất mạng thì mọi người mất kết nối.',
        ],
      },
      {
        heading: 'Sơ đồ',
        code: `Trình duyệt của người chơi
        |
        |  HTTPS
        v
Tailscale Funnel (link công khai)
        |
        v
Server Node.js, cổng 3000
        |
        +-- web/dist   giao diện web
        +-- Socket.IO  phòng, ghế, chat
        |
        v
Thư mục data/ trên máy chủ phòng`,
      },
      {
        heading: 'Khi bạn bấm một nút',
        points: [
          'Trình duyệt gửi yêu cầu lên server qua Socket.IO, ví dụ "ngồi ghế 3".',
          'Server kiểm tra: đã đăng nhập chưa, có phải Quản Trò không, ván đã bắt đầu chưa.',
          'Hợp lệ thì server lưu lại và báo cho mọi người trong phòng, màn hình tự cập nhật.',
          'Chat riêng chỉ được gửi tới người gửi và người nhận.',
        ],
      },
    ],
  },
  {
    title: 'Cấu trúc mã nguồn',
    blocks: [
      {
        heading: 'Thư mục',
        entries: [
          { name: 'web/', details: ['Giao diện: React, Vite, TypeScript. Build ra web/dist.'] },
          { name: 'server/', details: ['Node.js, Express, Socket.IO. Giữ luật của phòng và gửi web/dist cho trình duyệt.'] },
          { name: 'shared/', details: ['Kiểu dữ liệu và luật dùng chung cho web và server.'] },
          { name: 'resources/roles/', details: ['Ảnh các lá bài.'] },
          { name: 'docs/', details: ['Kế hoạch, luật gốc và play.bat để chạy nhanh.'] },
          { name: 'data/', details: ['Dữ liệu khi chạy, xem phần "Dữ liệu".'] },
        ],
      },
      {
        heading: 'Muốn sửa thì mở file nào?',
        entries: [
          { name: 'Ai được chat với ai', details: ['server/src/chatRules.ts'] },
          { name: 'Phòng, ghế, Quản Trò', details: ['server/src/roomRegistry.ts'] },
          { name: 'Nội dung Rules, Roles, Help, System', details: ['web/src/content/'] },
          { name: 'Các vai mặc định khi setup', details: ['data/default-setup.json'] },
        ],
      },
    ],
  },
  {
    title: 'Cài đặt lần đầu',
    blocks: [
      {
        heading: 'Cần có',
        points: ['Node.js 24.', 'Tailscale đã đăng nhập, nếu muốn người ngoài mạng nhà vào chơi.'],
      },
      {
        heading: 'Tải mã nguồn và cài thư viện',
        code: `git clone https://github.com/baoabo7689/werewolf_together
cd werewolf_together
npm install`,
      },
      {
        heading: 'Dùng play.bat',
        points: ['Mở docs/play.bat và sửa đường dẫn ở dòng "cd /d" thành thư mục vừa tải về.'],
      },
    ],
  },
  {
    title: 'Chạy và host',
    blocks: [
      {
        heading: 'Cách nhanh (Windows)',
        points: [
          'Chạy docs/play.bat. File này build web, mở server trong một cửa sổ riêng, rồi mở link công khai.',
          'Giữ cả hai cửa sổ mở trong lúc chơi và đừng để máy ngủ.',
        ],
      },
      {
        heading: 'Chạy từng bước',
        code: `npm run build
npm start`,
        points: ['Build trước rồi mới chạy server. Mở http://localhost:3000 để thử trên máy này.'],
      },
      {
        heading: 'Mở link công khai (cửa sổ thứ hai)',
        code: 'tailscale funnel 3000',
        points: [
          'Lần đầu, Tailscale có thể đưa một link để bạn bật Funnel.',
          'Gửi địa chỉ https://….ts.net hiện ra cho người chơi. Họ không cần cài Tailscale.',
        ],
      },
      {
        heading: 'Vào làm Quản Trò',
        points: [
          'Server tự tạo mã chủ phòng ở lần chạy đầu và in dòng "/?host=…" trong cửa sổ server.',
          'Ghép dòng đó vào sau địa chỉ game và mở một lần trên trình duyệt của bạn. Không gửi link này cho người chơi.',
        ],
      },
      {
        heading: 'Dừng',
        points: ['Bấm Ctrl+C ở cửa sổ Tailscale để đóng link, và ở cửa sổ server để tắt game.'],
      },
    ],
  },
  {
    title: 'Sửa và cập nhật',
    blocks: [
      {
        heading: 'Chạy khi đang sửa code',
        code: 'npm run dev',
        points: [
          'Mở http://localhost:5173 để thấy thay đổi giao diện ngay. Mỗi tab là một người chơi.',
          'Sửa server/ hoặc shared/ thì server tự khởi động lại, người chơi tự kết nối lại.',
        ],
      },
      {
        heading: 'Đưa giao diện mới cho người chơi',
        code: 'npm run build',
        points: ['Tab đang mở tự tải lại trong khoảng 30 giây, trừ khi người đó đang gõ dở.'],
      },
      {
        heading: 'Kiểm tra trước khi cập nhật',
        code: `npm run typecheck
npm test`,
      },
    ],
  },
  {
    title: 'Phase trong ván',
    blocks: [
      {
        heading: 'Phase theo thứ tự',
        points: [
          'Ban đêm, game gọi từng vai có trong setup theo thứ tự của data/phases.txt. Quản Trò bấm Next để gọi vai tiếp theo.',
          'Trưa, Biện hộ và Hành quyết có đồng hồ và tự chuyển. Các phase khác chuyển khi Quản Trò bấm Next.',
        ],
      },
      {
        heading: 'Phase kích hoạt bất kỳ lúc nào',
        points: [
          'Không có thứ tự cố định, chỉ diễn ra khi người chơi kích hoạt hoặc khi có sự kiện.',
          'Hiện game chưa có nút kích hoạt: người chơi chat riêng cho Quản Trò, Quản Trò thông báo cho cả phòng.',
        ],
        entries: [
          { name: 'Thương Phán Xét (Kỵ Sỹ)', details: ['Ban ngày, trước khi chốt vote buổi Trưa: lật bài và đâm 1 người.'] },
          { name: 'Thánh Nữ', details: ['Sau Hành quyết: lật bài và hi sinh để đổi kết quả Sống/Chết.'] },
          { name: 'Người Hòa Bình', details: ['Ban ngày: hi sinh 1/2 số mạng còn lại để lật bài lộ vai.'] },
          { name: 'Trưởng Làng', details: ['Khi Trưởng Làng chết: mọi người vote chọn người mới.'] },
        ],
      },
    ],
  },
  {
    title: 'Dữ liệu',
    blocks: [
      {
        entries: [
          {
            name: 'data/rooms.json',
            details: [
              'Phòng, ghế, giai đoạn, vai đã chọn và đăng nhập. Mật khẩu được băm, không lưu nguyên văn.',
              'Khởi động lại server không mất phòng. Muốn xoá hết phòng: tắt server rồi xoá file này.',
            ],
          },
          {
            name: 'data/chat-log.jsonl',
            details: [
              'Mọi tin chat, gồm cả chat riêng. Chủ máy đọc được file này.',
              'Tin đã xóa trong khung chat vẫn còn trong file này.',
              'Khung chat chỉ hiện tin từ lần khởi động server gần nhất.',
            ],
          },
          { name: 'data/default-setup.json', details: ['Các vai mặc định. Sửa xong có hiệu lực ngay.'] },
          { name: 'data/phases.txt', details: ['Phần Game Phases trong Setup game. Dòng bắt đầu bằng "# " là tên nhóm.', 'Sửa xong thì mở lại Setup game để thấy.'] },
          { name: 'data/host-key.txt', details: ['Mã chủ phòng. Ai có mã này đều vào được với vai trò Quản Trò.'] },
        ],
      },
    ],
  },
  {
    title: 'Khi không chạy được',
    blocks: [
      {
        entries: [
          { name: 'Trang trắng hoặc "Cannot GET /"', details: ['Chưa build web. Chạy npm run build rồi khởi động lại server.'] },
          { name: 'Báo EADDRINUSE', details: ['Cổng 3000 đang được dùng, thường là server cũ vẫn chạy. Đóng cửa sổ cũ rồi chạy lại.'] },
          { name: 'Máy này vào được, người khác không', details: ['Xem cửa sổ Tailscale còn chạy không và link gửi đi có đúng không.'] },
          { name: 'Mọi người cùng mất kết nối', details: ['Xem máy chủ phòng có ngủ, mất mạng hoặc đã đóng cửa sổ server không.'] },
        ],
      },
    ],
  },
];
