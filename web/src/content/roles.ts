export type RoleGroup = 'Phe Dân' | 'Phe Sói' | 'Phe lẻ' | 'Phe Bán' | 'Phe Quỷ' | 'Vũ khí' | 'Bảo vật';

export interface Role {
  card: string;
  name: string;
  alias?: string;
  group: RoleGroup;
  rules: string[];
  details?: string[];
  tips?: string[];
}

export const roles: Role[] = [
  {
    card: '004.DanLang',
    name: 'Dân Làng',
    group: 'Phe Dân',
    rules: ['Bạn có 1.5 phiếu vote vào buổi sáng.'],
    details: ['Không dậy trong đêm.', 'Khi Sói Trùm chết, Dân Làng về 1 phiếu.'],
    tips: [
      'So phiếu với người khác để chứng minh thân phận và tìm ra Sói Trùm.',
      'Có thể giả chức năng để gánh cái chết thay cho chức năng thật.',
    ],
  },
  {
    card: '031.BaoVe',
    name: 'Bảo Vệ',
    group: 'Phe Dân',
    rules: [
      'Vào đêm 1, bạn chọn:',
      '1. Quỷ chú: bảo vệ 1 người 2 đêm liên tiếp. Nếu không bị cắn thì đêm 3 người đó chết (trừ Sói).',
      '2. Thánh chú: bảo vệ cách đêm 1 vùng 3 người.',
      '* Không được chọn lại người đã chọn.',
    ],
    details: [
      'Chỉ chặn vết cắn của Sói. Người được bảo vệ vẫn chết vì nguyên nhân khác.',
      'Bảo vệ trúng người bị Sói cắn thì Phù Thủy không thấy vết cắn.',
      'Quỷ chú không cứu được người bị Sói dồn 2 vết cắn.',
      'Quỷ chú đặt lên Sói thì Sói không chết, nhưng người theo phe Sói mà không phải Sói vẫn chết.',
    ],
    tips: [
      'Nhớ kỹ thứ tự đã bảo vệ để không đưa thông tin sai.',
      'Đừng nói ra người vừa bảo vệ đêm qua.',
      'Người được Quỷ chú 2 đêm mà không bị cắn và vẫn sống thì rất đáng nghi.',
    ],
  },
  {
    card: '032.KiemSy',
    name: 'Kiếm Sỹ',
    group: 'Phe Dân',
    rules: ['Vào đêm 1, dậy trước Thuật Sỹ, chọn 1 vũ khí bên ngoài. Nếu Thuật Sỹ chết, bạn buộc phải đổi vũ khí còn lại.'],
    details: ['Vũ khí gồm Bình Ma Thuật, Khiên Phản Vệ và Thương Phán Xét. Cách chơi tuỳ theo vũ khí đang giữ.'],
    tips: ['Dùng chức năng sớm, trước khi phải đổi vũ khí.'],
  },
  {
    card: '033.ThuatSy',
    name: 'Thuật Sỹ',
    group: 'Phe Dân',
    rules: ['Vào đêm 1, dậy sau Kiếm Sỹ, chọn 1 vũ khí bên ngoài. Nếu Kiếm Sỹ chết, bạn buộc phải đổi vũ khí còn lại.'],
    details: ['Vũ khí gồm Bình Ma Thuật, Khiên Phản Vệ và Thương Phán Xét. Cách chơi tuỳ theo vũ khí đang giữ.'],
    tips: ['Dùng chức năng sớm, trước khi phải đổi vũ khí.'],
  },
  {
    card: '034.KeCuongSat',
    name: 'Kẻ Cuồng Sát',
    group: 'Phe Dân',
    rules: [
      'Sau khi nhận tác động giết lần đầu tiên, bạn bất tử trong đêm.',
      'Trong trạng thái này, nếu 1 ngày 1 đêm không ai chết, bạn chết.',
    ],
  },
  {
    card: '035.LuyenThuSu',
    name: 'Luyện Thú Sư',
    alias: 'Thuần Thú',
    group: 'Phe Dân',
    rules: [
      'Sở hữu thú cảnh vệ 1 mạng. Có thể giữ cho mình hoặc gửi đến nhà người khác.',
      'Nếu gửi trúng Sói (trừ Sói Trùm), thú cảnh vệ chết (thông báo đêm sau).',
      '* Chó: 1 nhà. Chim: 3 nhà kế nhau.',
    ],
    details: [
      'Sói cắn người đang giữ thú thì thú chết thay.',
      'Đêm sau QT báo: bấm like là còn thú, lắc tay là thú đã chết.',
      'Bị tuần tra thì thú ở lại với bạn.',
      'Đụng Sói Độc: thú chết, Luyện Thú Sư sống.',
    ],
    tips: ['Đêm có người khác chết mà bạn vẫn mất thú: người vừa nhận thú có thể là Sói. Lưu ý ngoài Sói cắn còn chức năng khác giết người.'],
  },
  {
    card: '036.NuCungThu',
    name: 'Nữ Cung Thủ',
    group: 'Phe Dân',
    rules: ['Bạn có [N/8] mũi tên, có thể dùng nhiều lần 1 đêm.', 'Nếu trúng người cùng phe, bạn tự sát chết theo.'],
    details: ['Bắn trúng Sói Gương thì bạn cũng chết cùng.'],
    tips: ['Chọn người đã lộ là khác phe, ví dụ nhờ kết quả soi của Tiên Tri hoặc Sói Hoàng Tử đã lật bài.'],
  },
  {
    card: '037.NguoiHoaBinh',
    name: 'Người Hòa Bình',
    group: 'Phe Dân',
    rules: [
      'Có Số Mạng = [N/2], Số Phiếu = Số Mạng còn lại.',
      'Khi bị cắn/giết/có 1 người chết, bạn mất 1 mạng.',
      'Có thể hi sinh 1/2 số mạng còn lại để lật bài lộ vai.',
    ],
    details: ['Nếu thuộc Couple cùng chết, khi người kia chết thì bạn chết luôn dù còn nhiều mạng.'],
  },
  {
    card: '038.TuanTraVien',
    name: 'Tuần Tra Viên',
    group: 'Phe Dân',
    rules: [
      'Mỗi đêm, tuần tra nhà 1 người. Nếu gặp Sói (trừ Sói Trùm), bạn chết.',
      'Ngược lại, người đó sẽ được báo bị khóa các chức năng chủ động.',
    ],
    details: [
      'Sói (trừ Sói Con) bị tuần tra thì mất luôn chức năng đặc biệt.',
      'Chỉ còn 1 Sói (trừ Sói Trùm) thì tuần tra khóa luôn vết cắn của Sói đó.',
      'Khóa được chức năng chém của Song Sinh đã hóa Quỷ.',
      'Sói Hoàng Tử, Kỵ Sỹ, Thánh Nữ bị tuần tra thì không dùng được chức năng lật bài vào hôm sau.',
    ],
    tips: ['Có thể hi sinh để khóa một chức năng đặc biệt của phe Sói.'],
  },
  {
    card: '039.PhapSuTrang',
    name: 'Pháp Sư Trắng',
    group: 'Phe Dân',
    rules: [
      'Dậy trước vào đêm chẵn. Mỗi đêm, bạn chọn Bốc hoặc Đổi hoặc Xài 1 bảo vật.',
      'Sau đó Giữ hoặc Xài bảo vật mình có.',
      'Nếu có xài bảo vật thì phải nghỉ mệt vào đêm sau.',
    ],
  },
  {
    card: '040.ThanhNu',
    name: 'Thánh Nữ',
    group: 'Phe Dân',
    rules: [
      'Lật bài lộ vai & hi sinh để thay đổi kết quả bỏ phiếu (từ chết thành sống và ngược lại).',
      'Sau đó lật bài lộ vai 1 người khác trên bàn chơi.',
    ],
    details: ['Khi chính bạn lên giàn, chức năng không được kích hoạt.'],
    tips: ['Bàn trước với làng để kết quả trên giàn đúng ý sau khi bạn lật.', 'Hi sinh đúng lúc để làm rõ mạch game.'],
  },
  {
    card: '041.HonNguyenSu',
    name: 'Hỗn Nguyên Sư',
    group: 'Phe Dân',
    rules: [
      'Mỗi đêm, chọn 2 người, cái chết của 2 người đó sẽ hoán đổi cho nhau trong đêm đó & trong sáng hôm sau.',
      'Không chọn 1 người 2 lượt kế nhau.',
    ],
  },
  {
    card: '042.HienTeSu',
    name: 'Hiến Tế Sư',
    alias: 'Người Lái Đò',
    group: 'Phe Dân',
    rules: [
      'Mỗi đêm, chọn 1 người để hiến tế. Người đó có quyền đồng ý hay không.',
      'Nếu đồng ý, đêm đó chỉ chết 1 mạng đã hiến tế.',
      '* Bạn có tối đa [N/8] lần đưa đò thành công.',
    ],
    details: ['Có quyền hiến tế bản thân.', 'Khi có người lên đò, 2 vết cắn dồn của Sói cũng không chắc chắn giết được người.'],
    tips: [
      'Đưa Dân Làng hoặc người chịu hi sinh để giữ mạng chức năng quan trọng.',
      'Người đã lộ vai muốn hi sinh cũng có thể được đưa đi.',
    ],
  },
  {
    card: '043.TuSyNguyen',
    name: 'Tu Sỹ Nguyền',
    group: 'Phe Dân',
    rules: [
      'Vào đêm 1, bạn chọn:',
      '1. Khiên thánh: vào đêm 1 hoặc 2, chọn 1 người bất tử trong đêm miễn bạn còn sống.',
      '2. Con Bệnh: bạn có chức năng Con Bệnh.',
    ],
  },
  {
    card: '044.TienTriSinhMenh',
    name: 'Tiên Tri Sinh Mệnh',
    group: 'Phe Dân',
    rules: [
      'Soi 2 người để biết họ có cùng phe hay không.',
      'Đêm 1, có 1 lượt Soi, sau đó cứ 1 mạng chết ngày hay 2 mạng chết đêm được +1 lượt Soi.',
      '* Không chọn 1 người 2 lượt kế nhau.',
    ],
    details: [
      'Không tự soi mình với người khác.',
      'Sói Trùm luôn cùng phe với mọi người.',
      'Người ngồi kế Pháp Sư Sói (Hồn Sư) bị đảo phe Dân và Sói.',
      'Phe Bán chưa lên phe thì tính là Dân. Phe lẻ thì khác phe với người khác.',
      'Có lượt thì phải soi, không được để dành.',
    ],
    tips: [
      'Tự tin với kết quả soi của mình.',
      'Soi cặp với người đã lộ vai để có kết quả chắc chắn.',
    ],
  },
  {
    card: '101.TruongLang',
    name: 'Trưởng Làng',
    group: 'Phe Dân',
    rules: [
      'Đầu game, mọi người vote 1 người là Trưởng Làng.',
      'Khi bạn chết, mọi người vote lại Trưởng Làng mới.',
      'Bạn có 2 phiếu vote vào buổi sáng.',
    ],
  },
  {
    card: '060.MaSoi',
    name: 'Ma Sói',
    alias: 'Sói thường',
    group: 'Phe Sói',
    rules: ['Mỗi đêm, thức dậy cùng với các Sói khác & tuyệt diệt các phe khác để chiến thắng.'],
    details: [
      'Bầy Sói chọn 1 người theo số đông. Hòa thì đêm đó không cắn ai.',
      'Sói được cắn Sói khác, hoặc không cắn.',
      'Con Sói thấp nhất trong bầy là con đi cắn.',
    ],
    tips: ['Hi sinh thay cho Sói có chức năng cần giữ lại.', 'Giả chức năng để làm rối mạch game và khui chức năng của Dân.'],
  },
  {
    card: '074.SoiTrum',
    name: 'Sói Trùm',
    group: 'Phe Sói',
    rules: [
      'Bạn có các chức năng sau:',
      '1. Trà trộn: có 1.5 phiếu & cùng phe với mọi thế lực. Khi bạn chết, tất cả dân về 1 phiếu (& ngược lại).',
      '2. Thống lĩnh: duy trì trạng thái bất tử cho Sói Hoàng Tử trên giàn khi bạn còn sống.',
    ],
    tips: ['Đóng vai Dân Làng 1.5 phiếu, vote theo mọi người và sống lâu nhất có thể.'],
  },
  {
    card: '075.SoiHoangTu',
    name: 'Sói Hoàng Tử',
    group: 'Phe Sói',
    rules: ['Khi Sói Trùm còn sống, nếu bạn bị giết trên giàn, bạn lật bài & sống tiếp.'],
    tips: [
      'Không ngại lên giàn khi Sói Trùm còn sống, nhưng vẫn nên giữ vai đang giả.',
      'Né Thợ Săn và Kỵ Sỹ, đừng lộ vai sớm khi họ còn sống.',
    ],
  },
  {
    card: '076.SoiCon',
    name: 'Sói Con',
    group: 'Phe Sói',
    rules: ['Khi bạn chết, Sói được +1 lần cắn trong đêm kế.', 'Có thể dồn 2 lần cắn trong đêm đó để chắc chắn giết 1 người.'],
    details: ['Mỗi đêm chỉ được dồn 2 lần cắn một lần.'],
    tips: ['Chọn đúng lúc để hi sinh, đừng quá sớm.'],
  },
  {
    card: '070.SoiGuong',
    name: 'Sói Gương',
    group: 'Phe Sói',
    rules: ['Bất kỳ chức năng giết nào tác động lên Sói Gương đều phải chết cùng nó.'],
    details: ['Kỵ Sỹ đâm trúng Sói Gương thì cả hai cùng chết.'],
    tips: ['Dụ Kỵ Sỹ, Phù Thủy, Thợ Săn ra tay với bạn.'],
  },
  {
    card: '066.SoiKySinh',
    name: 'Sói Ký Sinh',
    group: 'Phe Sói',
    rules: ['Mỗi đêm, chọn ký sinh lên 1 vật chủ.', 'Linh hồn ký sinh và vật chủ sẽ cùng chết với nhau.'],
    details: ['Ký sinh trúng người đang bật Khiên Phản Vệ thì cả hai cùng chết.'],
    tips: ['Chọn nhân vật mạnh của phe Dân để ký sinh.'],
  },
  {
    card: '071.SoiDoc',
    name: 'Sói Độc',
    group: 'Phe Sói',
    rules: [
      'Mỗi đêm, chọn 1 người để đầu độc. Mục tiêu sẽ mất 0.5 phiếu/đêm & chết khi còn 0 phiếu.',
      'Người đó chết, bạn mới được chọn người khác.',
    ],
    details: ['Đầu độc trúng Nhím đang bật gai thì Sói Độc chết.'],
  },
  {
    card: '067.SoiNguyen',
    name: 'Sói Nguyền',
    group: 'Phe Sói',
    rules: [
      'Khi Sói Trùm chết, đêm tiếp theo bạn chọn 1 người lên làm Sói.',
      'Người đó sẽ thành Sói vào đêm sau nữa & được giữ chức năng cũ.',
    ],
  },
  {
    card: '068.SoiDoatHon',
    name: 'Sói Đoạt Hồn',
    group: 'Phe Sói',
    rules: [
      'Vào đêm 1, bạn chọn:',
      '1. Vào đêm sau Sói Trùm chết, bạn nguyền 1 người thành Sói vào đêm sau nữa (giữ nguyên chức năng).',
      '2. Mỗi đêm, chọn & hút 0.5 phiếu của người khác.',
    ],
  },
  {
    card: '052.SoiLuanHoi',
    name: 'Sói Luân Hồi',
    group: 'Phe Sói',
    rules: [
      'Vào đêm 1, chọn 1 người để chuyển sinh.',
      'Đêm thứ 4 kể từ lúc chọn, Sói luân hồi chết, mục tiêu mất chức năng & trở thành Sói luân hồi mới.',
    ],
    tips: ['Giữ mạng cả bạn và người được chọn tới đêm 4. Có thể nhờ Sói khác hi sinh thay.'],
  },
  {
    card: '050.SoiHinhNhan',
    name: 'Sói Hình Nhân',
    group: 'Phe Sói',
    rules: [
      'Vào đêm 1, chọn chủ nhân (Master).',
      'Khi Master còn sống, bạn không thể chết. Khi Master chết, bạn chết theo.',
      'Số phiếu của bạn về 0 khi bạn vote khác Master.',
    ],
  },
  {
    card: '051.SoiTuocPhep',
    name: 'Sói Tước Phép',
    group: 'Phe Sói',
    rules: [
      'Vào đêm 1 chọn: Tiên Tri (1) hay Bảo Vệ (2).',
      'Mỗi đêm, chọn 1 người. Nếu đúng, bạn cướp chức năng.',
      'Nếu người bị cướp chức năng chết, bạn chết theo.',
    ],
  },
  {
    card: '053.SoiBiAn',
    name: 'Sói Bí Ẩn',
    group: 'Phe Sói',
    rules: ['Bạn là Sói và chọn chức năng ngẫu nhiên vào đêm 1.'],
  },
  {
    card: '069.HonSu',
    name: 'Hồn Sư',
    alias: 'Pháp Sư Sói',
    group: 'Phe Sói',
    rules: [
      'Vào đêm 1, bạn được biết Sói là ai & chọn:',
      '1. Tráo mệnh: thay đổi phe 2 người cạnh bên. +[1 lần đổi chức năng 2 Sói & mất hết chức năng]',
      '2. Xích hồn: xích cách đêm 2 người với nhau. Nếu đêm đó, 1 trong 2 chết thì người kia chết theo.',
    ],
    details: [
      'Không dậy cùng Sói. Bạn biết ai là Sói nhưng Sói không biết bạn.',
      'Tráo mệnh chỉ đảo phe Dân và Sói khi Tiên Tri soi, không đảo phe lẻ.',
      'Xích hồn chỉ có hiệu lực ban đêm và không ảnh hưởng kết quả soi. Bảo vệ hay cứu 1 người thì cả 2 cùng được hưởng.',
    ],
    tips: [
      'Giả Tiên Tri để làm rối mạch game và ép Tiên Tri thật lộ mặt.',
      'Xích một Sói đã lộ với một chức năng mạnh của Dân.',
      'Cẩn thận vì Sói có thể cắn nhầm bạn.',
    ],
  },
  {
    card: '072.MatVuSoi',
    name: 'Mật Vụ Sói',
    group: 'Phe Sói',
    rules: [
      'Bạn theo phe Sói & không biết mặt Sói.',
      'Mỗi đêm, xem bài 1 người, nếu trúng phe Sói thì đêm sau dậy chung với Sói & không được đi xem bài nữa.',
    ],
    details: ['Mật Vụ Sói không có chức năng cắn.'],
    tips: ['Xem bài người dễ chết sớm rồi giả chức năng đó.', 'Quay về với bầy khi cần để báo thông tin và tránh bị cắn nhầm.'],
  },
  {
    card: '077.KePhanBoi',
    name: 'Kẻ Phản Bội',
    group: 'Phe Sói',
    rules: [
      'Người cầm lá này thuộc phe Sói.',
      'Mỗi đêm, hoán đổi vai với người khác. Trong 1 đêm 1 ngày, nếu người đó chết thì bạn chết thay.',
      'Nếu đổi trúng Sói, bạn chết. Nếu Sói chết, bạn chết thay.',
    ],
    details: ['Đổi vai là đổi luôn lá bài. Lá đang lật vẫn để lật khi chuyển sang người mới.'],
    tips: ['Đừng đổi quá sớm ở đêm 1, hãy chờ biết ai không phải Sói.', 'Khi phe Sói đang mạnh, có thể giữ bài để thắng cùng Sói.'],
  },
  {
    card: '059.PhapSuDen',
    name: 'Pháp Sư Đen',
    group: 'Phe Sói',
    rules: [
      'Dậy trước vào đêm lẻ. Mỗi đêm, bạn chọn Bốc hoặc Đổi hoặc Xài 1 bảo vật.',
      'Sau đó Giữ hoặc Xài bảo vật mình có.',
      'Nếu có xài bảo vật thì phải nghỉ mệt vào đêm sau.',
    ],
  },
  {
    card: '078.DeathNoteOwner',
    name: 'Sứ Giả Tử Thần',
    alias: 'Death Note Owner',
    group: 'Phe lẻ',
    rules: [
      'Bạn sở hữu Death Note.',
      'Mỗi đêm, chọn & ghi chức năng của 1 người. Nếu đúng, người đó chết ngay lập tức.',
      'Bạn thắng khi ghi được [N/4] điểm.',
    ],
  },
  {
    card: '079.QuaBaoTu',
    name: 'Quạ Báo Tử',
    group: 'Phe lẻ',
    rules: [
      'Mỗi đêm, chọn:',
      '1. Gọi hồn: nhờ Quản trò đọc chức năng của 1 người. Sau 3 lần, người đó chết & bạn ghi 1 điểm. Bạn thắng khi ghi được [N/4] điểm.',
      '2. Nói láo: nhờ Quản Trò đọc 1 chức năng bất kỳ.',
    ],
    details: [
      'Lần thứ 3 mà người đó không thể chết: gọi tiếp cho đến khi chết, hoặc đổi mục tiêu.',
      'Người đó đổi chức năng thì lần sau gọi chức năng mới, số lần gọi vẫn được tính tiếp.',
    ],
    tips: ['Giữ game cân bằng, đừng ép một phe thua quá nhanh.'],
  },
  {
    card: '080.SongSinh',
    name: 'Song Sinh',
    group: 'Phe lẻ',
    rules: [
      'Vào đêm 1, thức dậy nhận mặt nhau. Ban đầu, bạn là dân làng 1.5 phiếu.',
      'Khi 1 trong 2 chết, người còn lại hóa Quỷ, mỗi đêm đi chém 1 người. Khi này, bạn chỉ còn 1 phiếu.',
    ],
    details: [
      'Quỷ có 2 mạng với vết Sói cắn.',
      'Phù Thủy còn bình cứu vẫn thấy vết chém của Quỷ.',
      'Quỷ thắng ở vòng 6 người.',
    ],
    tips: ['Đóng vai Dân Làng tới khi một người chết. Có thể chủ động hi sinh một người để đẩy nhanh game.'],
  },
  {
    card: '082.SoiHoang',
    name: 'Sói Hoang',
    group: 'Phe lẻ',
    rules: ['Bạn thuộc phe lẻ, không dậy chung với Sói.', 'Mỗi đêm, thấy vết cắn của Sói ở đâu.', 'Bạn có [N/8] lần cắn.'],
  },
  {
    card: '083.MaGuong',
    name: 'Ma Gương',
    alias: 'Say Rượu',
    group: 'Phe Bán',
    rules: ['Vào đêm 3, bạn bốc 1 trong các lá bài của người chết để sao chép & sống lại chức năng của người đó.'],
    details: [
      'Chức năng nhận được làm mới từ đầu, không phụ thuộc lá cũ.',
      'Không có lá nào để bốc, hoặc trúng chức năng đã có người kế thừa: thành Dân Làng 1 phiếu.',
      'Bốc trúng Thợ Săn Báo Thù thì giữ nguyên cha mẹ.',
      'Chết trước khi bốc bài ở đêm 3 thì tính là thua.',
    ],
    tips: ['Sống tới đêm 3, đừng nghiêng về phe nào quá sớm.', 'Theo dõi người chết để đoán lá mình sẽ bốc.'],
  },
  {
    card: '084.CupidChanDoi',
    name: 'Cupid Chán Đời',
    group: 'Phe Bán',
    rules: [
      'Ban đầu, bạn là Chán Đời: thắng khi chết trên giàn.',
      'Khi 1 chức năng tác động trong đêm, bạn couple & theo phe người đó. Couple sẽ chết thay cho nhau.',
      '[Nếu có 2+ tác động trong đêm khi còn là Chán Đời thì bạn chết.]',
    ],
    details: ['Sói cắn Chán Đời thì thành Couple với con Sói đi cắn, Sói không chết.'],
    tips: ['Còn là Chán Đời: tìm cách bị treo để thắng một mình.', 'Đã thành cặp: bảo vệ nhau để thắng theo phe.'],
  },
  {
    card: '085.NhanBanHacAm',
    name: 'Nhân Bản Hắc Ám',
    group: 'Phe Bán',
    rules: [
      'Vào đêm 1, chọn 1 người & giữ mạng cho người đó 3 đêm 3 ngày, nếu không bạn phải chết thay.',
      'Đêm 4, bạn giết chết & chơi tiếp vai người đó.',
      '* Hoặc dời cho tới đêm người đó có khả năng chết.',
    ],
    details: [
      'Chức năng nhận được phục hồi từ đầu, ví dụ Phù Thủy có lại đủ bình.',
      'Nhận Thợ Săn Báo Thù thì chọn lại cha mẹ từ đầu.',
    ],
    tips: ['Âm thầm bảo vệ người đã chọn.', 'Bị khui thì nói đã chọn một người phe thiện, để Dân không giết bạn.'],
  },
  {
    card: '086.ThoSanBaoThu',
    name: 'Thợ Săn Báo Thù',
    group: 'Phe Bán',
    rules: [
      'Vào đêm 1, chỉ ra cha mẹ. Ban đầu, bạn chưa có súng.',
      'Khi 1 trong 2 chết ngày: bạn có súng phe Sói, chết đêm: bạn có súng phe Dân.',
      'Cả 2 chết hết, bạn chết theo.',
    ],
    details: ['Có súng thì ghim 1 người. Bạn chết thì người đó chết cùng.', 'Cha hoặc mẹ chết thì có súng ngay trong đêm đó.'],
    tips: ['Chọn ít nhất một trong hai cha mẹ là người có khả năng sống lâu.', 'Có thể khai sai cha mẹ để đánh lạc hướng Sói.'],
  },
  {
    card: '087.TapSu',
    name: 'Tập Sự',
    group: 'Phe Bán',
    rules: [
      'Kế thừa & theo phe của người chết đầu tiên: Tiên Tri, Pháp Sư, Mật Vụ, ... vào đêm tiếp theo.',
      'Nếu 2+ chức năng chết cùng lúc, bạn bốc ngẫu nhiên.',
    ],
    tips: ['Thuyết phục mọi người giữ bạn lại như người dự phòng cho chức năng sẽ kế thừa.'],
  },
  {
    card: '088.SieuTrom',
    name: 'Siêu Trộm',
    group: 'Phe Bán',
    rules: ['Vào đêm 1, chọn 1 trong các chức năng còn lại.', 'Ưu tiên chọn phe lẻ > phe Sói > còn lại.'],
  },
  {
    card: '094.QuyVuong',
    name: 'Quỷ Vương',
    group: 'Phe Quỷ',
    rules: [
      'Có Số Mạng = Số Phiếu = Số Tín Đồ triệu hồi bạn.',
      'Khi được triệu hồi, sẽ được kế thừa chức năng đã chết.',
      'Mỗi đêm, đi giết 1 người.',
    ],
  },
  {
    card: '095.TinDo',
    name: 'Tín Đồ',
    group: 'Phe Quỷ',
    rules: [
      'Bạn có 1.5 phiếu vote vào buổi sáng.',
      'Mỗi đêm dậy cùng nhau để thống nhất có triệu hồi Quỷ Vương hay không. Nếu có, chọn 1 Tín Đồ lên làm Quỷ Vương.',
    ],
  },
  {
    card: '047.BinhMaThuat',
    name: 'Bình Ma Thuật',
    alias: 'Phù Thủy',
    group: 'Vũ khí',
    rules: [
      'Bạn là Phù Thủy có:',
      '+1 bình cứu: dùng cứu mạng người bị Sói cắn. Khi đã dùng thì bạn không thấy vết Sói cắn nữa.',
      '+1 bình giết: phép thuật giết người xuyên bảo vệ.',
    ],
    details: [
      'Không thấy vết cắn nếu người đó đã được Bảo Vệ.',
      'Quăng bình giết vào Chán Đời mà đêm đó không ai khác đụng tới Chán Đời thì sáng ra Phù Thủy chết.',
    ],
    tips: [
      'Nhớ kỹ vết cắn của Sói và phối hợp với Bảo Vệ để tìm Sói.',
      'Thấy người bị cắn mà sáng ra không chết: có thể đó là Chán Đời đã bị bắt.',
      'Bình giết có thể dùng cho Sói Hoàng Tử đã lộ vai.',
    ],
  },
  {
    card: '048.KhienPhanVe',
    name: 'Khiên Phản Vệ',
    alias: 'Nhím',
    group: 'Vũ khí',
    rules: [
      'Bạn là Nhím có [N/8] lần kích gai trong đêm. Đêm bạn kích gai, ai tác động lên bạn sẽ chết.',
      'Giáp gai cứu bạn khỏi vết Sói cắn, khi này con Sói thấp nhất sẽ chết.',
    ],
    details: ['Sói Ký Sinh chọn bạn trong đêm kích gai: Sói Ký Sinh chết và bạn chết cùng.'],
    tips: ['Giả chức năng để dụ Sói cắn.', 'Cẩn thận: kích gai cũng giết chức năng phe Dân đụng vào bạn.'],
  },
  {
    card: '049.ThuongPhanXet',
    name: 'Thương Phán Xét',
    alias: 'Kỵ Sỹ',
    group: 'Vũ khí',
    rules: [
      'Bạn là Kỵ Sỹ. Vào buổi sáng, bạn có thể lật bài lộ vai & đâm 1 người.',
      'Đâm thú: thú chết. Ngược lại, bạn chết. Sau đó hết ngày.',
      '* Có thể mở hội nghị bàn tròn, mỗi người có 10s cung cấp thông tin.',
    ],
    details: [
      'Thú do QT liệt kê, thường là Sói, Chim, Nhím...',
      'Phải lật bài trước khi QT chốt kết quả vote lên giàn. Chỉ được đâm 1 lần.',
      'Đâm trúng Sói Gương thì cả hai cùng chết.',
    ],
    tips: ['Quan sát và nối thông tin kỹ rồi mới đâm.', 'Có thể nhận mình là Khiên Phản Vệ để Sói ngại cắn.'],
  },
  {
    card: '089.PhanXet',
    name: 'Phán Xét',
    group: 'Bảo vật',
    rules: [
      '* PSư Trắng: px khác phe là chết, cùng phe tự sát.',
      '* PSư Đen: px khác phe + có chức năng là chết, cùng phe thì lật bài lộ vai của Pháp Sư Đen.',
    ],
  },
  {
    card: '090.BangPhong',
    name: 'Băng Phong',
    group: 'Bảo vật',
    rules: ['Khóa chức năng có thông báo của 1 người.', 'Ngọc chỉ rớt ra khi: PSư chết hoặc người đó chết.'],
  },
  {
    card: '091.ChienCa',
    name: 'Chiến Ca',
    group: 'Bảo vật',
    rules: [
      'Tăng sức mạnh cho phe mình khi sử dụng.',
      '* Phe Sói: +1 lần cắn đêm đó & có 1.5 phiếu ngày hôm sau.',
      '* Phe Dân: mọi chức năng được kích hoặc thêm 1 lần vào [1 đêm 1 ngày tiếp theo].',
    ],
  },
  {
    card: '092.HuyetNgoc',
    name: 'Huyết Ngọc',
    group: 'Bảo vật',
    rules: ['Có thể chọn:', '1. Tăng thêm 1 mạng cho 1 người bất kỳ.', '2. Giữ & thế mạng cho người cùng phe chết trước sau đó.'],
  },
  {
    card: '093.ChieuMo',
    name: 'Chiêu Mộ',
    group: 'Bảo vật',
    rules: [
      'Chọn & thu phục 1 người chơi:',
      '* Phe Bán: giữ chức năng và dậy chung với bạn.',
      '* Cùng phe Dân: lật bài lộ vai người đó.',
      '* Cùng phe Sói: lật bài lộ vai của bạn.',
    ],
  },
];

export const seatRoles = roles.filter(({ group }) => group !== 'Vũ khí' && group !== 'Bảo vật');

export const roleNameOf = (card: string) => roles.find((role) => role.card === card)?.name ?? card;
