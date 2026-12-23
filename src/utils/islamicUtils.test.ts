import test from 'node:test';
import assert from 'node:assert/strict';
import {
  buildDualCalendarMonth,
  calculatePrayerDay,
  calculateQiblaInfo,
  gregorianToHijri,
} from './islamicUtils';
import { CITIES } from '../data/islamicData';
import type { PrayerSettings } from '../types';

const DEFAULT_SETTINGS: PrayerSettings = {
  notificationsEnabled: false,
  prayerAlerts: { fajr: false, dhuhr: false, asr: false, maghrib: false, isha: false },
  calculationMethod: 'MuslimWorldLeague',
  asrMethod: 'Standard',
  adjustments: { fajr: 0, sunrise: 0, dhuhr: 0, asr: 0, maghrib: 0, isha: 0 },
};

test('calculatePrayerDay orders all 5 prayers chronologically and reflects Hanafi Asr shift', () => {
  const mv = CITIES[0];
  const date = new Date(2026, 11, 23, 12, 0, 0);
  const standardDay = calculatePrayerDay(mv, date, DEFAULT_SETTINGS, date);

  assert.ok(standardDay.fajr < standardDay.sunrise);
  assert.ok(standardDay.sunrise < standardDay.dhuhr);
  assert.ok(standardDay.dhuhr < standardDay.asr);
  assert.ok(standardDay.asr < standardDay.maghrib);
  assert.ok(standardDay.maghrib < standardDay.isha);
  assert.equal(standardDay.schedule.length, 5);

  const hanafiDay = calculatePrayerDay(
    mv,
    date,
    { ...DEFAULT_SETTINGS, asrMethod: 'Hanafi' },
    date
  );
  assert.ok(hanafiDay.asr.getTime() > standardDay.asr.getTime());

  const adjustedDay = calculatePrayerDay(
    mv,
    date,
    { ...DEFAULT_SETTINGS, adjustments: { ...DEFAULT_SETTINGS.adjustments, fajr: 5 } },
    date
  );
  assert.equal(
    Math.round((adjustedDay.fajr.getTime() - standardDay.fajr.getTime()) / 60000),
    5
  );
});

test('calculateQiblaInfo returns accurate bearings for major world cities', () => {
  const mv = calculateQiblaInfo(37.3861, -122.0839);
  assert.ok(mv.bearing > 15 && mv.bearing < 25, `Expected ~19°, got ${mv.bearing}`);
  assert.ok(mv.distanceKm > 12000 && mv.distanceKm < 14000);

  const london = calculateQiblaInfo(51.5072, -0.1276);
  assert.ok(london.bearing > 115 && london.bearing < 123, `Expected ~119°, got ${london.bearing}`);

  const jakarta = calculateQiblaInfo(-6.2088, 106.8456);
  assert.ok(jakarta.bearing > 290 && jakarta.bearing < 300, `Expected ~295°, got ${jakarta.bearing}`);
});

test('gregorianToHijri and buildDualCalendarMonth apply adjustment days cleanly', () => {
  const baseDate = new Date(2026, 11, 23);
  const h0 = gregorianToHijri(baseDate, 0);
  const hPlus1 = gregorianToHijri(baseDate, 1);
  assert.ok(h0.year >= 1447 && h0.year <= 1449);
  assert.notEqual(h0.day, hPlus1.day);

  const cal = buildDualCalendarMonth(2026, 11, 0, baseDate);
  assert.ok(cal.cells.length === 35 || cal.cells.length === 42);
  const todayCell = cal.cells.find((c) => c.isToday);
  assert.equal(todayCell?.gregorianDay, 23);
  assert.ok(cal.hijriRangeLabel.length > 4);
});
