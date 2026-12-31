import { gamePhaseLabel, isDead, type GamePhase } from './gamePhase';

export interface NightRole {
  name: string;
  cards: string[];
  vote?: 'player' | 'yesNo';
}

export interface DealtRole {
  playerName: string;
  card: string;
}

export interface RoleRecord extends DealtRole {
  phaseLabel: string;
}

export type RoleDeckView = { takenBy?: string; card?: string; isDiscarded?: boolean }[];

export interface PlayerVote {
  playerName: string;
  vote: string;
}

export const pickRoleStep = 'Pick role';
export const thiefStep = 'Siêu Trộm';
export const thiefCard = '088.SieuTrom';

const weaponHolders = ['032.KiemSy', '033.ThuatSy'];
const wolfPack = [
  '060.MaSoi',
  '074.SoiTrum',
  '075.SoiHoangTu',
  '076.SoiCon',
  '070.SoiGuong',
  '066.SoiKySinh',
  '071.SoiDoc',
  '067.SoiNguyen',
  '068.SoiDoatHon',
  '052.SoiLuanHoi',
  '050.SoiHinhNhan',
  '051.SoiTuocPhep',
  '053.SoiBiAn',
];

export const nightRoles: NightRole[] = [
  { name: thiefStep, cards: [thiefCard] },
  { name: 'Song Sinh', cards: ['080.SongSinh'] },
  { name: 'Nhân Bản Hắc Ám', cards: ['085.NhanBanHacAm'] },
  { name: 'Thợ Săn Báo Thù', cards: ['086.ThoSanBaoThu'] },
  { name: 'Tập Sự', cards: ['087.TapSu'] },
  { name: 'Ma Gương', cards: ['083.MaGuong'] },
  { name: 'Kiếm Sỹ', cards: ['032.KiemSy'] },
  { name: 'Thuật Sỹ', cards: ['033.ThuatSy'] },
  { name: 'Khiên Phản Vệ', cards: weaponHolders },
  { name: 'Bình Ma Thuật', cards: weaponHolders },
  { name: 'Pháp Sư Trắng', cards: ['039.PhapSuTrang'] },
  { name: 'Pháp Sư Đen', cards: ['059.PhapSuDen'] },
  { name: 'Tuần Tra Viên', cards: ['038.TuanTraVien'] },
  { name: 'Hồn Sư', cards: ['069.HonSu'] },
  { name: 'Hỗn Nguyên Sư', cards: ['041.HonNguyenSu'] },
  { name: 'Kẻ Phản Bội', cards: ['077.KePhanBoi'] },
  { name: 'Bảo Vệ', cards: ['031.BaoVe'] },
  { name: 'Tu Sỹ Nguyền', cards: ['043.TuSyNguyen'] },
  { name: 'Luyện Thú Sư', cards: ['035.LuyenThuSu'] },
  { name: 'Hiến Tế Sư', cards: ['042.HienTeSu'] },
  { name: 'Sói Luân Hồi', cards: ['052.SoiLuanHoi'] },
  { name: 'Sói Hình Nhân', cards: ['050.SoiHinhNhan'] },
  { name: 'Sói Tước Phép', cards: ['051.SoiTuocPhep'] },
  { name: 'Sói Đoạt Hồn', cards: ['068.SoiDoatHon'] },
  { name: 'Sói Nguyền', cards: ['067.SoiNguyen'] },
  { name: 'Sói Bí Ẩn', cards: ['053.SoiBiAn'] },
  { name: 'Bầy Sói', cards: wolfPack, vote: 'player' },
  { name: 'Sói Ký Sinh', cards: ['066.SoiKySinh'] },
  { name: 'Sói Độc', cards: ['071.SoiDoc'] },
  { name: 'Mật Vụ Sói', cards: ['072.MatVuSoi'] },
  { name: 'Sói Hoang', cards: ['082.SoiHoang'] },
  { name: 'Nữ Cung Thủ', cards: ['036.NuCungThu'] },
  { name: 'Sứ Giả Tử Thần', cards: ['078.DeathNoteOwner'] },
  { name: 'Quạ Báo Tử', cards: ['079.QuaBaoTu'] },
  { name: 'Tiên Tri Sinh Mệnh', cards: ['044.TienTriSinhMenh'] },
  { name: 'Tín Đồ', cards: ['095.TinDo'], vote: 'yesNo' },
  { name: 'Quỷ Vương', cards: ['094.QuyVuong'] },
  { name: 'Cupid', cards: ['084.CupidChanDoi'] },
];

export const nightRoleOf = ({ nightStep }: GamePhase) => nightRoles.find(({ name }) => name === nightStep);

export function isCalled(phase: GamePhase, playerName: string, card: string | undefined, roleHistory: RoleRecord[] = []): boolean {
  if (card === undefined || isDead(phase, playerName)) return false;
  const hasJustChangedRole =
    phase.nightStep === thiefStep &&
    roleHistory.some((record) => record.playerName === playerName && record.phaseLabel === gamePhaseLabel(phase));
  return hasJustChangedRole || (nightRoleOf(phase)?.cards.includes(card) ?? false);
}

function rolesInText(phasesText: string, nightNumber: number): NightRole[] {
  return phasesText.split('\n').flatMap((line) => {
    const heading = /^Đêm (\d+) - (.+)$/.exec(line.trim());
    const role = nightRoles.find(({ name }) => heading?.[2]?.startsWith(name));
    return role && Number(heading?.[1]) === nightNumber ? [role] : [];
  });
}

export function nightStepsFrom(phasesText: string, nightNumber: number, setupCards: string[]): string[] {
  const isOddNight = nightNumber % 2 === 1;
  const everyNight = nightNumber === 1 ? [] : rolesInText(phasesText, 2).map(({ name }) =>
    name === 'Pháp Sư Trắng' && isOddNight ? 'Pháp Sư Đen' : name,
  );
  const ownSteps = rolesInText(phasesText, nightNumber).map(({ name }) => name);
  const roleSteps = [...new Set([...ownSteps, ...everyNight])].filter((stepName) =>
    nightRoles.some(({ name, cards }) => name === stepName && cards.some((card) => setupCards.includes(card))),
  );
  const hasPickRole = setupCards.length > 0 && phasesText.split('\n').includes(`Đêm ${nightNumber} - ${pickRoleStep}:`);
  return hasPickRole ? [pickRoleStep, ...roleSteps] : roleSteps;
}
