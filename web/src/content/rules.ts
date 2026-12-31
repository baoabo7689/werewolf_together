import type { InfoSection } from './infoSection';

export const ruleSections: InfoSection[] = [
  {
    title: 'Chuẩn bị ván',
    blocks: [
      {
        heading: 'Số lượng (N = số người chơi)',
        points: [
          'Phe ác: khoảng 1/3 N.',
          'Phe Bán + Dân Làng: khoảng 1/3 N.',
          'Chức năng phe Dân: khoảng 1/3 N.',
          'Cách chia khác: Dân = Sói = Chức năng = Bán = 1/4 N.',
        ],
      },
      {
        heading: 'Ngày 0',
        points: [
          'Quản Trò (QT) thông báo những lưu ý và chức năng có trong ván.',
          'Mọi người chưa được thảo luận. Game bắt đầu từ Đêm 1.',
          'Các trường hợp ngoại lệ được QT giới thiệu khi set game.',
        ],
      },
    ],
  },
  {
    title: 'Nội quy',
    blocks: [
      {
        heading: 'Ban đêm',
        points: [
          'Không nói chuyện, không tương tác. Chỉ dậy khi QT gọi.',
          'Cử động cẩn thận để không lộ thông tin.',
          'Trời sáng, không ai nói gì trước khi QT cho phép.',
        ],
      },
      {
        heading: 'Ban ngày',
        points: [
          'Mọi thông tin phải nói công khai, không nói nhỏ hay nhắn tin riêng.',
          'Được nói gì tuỳ thích, miễn theo mục đích thắng của mình.',
          'Khi một người đang biện hộ trên giàn, người khác không được nói leo. Nói leo sẽ mất phiếu Sống/Chết.',
        ],
      },
      {
        heading: 'Luôn luôn',
        points: [
          'Không lật bài, không tiết lộ bài của mình cho bất cứ ai.',
          'Người đã chết không nói chuyện vào game, không tiết lộ thông tin.',
          'Thấy bug hoặc có thắc mắc: nói riêng với QT, không nói trên bàn.',
          'QT quyết định cách giải quyết khi có phạm quy hoặc bug. Những gì QT không cấm thì được làm.',
        ],
      },
    ],
  },
  {
    title: 'Diễn biến Đêm / Ngày',
    blocks: [
      {
        heading: 'Đêm',
        points: [
          'QT gọi từng chức năng dậy theo thứ tự QT chọn (cố định hoặc ngẫu nhiên).',
          'Ví dụ thứ tự: Mục Sư → Bà Già → Sói Băng → Nguyệt Nữ → Bảo Vệ → Sói cắn → Phù Thủy → Thợ Săn → Tiên Tri.',
          'Bầy Sói chọn 1 người theo số đông, rồi con Sói thấp nhất đi cắn. Nếu số đông bị hoà thì đêm đó Sói không cắn ai.',
          'Kết quả của chức năng có hiệu lực ngay, trừ khi chức năng ghi rõ thời gian khác.',
        ],
      },
      {
        heading: 'Sáng',
        points: ['QT thông báo người chết trong đêm, tính cả người bị kéo theo.', 'QT cho phép mọi người thảo luận.'],
      },
      {
        heading: 'Trưa',
        points: [
          'Vote 1 người khả nghi. Người nhiều phiếu nhất lên giàn.',
          'Nếu từ 2 người cùng nhiều phiếu nhất: huề phiếu, không ai lên giàn (QT có thể cho vote lại).',
          'Người trên giàn biện hộ, sau đó được hỏi đáp với 3 người.',
          'Cả làng vote Sống/Chết. Phiếu giết trên 50% tổng số phiếu thì người đó chết. Người trên giàn vẫn được tính phiếu.',
        ],
      },
      {
        heading: 'Chiều',
        points: ['QT thông báo những người chết chiều, ví dụ do Vamp cắn.', 'Kết thúc ngày, vào đêm: ngừng mọi trao đổi.'],
      },
      {
        heading: 'Các mốc đêm đặc biệt',
        points: [
          'Đêm 1: Cupid ghép cặp.',
          'Từ Đêm 2: Couple có thể được dậy trao đổi với nhau, tuỳ QT.',
          'Đêm 3: Say Rượu tỉnh rượu và bốc bài.',
          'Đêm 4: Sói Luân Hồi chuyển sinh.',
        ],
      },
    ],
  },
  {
    title: 'Phe và điều kiện thắng',
    blocks: [
      {
        entries: [
          { name: 'Dân', details: ['Thắng ngay khi không còn Sói và Vamp trong game, kể cả khi còn phe Bán hay phe lẻ.'] },
          { name: 'Sói / Vamp', details: ['Thắng khi mọi phe khác đã bị loại. Còn 1 người phe khác thì game vẫn tiếp tục.'] },
          { name: 'Couple phe lẻ', details: ['Thắng khi vào vòng 4 người và còn ít nhất 1 người trong cặp sống.'] },
          { name: 'Chán Đời', details: ['Thắng khi bị treo cổ.'] },
          { name: 'Phe lẻ khác', details: ['QT báo điều kiện thắng khi set game.'] },
        ],
      },
      {
        heading: 'Cách tính',
        points: [
          'Phe chỉ thắng khi còn ít nhất 1 người chính của phe đó sống. Người theo phe không tính.',
          'Phe thắng thì mọi người trong phe cùng thắng, kể cả người đã chết.',
          'Phe của một người là phe ngay trước khi chết, hoặc phe lúc kết thúc game nếu còn sống.',
          'Vòng 4 người: ưu tiên phe lẻ ít người, rồi tới Couple. QT thông báo thứ tự ở Đêm 1.',
          'Tất cả đều chết, hoặc hết giờ mà game chưa xong: mọi người cùng thua.',
          'QT có thể kết thúc sớm nếu chắc chắn một phe sẽ thắng.',
        ],
      },
      {
        heading: 'Phe Bán',
        points: [
          'Đầu game chưa thuộc phe nào. Tiên Tri soi thì tính là phe Dân.',
          'Chết trước khi có chức năng hoặc phe chính thức thì tính là thua.',
        ],
      },
    ],
  },
  {
    title: 'Chết và chết thay',
    blocks: [
      {
        points: [
          'Người đã chết không dùng chức năng nữa, trừ chức năng ghi "khi chết" hoặc "sau khi chết". Loại này chỉ dùng 1 lần.',
          'Chết trong đêm: tới sáng QT mới công bố. Trong đêm đó người chết vẫn tính là đang ngồi trong bàn, vẫn là hàng xóm của 2 người kế bên.',
          'Chết ban ngày: QT thông báo, gom bài và loại ngay.',
          'Người bị Sói cắn chưa chết hẳn cho tới khi qua lượt của Phù Thủy và các chức năng cứu.',
        ],
      },
      {
        heading: 'Chết thay',
        points: [
          'A chết thay cho B: khi B sắp chết thì A chết, B sống. Sau đó B chết lần nữa thì B chết thật.',
          'A và B chết thay cho nhau: chỉ xét một lần, không xét ngược lại.',
        ],
      },
      {
        heading: 'Tự chết và bị giết',
        points: [
          'Tự chết: lên đò, chết theo Couple, Sói Luân Hồi tự chết đêm 4, chết theo Hình Nhân, theo người bị tước phép, Sói Ký Sinh chết theo vật chủ.',
          'Mọi cái chết khác là bị giết.',
        ],
      },
    ],
  },
  {
    title: 'Couple',
    blocks: [
      {
        points: [
          'Cupid ghép 2 người ở Đêm 1.',
          'Hai người cùng phe: giữ nguyên phe.',
          'Hai người khác phe: thành phe lẻ Couple, thắng ở vòng 4 người.',
          'Một người chết thì người kia chết theo ngay, tính là chết cùng lúc.',
          'Một người đổi phe thì phe của cả hai được xác định lại.',
          'Chán Đời ghép với Dân: cả hai thành phe Dân. Chán Đời ghép với phe khác: thành phe lẻ.',
        ],
      },
    ],
  },
  {
    title: 'Kiểu chơi: Ultimate',
    blocks: [
      {
        heading: 'Cách chơi',
        points: [
          'Kiểu chơi chính, gồm nhiều Đêm và Ngày nối tiếp nhau.',
          'Đêm: các chức năng hành động. Ngày: cả làng thảo luận để treo 1 người, có thể không treo ai.',
          'Chơi tới khi một phe đạt điều kiện thắng.',
        ],
      },
      {
        heading: 'Phe Dân',
        entries: [
          { name: 'Dân Làng', details: ['Không dậy đêm. Có 1.5 phiếu ban ngày; Sói Trùm chết thì về 1 phiếu.'] },
          {
            name: 'Tiên Tri',
            details: [
              'Tuỳ ván, QT chọn 1 trong 3: soi 1 người có phải Sói; soi 1 người có thuộc phe Sói; hoặc soi 2 người có cùng phe.',
              'QT bấm like là đúng.',
            ],
          },
          { name: 'Bảo Vệ', details: ['Mỗi đêm che 1 người khỏi vết cắn của Sói/Vamp. Không chọn cùng 1 người 2 lượt liên tiếp.'] },
          {
            name: 'Phù Thủy',
            details: [
              'Có 1 bình cứu và 1 bình giết.',
              'Còn bình cứu thì được QT chỉ người bị Sói cắn. Đã dùng bình cứu thì không được thấy vết cắn nữa.',
            ],
          },
          { name: 'Thợ Săn', details: ['Mỗi đêm ghim 1 người. Thợ Săn chết thì người đó chết theo. Ban ngày không đổi mục tiêu.'] },
          { name: 'Cứng Cỏi (Tráng Sĩ)', details: ['Bị Sói hoặc Vamp cắn thì chết trễ 1 ngày.'] },
          { name: 'Bom (Kẻ Hủy Diệt)', details: ['Khi chết, 2 người kế bên chết theo, kể cả người đang được Bảo Vệ.'] },
          { name: 'Kỵ Sĩ', details: ['Ban ngày lật bài đâm 1 người. Trúng thú (Sói, Chim, Nhím… do QT liệt kê) thì sống, đâm sai thì Kỵ Sĩ chết. Đâm xong là hết ngày.'] },
          { name: 'Thám Tử (PI)', details: ['1 lần trong 3 đêm đầu, soi 1 cụm 3 người. Có người phe ác thì QT bấm like.'] },
        ],
      },
      {
        heading: 'Phe Sói',
        entries: [
          { name: 'Sói', details: ['Cùng bầy chọn và cắn 1 người mỗi đêm. Được cắn Sói khác, được không cắn.'] },
          { name: 'Sói Con', details: ['Khi chết, đêm sau bầy Sói cắn 2. Có thể dồn cả 2 vết vào 1 người.'] },
          { name: 'Sói Trùm', details: ['Tiên Tri soi không ra. Có 1.5 phiếu, về 1 phiếu khi Dân Làng chết hết.'] },
          { name: 'Sói Hoàng Tử', details: ['Bị treo khi Sói Trùm còn sống thì lật bài và sống tiếp.'] },
          { name: 'Sói Nguyền', details: ['Chọn 1 người: người đó mất chức năng và thành Sói. QT có thể cho giữ lại chức năng.'] },
        ],
      },
      {
        heading: 'Phe Bán, phe lẻ và Vamp',
        entries: [
          { name: 'Say Rượu (Ma Gương)', details: ['Đêm 3 bốc bài người chết và chơi tiếp chức năng đó, được làm mới từ đầu.'] },
          { name: 'Kẻ Bị Nguyền (1/2)', details: ['Ban đầu phe Dân. Bị Sói cắn thì không chết mà thành Sói từ đêm sau. Phù Thủy cứu thì không thành Sói.'] },
          { name: 'Chán Đời', details: ['Bị treo cổ thì thắng.'] },
          { name: 'Vamp', details: ['Mỗi đêm cắn 1 người, người đó chết vào chiều hôm sau. Sói cắn Vamp không chết.'] },
          { name: 'Pháp Sư Vamp', details: ['Biết mặt Vamp nhưng Vamp không biết. Mỗi đêm xích 2 người: Vamp cắn 1 thì người kia cũng bị cắn.'] },
          {
            name: 'Thần Chết',
            details: [
              'Mỗi đêm chọn ký hiệu Up/Down và 1 người. Người đó đoán sai ký hiệu thì chết, không ai cứu được.',
              'Không bị tác động nào trong đêm.',
            ],
          },
        ],
      },
    ],
  },
  {
    title: 'Kiểu chơi: One Night',
    blocks: [
      {
        heading: 'Cách chơi',
        points: [
          'Chỉ có 1 đêm và 1 ngày. Đặt dư 3 lá ở giữa bàn.',
          'Xem bài của mình 1 lần rồi úp xuống, không được xem lại.',
          'Kết quả tính theo lá bài hiện tại của mỗi người, vì bài có thể đã bị đổi trong đêm.',
        ],
      },
      {
        heading: 'Buổi sáng',
        points: [
          'Không treo ai: nếu không có Sói thì Dân thắng.',
          'Treo Sói: Dân thắng.',
          'Treo Dân: Dân thua. Nếu có Sói thì Sói thắng.',
          'Treo Chán Đời: Chán Đời thắng.',
        ],
      },
      {
        heading: 'Nhân vật',
        entries: [
          { name: 'Sói', team: 'Sói', details: ['6 người: 2 Sói. 9 người: 2 Sói + 1 Phản Bội. Dậy nhận mặt nhau; nếu chỉ có 1 Sói thì được xem 1 lá ở giữa.'] },
          { name: 'Phản Bội (Minion)', team: 'Sói', details: ['Biết mặt Sói, Sói không biết mình.'] },
          { name: 'Sinh Đôi (Mason)', team: 'Dân', details: ['Dậy nhận mặt nhau. Chỉ thấy một mình thì biết lá còn lại ở giữa.'] },
          { name: 'Tiên Tri', team: 'Dân', details: ['Xem 2 lá ở giữa, hoặc xem 1 lá của 1 người.'] },
          { name: 'Say Rượu', team: 'Dân', details: ['Xem 1 lá ở giữa và đổi lấy lá đó.'] },
          { name: 'Trouble Maker', team: 'Dân', details: ['Tráo bài của 2 người khác.'] },
          { name: 'Phù Thủy', team: 'Dân', details: ['Đổi bài mình với bài người khác, không được xem lại.'] },
          { name: 'Mất Ngủ', team: 'Dân', details: ['Trước khi trời sáng, được xem lại bài của mình.'] },
          { name: 'Thằng Ngốc', team: 'Dân', details: ['Được xoay tất cả lá bài theo một chiều kim đồng hồ.'] },
          { name: 'Dân Làng', team: 'Dân', details: ['Không có chức năng.'] },
          { name: 'Chán Đời', team: 'Chán Đời', details: ['Bị treo cổ thì thắng.'] },
          { name: 'Vamp', team: 'Vamp', details: ['Phe riêng, QT báo cách chơi khi set game.'] },
        ],
      },
    ],
  },
  {
    title: 'Tình huống hay hỏi',
    blocks: [
      {
        entries: [
          { name: 'Sói hoặc Vamp tự cắn mình?', details: ['Chết. Kẻ Bị Nguyền đã lên Sói mà tự cắn cũng chết.'] },
          { name: 'Vừa bị Sói vừa bị Vamp cắn, Phù Thủy cứu?', details: ['Mất luôn vết Vamp, người đó sống.'] },
          { name: 'Cứng Cỏi bị Vamp cắn, đêm sau bị Sói cắn?', details: ['Chết vào chiều hôm sau khi Sói cắn.'] },
          { name: 'Chán Đời bị Sói chọn làm Sói?', details: ['Mất chức năng Chán Đời, thành phe lẻ.'] },
          { name: 'Sói cắn Chán Đời?', details: ['Thành Couple với con Sói đi cắn, Sói không chết.'] },
          { name: 'Người đã có phe bị phe khác chọn?', details: ['Thành phe lẻ. Tiên Tri bị chọn vẫn soi bình thường.'] },
          { name: 'Tiên Tri soi người ngồi cạnh Pháp Sư Sói?', details: ['Kết quả Dân và Sói bị đảo. Phe lẻ thì không bị đảo.'] },
          { name: 'Tiên Tri soi cặp có Sói Trùm?', details: ['Luôn ra cùng phe, kể cả với Chán Đời.'] },
          { name: 'Sói Con chết nhiều lần, có cộng dồn vết cắn?', details: ['Không. Mỗi đêm chỉ dồn được một lần cắn 2.'] },
          { name: 'Sói Trùm Nguyền chết trong 3 ngày đêm đầu?', details: ['Đêm sau, thay vì cắn, bầy Sói nguyền 1 người thành Sói. Bảo Vệ chặn được, Phù Thủy không thấy.'] },
        ],
      },
    ],
  },
];
