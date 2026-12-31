import { pickRoleStep, type GamePhase } from '@ww/shared';

export function wakeUpTextFor({ nightStep, dayStep }: GamePhase): string | null {
  if (nightStep === pickRoleStep) return 'Mọi người chọn 1 lá bài để nhận vai!';
  if (nightStep) return `${nightStep} ơi, dậy đi!`;
  return dayStep === 'morning' ? 'Trời sáng rồi, mọi người dậy đi!' : null;
}
