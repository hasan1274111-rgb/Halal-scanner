import {
  CalculationMethod,
  Coordinates,
  Madhab,
  Prayer,
  PrayerTimes,
  Qibla,
} from 'adhan';
import type {
  AsrMethodId,
  CalculationMethodId,
  City,
  PrayerSettings,
} from '../types';

export interface PrayerScheduleItem {
  key: 'fajr' | 'dhuhr' | 'asr' | 'maghrib' | 'isha';
  label: string;
  startTime: Date;
  endTime: Date;
  formattedStart: string;
  formattedRange: string;
  isCurrent: boolean;
}

export interface ComputedPrayerDay {
  fajr: Date;
  sunrise: Date;
  dhuhr: Date;
  asr: Date;
  maghrib: Date;
  isha: Date;
  sunset: Date;
  currentPrayer: 'fajr' | 'dhuhr' | 'asr' | 'maghrib' | 'isha';
  currentPrayerLabel: string;
  nextPrayerLabel: string;
  nextPrayerTime: Date;
  countdownHours: number;
  countdownMinutes: number;
  countdownSeconds: number;
  schedule: PrayerScheduleItem[];
  formattedSunrise: string;
  formattedSunset: string;
}

export function getAdhanParams(method: CalculationMethodId, asr: AsrMethodId) {
  let params = CalculationMethod.MuslimWorldLeague();
  switch (method) {
    case 'Egyptian':
      params = CalculationMethod.Egyptian();
      break;
    case 'Karachi':
      params = CalculationMethod.Karachi();
      break;
    case 'UOIF':
      params = CalculationMethod.MuslimWorldLeague();
      params.fajrAngle = 12;
      params.ishaAngle = 12;
      break;
    case 'NorthAmerica':
      params = CalculationMethod.NorthAmerica();
      break;
    case 'UmmAlQura':
      params = CalculationMethod.UmmAlQura();
      break;
    case 'Automatic':
    case 'MuslimWorldLeague':
    default:
      params = CalculationMethod.MuslimWorldLeague();
      break;
  }
  params.madhab = asr === 'Hanafi' ? Madhab.Hanafi : Madhab.Shafi;
  return params;
}

export function formatTimeInZone(date: Date, timeZone: string): string {
  try {
    return new Intl.DateTimeFormat('en-US', {
      hour: 'numeric',
      minute: '2-digit',
      hour12: true,
      timeZone,
    }).format(date);
  } catch {
    return date.toLocaleTimeString('en-US', {
      hour: 'numeric',
      minute: '2-digit',
      hour12: true,
    });
  }
}

export function calculatePrayerDay(
  city: City,
  date: Date,
  settings: PrayerSettings,
  now: Date = new Date()
): ComputedPrayerDay {
  const coords = new Coordinates(city.lat, city.lng);
  const params = getAdhanParams(settings.calculationMethod, settings.asrMethod);
  params.adjustments.fajr = settings.adjustments.fajr;
  params.adjustments.sunrise = settings.adjustments.sunrise;
  params.adjustments.dhuhr = settings.adjustments.dhuhr;
  params.adjustments.asr = settings.adjustments.asr;
  params.adjustments.maghrib = settings.adjustments.maghrib;
  params.adjustments.isha = settings.adjustments.isha;

  const pt = new PrayerTimes(coords, date, params);
  const tomorrow = new Date(date.getTime() + 86400000);
  const ptTomorrow = new PrayerTimes(coords, tomorrow, params);

  const cur = pt.currentPrayer(now);
  let currentKey: 'fajr' | 'dhuhr' | 'asr' | 'maghrib' | 'isha' = 'isha';
  if (cur === Prayer.Fajr || cur === Prayer.Sunrise) currentKey = 'fajr';
  else if (cur === Prayer.Dhuhr) currentKey = 'dhuhr';
  else if (cur === Prayer.Asr) currentKey = 'asr';
  else if (cur === Prayer.Maghrib) currentKey = 'maghrib';
  else currentKey = 'isha';

  let nextPrayerLabel = 'Fajr';
  let nextPrayerTime = ptTomorrow.fajr;

  if (now < pt.fajr) {
    nextPrayerLabel = 'Fajr';
    nextPrayerTime = pt.fajr;
  } else if (now < pt.dhuhr) {
    nextPrayerLabel = 'Dhuhr';
    nextPrayerTime = pt.dhuhr;
  } else if (now < pt.asr) {
    nextPrayerLabel = 'Asr';
    nextPrayerTime = pt.asr;
  } else if (now < pt.maghrib) {
    nextPrayerLabel = 'Maghrib';
    nextPrayerTime = pt.maghrib;
  } else if (now < pt.isha) {
    nextPrayerLabel = 'Isha';
    nextPrayerTime = pt.isha;
  } else {
    nextPrayerLabel = 'Fajr';
    nextPrayerTime = ptTomorrow.fajr;
  }

  const diffMs = Math.max(0, nextPrayerTime.getTime() - now.getTime());
  const totalSec = Math.floor(diffMs / 1000);
  const countdownHours = Math.floor(totalSec / 3600);
  const countdownMinutes = Math.floor((totalSec % 3600) / 60);
  const countdownSeconds = totalSec % 60;

  const fmt = (d: Date) => formatTimeInZone(d, city.timeZone);
  const nextDayShort = tomorrow.toLocaleDateString('en-GB', {
    day: 'numeric',
    month: 'short',
    timeZone: city.timeZone,
  });

  const schedule: PrayerScheduleItem[] = [
    {
      key: 'fajr',
      label: 'Fajr',
      startTime: pt.fajr,
      endTime: pt.sunrise,
      formattedStart: fmt(pt.fajr),
      formattedRange: `${fmt(pt.fajr)} – ${fmt(pt.sunrise)}`,
      isCurrent: currentKey === 'fajr',
    },
    {
      key: 'dhuhr',
      label: 'Dhuhr',
      startTime: pt.dhuhr,
      endTime: pt.asr,
      formattedStart: fmt(pt.dhuhr),
      formattedRange: `${fmt(pt.dhuhr)} – ${fmt(pt.asr)}`,
      isCurrent: currentKey === 'dhuhr',
    },
    {
      key: 'asr',
      label: 'Asr',
      startTime: pt.asr,
      endTime: pt.maghrib,
      formattedStart: fmt(pt.asr),
      formattedRange: `${fmt(pt.asr)} – ${fmt(pt.maghrib)}`,
      isCurrent: currentKey === 'asr',
    },
    {
      key: 'maghrib',
      label: 'Maghrib',
      startTime: pt.maghrib,
      endTime: pt.isha,
      formattedStart: fmt(pt.maghrib),
      formattedRange: `${fmt(pt.maghrib)} – ${fmt(pt.isha)}`,
      isCurrent: currentKey === 'maghrib',
    },
    {
      key: 'isha',
      label: 'Isha',
      startTime: pt.isha,
      endTime: ptTomorrow.fajr,
      formattedStart: fmt(pt.isha),
      formattedRange: `${fmt(pt.isha)} – ${fmt(ptTomorrow.fajr)} (${nextDayShort})`,
      isCurrent: currentKey === 'isha',
    },
  ];

  const labelMap: Record<typeof currentKey, string> = {
    fajr: 'Fajr',
    dhuhr: 'Dhuhr',
    asr: 'Asr',
    maghrib: 'Maghrib',
    isha: 'Isha',
  };

  return {
    fajr: pt.fajr,
    sunrise: pt.sunrise,
    dhuhr: pt.dhuhr,
    asr: pt.asr,
    maghrib: pt.maghrib,
    isha: pt.isha,
    sunset: pt.maghrib,
    currentPrayer: currentKey,
    currentPrayerLabel: labelMap[currentKey],
    nextPrayerLabel,
    nextPrayerTime,
    countdownHours,
    countdownMinutes,
    countdownSeconds,
    schedule,
    formattedSunrise: fmt(pt.sunrise),
    formattedSunset: fmt(pt.maghrib),
  };
}

/**
 * Calculates Qibla direction (degrees clockwise from True North) and distance to Kaaba (km).
 */
export function calculateQiblaInfo(lat: number, lng: number): {
  bearing: number;
  cardinal: string;
  distanceKm: number;
} {
  const bearing = Math.round(Qibla(new Coordinates(lat, lng)) * 10) / 10;
  const dirs = ['N', 'NNE', 'NE', 'ENE', 'E', 'ESE', 'SE', 'SSE', 'S', 'SSW', 'SW', 'WSW', 'W', 'WNW', 'NW', 'NNW'];
  const cardinal = dirs[Math.round(((bearing % 360) / 22.5)) % 16];

  const kaabaLat = 21.4225;
  const kaabaLng = 39.8262;
  const R = 6371;
  const dLat = ((kaabaLat - lat) * Math.PI) / 180;
  const dLng = ((kaabaLng - lng) * Math.PI) / 180;
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos((lat * Math.PI) / 180) *
      Math.cos((kaabaLat * Math.PI) / 180) *
      Math.sin(dLng / 2) ** 2;
  const distanceKm = Math.round(R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a)));

  return { bearing, cardinal, distanceKm };
}

export const HIJRI_MONTHS = [
  'Muharram',
  'Safar',
  'Rabi Al-Awwal',
  'Rabi Al-Thani',
  'Jumada Al-Awwal',
  'Jumada Al-Thani',
  'Rajab',
  'Sha’ban',
  'Ramadan',
  'Shawwal',
  'Dhul-Qa’dah',
  'Dhul-Hijjah',
];

export interface HijriDate {
  day: number;
  month: number; // 1..12
  monthName: string;
  year: number;
}

/**
 * Deterministic Gregorian-to-Hijri (Kuwaiti / Tabular Islamic) conversion
 * with optional manual day offset (-2 to +2 days).
 */
export function gregorianToHijri(date: Date, adjustmentDays = 0): HijriDate {
  const adjusted = new Date(
    Date.UTC(date.getFullYear(), date.getMonth(), date.getDate() + adjustmentDays)
  );
  const day = adjusted.getUTCDate();
  const month = adjusted.getUTCMonth() + 1;
  const year = adjusted.getUTCFullYear();

  const a = Math.floor((14 - month) / 12);
  const y = year + 4800 - a;
  const m = month + 12 * a - 3;
  const jd =
    day +
    Math.floor((153 * m + 2) / 5) +
    365 * y +
    Math.floor(y / 4) -
    Math.floor(y / 100) +
    Math.floor(y / 400) -
    32045;

  const l1 = jd - 1948440 + 10632;
  const n = Math.floor((l1 - 1) / 10631);
  const l2 = l1 - 10631 * n + 354;
  const j =
    Math.floor((10985 - l2) / 5316) * Math.floor((50 * l2) / 17719) +
    Math.floor(l2 / 5670) * Math.floor((43 * l2) / 15238);
  const l3 =
    l2 -
    Math.floor((30 - j) / 15) * Math.floor((17719 * j) / 50) -
    Math.floor(j / 16) * Math.floor((15238 * j) / 43) +
    29;
  const hMonth = Math.floor((24 * l3) / 709);
  const hDay = l3 - Math.floor((709 * hMonth) / 24);
  const hYear = 30 * n + j - 30;

  return {
    day: Math.max(1, Math.min(30, hDay)),
    month: Math.max(1, Math.min(12, hMonth)),
    monthName: HIJRI_MONTHS[Math.max(0, Math.min(11, hMonth - 1))],
    year: hYear,
  };
}

export interface IslamicOccasion {
  title: string;
  hijriLabel: string;
  gregorianDate: Date;
  description: string;
}

const MAJOR_HIJRI_OCCASIONS: { month: number; day: number; title: string; description: string }[] = [
  { month: 1, day: 1, title: 'Islamic New Year', description: 'First day of Muharram marking the Hijri New Year.' },
  { month: 1, day: 10, title: 'Day of Ashura', description: 'Blessed day of voluntary fasting and remembrance.' },
  { month: 3, day: 12, title: 'Mawlid al-Nabi', description: 'Commemoration of the birth of Prophet Muhammad (PBUH).' },
  { month: 7, day: 27, title: 'Isra and Mi’raj', description: 'The Night Journey and Ascension.' },
  { month: 8, day: 15, title: 'Mid-Sha’ban', description: 'Night of reflection ahead of Ramadan.' },
  { month: 9, day: 1, title: 'Start of Ramadan', description: 'Beginning of the blessed month of fasting.' },
  { month: 9, day: 27, title: 'Laylat al-Qadr (27th)', description: 'Seeking the Night of Decree in the last ten nights.' },
  { month: 10, day: 1, title: 'Eid al-Fitr', description: 'Festival of Breaking the Fast.' },
  { month: 12, day: 9, title: 'Day of Arafah', description: 'Pinnacle day of Hajj and recommended day of fasting.' },
  { month: 12, day: 10, title: 'Eid al-Adha', description: 'Festival of Sacrifice.' },
];

export interface DualCalendarCell {
  date: Date;
  gregorianDay: number;
  hijri: HijriDate;
  inCurrentMonth: boolean;
  isToday: boolean;
  occasion?: string;
}

export function buildDualCalendarMonth(
  year: number,
  monthIndex: number, // 0..11
  adjustmentDays = 0,
  today: Date = new Date()
): {
  cells: DualCalendarCell[];
  hijriRangeLabel: string;
  occasions: IslamicOccasion[];
} {
  const firstOfMonth = new Date(year, monthIndex, 1);
  const startDow = firstOfMonth.getDay(); // 0=Sun
  const daysInMonth = new Date(year, monthIndex + 1, 0).getDate();

  const totalCells = startDow + daysInMonth <= 35 ? 35 : 42;
  const cells: DualCalendarCell[] = [];
  const occasions: IslamicOccasion[] = [];

  for (let i = 0; i < totalCells; i++) {
    const dayOffset = i - startDow;
    const cellDate = new Date(year, monthIndex, 1 + dayOffset);
    const inCurrentMonth = cellDate.getMonth() === monthIndex;
    const hijri = gregorianToHijri(cellDate, adjustmentDays);
    const isToday =
      cellDate.getFullYear() === today.getFullYear() &&
      cellDate.getMonth() === today.getMonth() &&
      cellDate.getDate() === today.getDate();

    const matched = MAJOR_HIJRI_OCCASIONS.find(
      (o) => o.month === hijri.month && o.day === hijri.day
    );

    if (inCurrentMonth && matched) {
      occasions.push({
        title: matched.title,
        hijriLabel: `${hijri.day} ${hijri.monthName} ${hijri.year}`,
        gregorianDate: cellDate,
        description: matched.description,
      });
    }

    cells.push({
      date: cellDate,
      gregorianDay: cellDate.getDate(),
      hijri,
      inCurrentMonth,
      isToday,
      occasion: matched?.title,
    });
  }

  const firstHijri = gregorianToHijri(new Date(year, monthIndex, 1), adjustmentDays);
  const lastHijri = gregorianToHijri(new Date(year, monthIndex, daysInMonth), adjustmentDays);

  const hijriRangeLabel =
    firstHijri.month === lastHijri.month
      ? `${firstHijri.monthName} ${firstHijri.year}`
      : firstHijri.year === lastHijri.year
      ? `${firstHijri.monthName} ${firstHijri.year} – ${lastHijri.monthName} ${lastHijri.year}`
      : `${firstHijri.monthName} ${firstHijri.year} – ${lastHijri.monthName} ${lastHijri.year}`;

  return { cells, hijriRangeLabel, occasions };
}
