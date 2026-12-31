import { readFileSync } from 'node:fs';
import { expect, it } from 'vitest';
import { isCalled, nightRoles, nightStepsFrom } from '@ww/shared';

const phasesText = readFileSync(new URL('../../data/phases.txt', import.meta.url), 'utf8');
const allCards = nightRoles.flatMap(({ cards }) => cards);

it('calls only the roles of the setup, in the order of phases.txt', () => {
  const cards = ['044.TienTriSinhMenh', '031.BaoVe', '074.SoiTrum', '095.TinDo', '084.CupidChanDoi', '004.DanLang'];
  expect(nightStepsFrom(phasesText, 1, cards)).toEqual(['Pick role', 'Bảo Vệ', 'Bầy Sói', 'Tiên Tri Sinh Mệnh', 'Tín Đồ', 'Cupid']);
  expect(nightStepsFrom(phasesText, 1, ['004.DanLang'])).toEqual(['Pick role']);
  expect(nightStepsFrom(phasesText, 2, ['004.DanLang'])).toEqual([]);
  expect(nightStepsFrom(phasesText, 1, [])).toEqual([]);
});

it('knows every night role somewhere in the first four nights', () => {
  const called = new Set([1, 2, 3, 4].flatMap((nightNumber) => nightStepsFrom(phasesText, nightNumber, allCards)));
  expect(nightRoles.filter(({ name }) => !called.has(name))).toEqual([]);
});

it('puts the special roles of a night first and repeats the second night after it', () => {
  expect(nightStepsFrom(phasesText, 3, allCards)[0]).toBe('Ma Gương');
  expect(nightStepsFrom(phasesText, 4, allCards).slice(0, 2)).toEqual(['Sói Luân Hồi', 'Nhân Bản Hắc Ám']);
  expect(nightStepsFrom(phasesText, 6, allCards)).toEqual(nightStepsFrom(phasesText, 2, allCards));
});

it('alternates the two mages', () => {
  const mages = [1, 2, 3, 4, 5].map((night) => nightStepsFrom(phasesText, night, ['039.PhapSuTrang', '059.PhapSuDen']));
  expect(mages.flat()).toEqual(['Pick role', 'Pháp Sư Đen', 'Pháp Sư Trắng', 'Pháp Sư Đen', 'Pháp Sư Trắng', 'Pháp Sư Đen']);
});

it('calls a living player whose card belongs to the step', () => {
  const phase = { isNight: true, dayNumber: 2, nightStep: 'Bầy Sói', deadNames: ['Chi'] };
  expect(isCalled(phase, 'An', '076.SoiCon')).toBe(true);
  expect(isCalled(phase, 'Chi', '076.SoiCon')).toBe(false);
  expect(isCalled(phase, 'An', '031.BaoVe')).toBe(false);
  expect(isCalled(phase, 'An', undefined)).toBe(false);
});
