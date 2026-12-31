import type { InfoSection } from './infoSection';

export const helpSections: InfoSection[] = [
  {
    title: 'Bắt đầu nhanh',
    blocks: [
      {
        heading: 'Ma Sói là gì?',
        points: [
          'Mỗi người nhận một vai bí mật. Đêm: Sói chọn người để cắn. Ngày: cả làng bàn bạc và treo người khả nghi.',
          'Dân thắng khi hết Sói và Vamp. Sói thắng khi mọi phe khác bị loại.',
        ],
      },
      {
        heading: 'Người mới nên làm gì?',
        points: [
          'Đọc Rules → "Nội quy" và "Diễn biến Đêm / Ngày".',
          'Nhớ kỹ vai của mình và phe của mình thắng bằng cách nào.',
          'Chuẩn bị sẵn câu trả lời khi bị hỏi "bạn là gì?".',
          'Không chắc luật: hỏi riêng Quản Trò.',
        ],
      },
    ],
  },
  {
    title: 'Cách dùng hệ thống',
    blocks: [
      {
        heading: 'Đăng nhập',
        points: [
          'Nhập tên, mật khẩu và số phòng (1 đến 9999). Phòng chưa có sẽ được tạo mới.',
          'Lần đầu dùng một tên, mật khẩu bạn nhập sẽ giữ tên đó trong phòng. Lần sau nhập đúng mật khẩu để vào lại.',
          'Mỗi tab là một lần đăng nhập riêng. Tải lại trang không mất đăng nhập, đóng tab thì phải đăng nhập lại.',
        ],
      },
      {
        heading: 'Room list',
        points: [
          'Xem các phòng, giai đoạn hiện tại, số người online và bạn có đang ở phòng đó không.',
          'Khi không ở phòng nào, phần dưới menu để trống. Bấm "Vào phòng", hoặc chọn một phòng trong Room list để đăng nhập.',
          'Phòng không còn ai thì bị xóa cùng ghế, vai và tên đăng nhập trong đó: xóa ngay khi người cuối bấm "Thoát" hoặc chuyển phòng, sau 5 phút nếu người cuối đóng tab hoặc mất mạng.',
          'Bấm vào một phòng để vào hoặc chuyển sang. Nếu tên bạn đã có mật khẩu riêng ở đó, hệ thống sẽ hỏi mật khẩu.',
        ],
      },
      {
        heading: 'Chat và người chờ',
        points: [
          'Khung chat giữ 100 tin mới nhất. Mỗi tin tối đa 300 ký tự.',
          'Chat riêng: bấm vào tên trong danh sách chờ hoặc ghế có người, chọn "Chat riêng", rồi viết tiếp nội dung. Cũng có thể tự gõ ">_Tên: nội dung".',
          'Tin riêng có màu tím, chỉ người gửi và người nhận thấy. Gõ sai tên thì tin không được gửi và hệ thống sẽ báo.',
          'Xóa tin: bấm vào tin của bạn và chọn "Xóa". Tin biến mất với tất cả mọi người. Quản Trò xóa được mọi tin mình thấy.',
          'Tên của bạn có màu vàng. Danh sách người chờ hiện những ai đang online trong phòng mà chưa ngồi ghế.',
          'Khi ván đang chơi, người chờ chỉ đọc được chat, không gửi được.',
          'Trên điện thoại, dùng các tab Chat và Người chờ để chuyển qua lại.',
        ],
      },
      {
        heading: 'Ghế ngồi',
        points: [
          'Bấm vào một ghế để mở menu: "Ngồi" vào ghế trống, hoặc "Đứng dậy" khỏi ghế của bạn. Ngồi ghế khác là đổi chỗ.',
          'Khi ván đang chơi thì không ngồi hay đứng dậy được.',
          'Mất kết nối vẫn giữ ghế, tên bị mờ đi. Bấm "Thoát" hoặc chuyển phòng khi chưa bắt đầu ván thì mất ghế.',
        ],
      },
      {
        heading: 'Vai và ban đêm',
        points: [
          'Đêm 1 bắt đầu bằng "Pick role": cửa sổ các lá bài úp tự mở, bấm 1 lá để nhận vai. Lá người khác đã chọn thì không bấm được. Ai chưa chọn khi Quản Trò bấm "Next" thì nhận ngẫu nhiên 1 lá còn lại.',
          'Siêu Trộm: đến lượt, cửa sổ các lá chưa ai chọn tự mở. Bấm 1 lá úp để đổi vai hiện tại thành vai mới; lá Siêu Trộm bị bỏ. Trong đêm, bạn dậy tiếp khi vai mới được gọi.',
          '"Role History" ở cột phải: xem thứ tự các vai bạn đã nhận. Quản Trò xem được của mọi người.',
          'Bấm tên vai ở vùng "Ván chơi" bên phải để xem lại. Chỉ bạn và Quản Trò biết.',
          'Ban đêm, từng vai được gọi lần lượt. Đến lượt bạn, giữa bàn hiện "Đến lượt bạn": chat để báo Quản Trò, chỉ những người đang được gọi và Quản Trò thấy.',
          'Khi vai của bạn được gọi, bạn tự động nhận tin riêng từ Quản Trò gọi dậy. Buổi sáng, cả phòng nhận tin gọi dậy.',
          'Chưa đến lượt thì khung chat bị khoá.',
          'Bầy Sói: bấm vào ghế và chọn "Vote" để chọn người bị cắn. Tín Đồ: bấm Có hoặc Không.',
        ],
      },
      {
        heading: 'Vote ban ngày',
        points: [
          'Trưa (2 phút): bấm vào ghế của người bạn nghi ngờ và chọn "Vote". Vote lại thì tính lần sau cùng.',
          'Biện hộ (2 phút): người nhiều phiếu nhất lên giàn, chỉ người đó và Quản Trò chat được. Nếu hòa phiếu thì không ai lên giàn.',
          'Hành quyết (2 phút): bấm Sống hoặc Chết ở giữa bàn. Phiếu Chết trên 50% số phiếu đã bỏ thì người đó chết.',
          'Trưởng Làng có 2 phiếu ở Trưa và Hành quyết. Bấm vào ghế để xem ai là Trưởng Làng.',
          'Người chết có hình 💀 ở ghế, không vote và không chat được nữa.',
        ],
      },
      {
        heading: 'Thông tin ván',
        points: [
          'Vùng "Ván chơi" bên phải cho biết giai đoạn, thời gian còn lại, ghế, vai, phe, Trưởng Làng, còn sống hay đã chết và phiếu của bạn. Trên điện thoại, bấm tab "Ván chơi".',
          'Bấm vào vòng tròn giữa bàn để xem giai đoạn, Quản Trò, Trưởng Làng, số người đã ngồi và các vai trong ván.',
        ],
      },
      {
        heading: 'Hệ thống chưa làm',
        points: ['Chưa có chat giọng nói. Kết quả ban đêm (ai chết, ai được cứu) do Quản Trò tự xử lý và thông báo.'],
      },
    ],
  },
  {
    title: 'Dành cho Quản Trò',
    blocks: [
      {
        points: [
          'Mở link có mã chủ phòng một lần, sau đó ô "Vào với vai trò Quản trò" sẽ hiện ở màn hình đăng nhập.',
          'Mỗi phòng chỉ có 1 Quản Trò. Khi Quản Trò đang online, người khác không thể nhận vai trò này.',
          '"Setup game": bấm Roles, chọn vai và số lượng (nhiều hơn số ghế thì chỉ hiện lưu ý, riêng Siêu Trộm không tính ghế), rồi bấm "Finish setup". Mọi người trong phòng xem được các vai đã chọn.',
          'Ô "Testing" dùng để chơi thử: bỏ qua kiểm tra số người, vai và thời gian; "Next" đi lần lượt mọi phase theo thứ tự trong Game Phases, kể cả vai không có trong ván. Bạn đóng luôn vai đang được gọi nên vote được ở mọi phase có vote, kể cả vote ghế trống. Không bật Testing thì phải đủ người ngồi cho số vai đã chọn mới bắt đầu được.',
          'Vote Trưởng Làng: mỗi người có 1 phiếu, vote lại thì tính lần sau cùng. Trong lúc vote, Quản Trò bấm vào ghế để xem số phiếu của người đó. Bấm "Next" thì kết quả và ai vote cho ai được gửi vào chat cho cả phòng.',
          'Phần "Game Phases" trong Setup game là thứ tự gọi các vai gợi ý theo từng đêm.',
          'Ban đêm, vùng Quản trò cho biết đang gọi vai nào, ai giữ vai đó và kết quả vote của Bầy Sói, Tín Đồ. Tin bạn chat lúc này chỉ người đang được gọi thấy.',
          '"Start game" bắt đầu ván và khoá ghế. Vai được chọn ở "Đêm 1 – Pick role"; mỗi lá đã chọn hiện tên người chọn. Quản Trò bấm "Mở bài" rồi "Lật tất cả" để xem mọi lá; khi bật Testing thì chọn được nhiều lá. "Next" kết thúc giai đoạn hiện tại và sang giai đoạn tiếp theo, kể cả khi chưa hết giờ. "Kết thúc ván" để mở lại ghế.',
          'Bấm vào vòng tròn giữa bàn để mở menu: "Thông tin ván" (có Trưởng Làng và vai của mọi người) hoặc "Hủy ván". "Hủy ván" giống "Kết thúc ván": dừng ván ngay, xoá vai đã chia và mở lại ghế.',
          'Vùng Quản trò hiện giai đoạn và thời gian còn lại. Sau khi vote Sống/Chết, tổng phiếu cũng hiện ở đây.',
          'Nhập số ghế rồi bấm "Set": áp dụng cho cả phòng và đưa mọi người về danh sách chờ. Chỉ đổi được khi chưa bắt đầu ván.',
          'Quản Trò không ngồi ghế. Bấm vào ghế có người và chọn "Kick khỏi ghế" để đưa người đó về danh sách chờ.',
          'Bấm vào tên trong danh sách người chờ và chọn "Làm Quản trò" để chuyển quyền ngay. Quản Trò cũ thành người chờ.',
          'Không gửi link có mã chủ phòng cho người khác.',
        ],
      },
    ],
  },
  {
    title: 'Mẹo chung',
    blocks: [
      {
        heading: 'Giả chức năng',
        points: [
          'Chọn sẵn vai để giả từ Đêm 1 và chuẩn bị thông tin cho vai đó.',
          'Đã giả thì hãy tin mình là vai đó, dù có gì xảy ra.',
          'Có thể im lặng vài ngày đầu, theo dõi rồi giả một vai có thể đã chết.',
        ],
      },
      {
        heading: 'Phe Dân',
        points: [
          'Đưa thông tin rõ ràng từ đầu, hoặc giả vai khác để Sói cắn nhầm.',
          'Nếu việc giả vai làm cả làng rối, hãy sửa lại càng sớm càng tốt.',
          'Dân Làng có 1.5 phiếu: so phiếu với người khác để chứng minh thân phận.',
        ],
      },
      {
        heading: 'Phe Sói',
        points: [
          'Sống càng lâu càng tốt, trừ vai có lợi khi chết như Sói Con.',
          'Cắn người ít khả năng được bảo vệ thay vì cố cắn mãi một người.',
          'Đôi khi nên vote một Sói khác để tránh bị nghi. Đừng cố cứu một con rồi lộ cả bầy.',
          'Tự cắn hoặc không cắn có thể làm Dân suy luận sai.',
        ],
      },
      {
        heading: 'Phe Bán và Couple',
        points: [
          'Phe Bán: đừng nghiêng hẳn về phe nào trước khi biết phe của mình.',
          'Couple: trao đổi thông tin càng rõ càng tốt. Có thể khai ngược vai của nhau.',
          'Couple phe lẻ: giữ mạng cả hai tới vòng 4 người, đừng để lộ.',
        ],
      },
      {
        heading: 'Nhịp game',
        points: [
          'Ban đêm nên nói suốt hoặc im suốt, để không ai đoán được lúc bạn dậy.',
          'Trước khi Say Rượu bốc bài, nếu mới có 1 người chết đêm thì hạn chế treo người.',
          'Vòng 4 người: hạn chế treo, đợi qua một đêm còn 3 người rồi treo.',
        ],
      },
    ],
  },
  {
    title: 'Mẹo theo vai',
    blocks: [
      {
        heading: 'Phe Dân',
        entries: [
          { name: 'Tiên Tri', details: ['Tự tin với kết quả soi. Nên soi cặp với người đã lộ vai để có kết quả chắc chắn.'] },
          { name: 'Bảo Vệ', details: ['Nhớ kỹ thứ tự đã bảo vệ. Đừng nói ra người vừa bảo vệ đêm qua.'] },
          { name: 'Phù Thủy', details: ['Nhớ kỹ vết cắn của Sói. Phối hợp với Bảo Vệ để tìm Sói.'] },
          { name: 'Kỵ Sĩ', details: ['Quan sát kỹ rồi mới đâm. Có thể ra mặt để Tiên Tri có mốc soi.'] },
          { name: 'Người Lái Đò', details: ['Đưa Dân Làng hoặc người chịu hi sinh để giữ mạng chức năng quan trọng.'] },
          { name: 'Thánh Nữ', details: ['Bàn trước với làng để kết quả trên giàn đúng ý sau khi bạn lật.'] },
          { name: 'Nhím', details: ['Giả chức năng để dụ Sói cắn, nhưng đừng để Dân đụng vào bạn.'] },
        ],
      },
      {
        heading: 'Phe Sói',
        entries: [
          { name: 'Sói Trùm', details: ['Đóng vai Dân Làng, vote theo mọi người và sống lâu nhất có thể.'] },
          { name: 'Sói Hoàng Tử', details: ['Không ngại lên giàn khi Sói Trùm còn sống. Né Thợ Săn và Kỵ Sĩ.'] },
          { name: 'Sói Con', details: ['Chọn đúng lúc để hi sinh, đừng quá sớm.'] },
          { name: 'Sói thường', details: ['Hi sinh thay cho Sói có chức năng, giả vai để khui chức năng của Dân.'] },
          { name: 'Pháp Sư Sói', details: ['Giả Tiên Tri để làm rối mạch game. Cẩn thận vì Sói không biết mặt bạn.'] },
          { name: 'Sói Gương', details: ['Dụ Kỵ Sĩ, Phù Thủy, Thợ Săn giết bạn để chết cùng.'] },
        ],
      },
      {
        heading: 'Phe Bán và phe lẻ',
        entries: [
          { name: 'Say Rượu', details: ['Sống tới Đêm 3. Theo dõi người chết để đoán lá mình sẽ bốc.'] },
          { name: 'Thợ Săn Báo Thù', details: ['Chọn ít nhất một trong hai cha mẹ là người có khả năng sống lâu.'] },
          { name: 'Nhân Bản Hắc Ám', details: ['Bị khui thì nói đã chọn một người phe thiện, để Dân không giết bạn.'] },
          { name: 'Kẻ Đào Mộ', details: ['Ẩn mình càng lâu càng tốt, đợi đủ 5 người chết.'] },
          { name: 'Quạ Báo Tử', details: ['Giữ game cân bằng, đừng ép một phe thua quá nhanh.'] },
          { name: 'Song Sinh', details: ['Có thể hi sinh một người để người còn lại hoá quỷ và thắng ở vòng 6 người.'] },
        ],
      },
    ],
  },
  {
    title: 'Khi gặp sự cố',
    blocks: [
      {
        entries: [
          { name: 'Hiện "Mất kết nối"', details: ['Kiểm tra mạng và đợi vài giây, hệ thống tự kết nối lại. Vẫn không được thì tải lại trang.'] },
          { name: 'Tên đã có người dùng', details: ['Nếu là bạn, nhập đúng mật khẩu lần đầu. Nếu không, chọn tên khác.'] },
          { name: 'Quên mật khẩu', details: ['Hệ thống chưa có cách lấy lại. Hãy dùng tên khác.'] },
          { name: 'Phòng đã có Quản trò', details: ['Bỏ chọn "Vào với vai trò Quản trò" để vào chơi bình thường.'] },
          { name: 'Không mở được trang', details: ['Hỏi chủ phòng xem máy chủ và link còn chạy không.'] },
        ],
      },
    ],
  },
];
