import React, { useEffect, useMemo, useState } from 'react';
import {
  ArrowLeft,
  Bell,
  BellOff,
  Check,
  ChevronLeft,
  ChevronRight,
  Compass,
  LocateFixed,
  MapPin,
  Minus,
  Moon,
  Plus,
  Search,
  Settings,
  SlidersHorizontal,
  Sun,
  Sunrise,
  Sunset,
  X,
} from 'lucide-react';
import type {
  AsrMethodId,
  CalculationMethodId,
  City,
  PrayerAdjustments,
  PrayerSettings,
} from '../types';
import { CALCULATION_METHODS, CITIES } from '../data/islamicData';
import {
  calculatePrayerDay,
  calculateQiblaInfo,
  gregorianToHijri,
} from '../utils/islamicUtils';
import {
  AllahNamesArt,
  DuaHandsArt,
  IslamicCalendarArt,
  MosqueSilhouetteArt,
  PrayerMatArt,
  QiblaCompassArt,
  TasbihHandArt,
} from './Icons';

function PrayerIcon({
  prayer,
  className = 'w-5 h-5',
}: {
  prayer: 'fajr' | 'dhuhr' | 'asr' | 'maghrib' | 'isha';
  className?: string;
}) {
  switch (prayer) {
    case 'fajr':
      return <Sunrise className={className} />;
    case 'dhuhr':
      return <Sun className={className} />;
    case 'asr':
      return <Sun className={`${className} opacity-80`} />;
    case 'maghrib':
      return <Sunset className={className} />;
    case 'isha':
      return <Moon className={className} />;
  }
}

export function CityPickerModal({
  open,
  selectedCity,
  onSelectCity,
  onClose,
  onNotify,
}: {
  open: boolean;
  selectedCity: City;
  onSelectCity: (city: City) => void;
  onClose: () => void;
  onNotify: (msg: string) => void;
}) {
  const [query, setQuery] = useState('');
  const [locating, setLocating] = useState(false);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return CITIES;
    return CITIES.filter(
      (c) =>
        c.name.toLowerCase().includes(q) || c.country.toLowerCase().includes(q)
    );
  }, [query]);

  if (!open) return null;

  const handleUseGps = () => {
    if (!navigator.geolocation) {
      onNotify('Geolocation is not supported in this browser.');
      return;
    }
    setLocating(true);
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const { latitude, longitude } = pos.coords;
        let nearest = CITIES[0];
        let bestDist = Infinity;
        for (const c of CITIES) {
          const d = Math.hypot(c.lat - latitude, c.lng - longitude);
          if (d < bestDist) {
            bestDist = d;
            nearest = c;
          }
        }
        onSelectCity(nearest);
        setLocating(false);
        onNotify(`Location set to ${nearest.name}, ${nearest.country}`);
        onClose();
      },
      () => {
        setLocating(false);
        onNotify('Could not read GPS location. Select a city below.');
      },
      { timeout: 6000 }
    );
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-end sm:items-center justify-center p-0 sm:p-4"
      onClick={onClose}
    >
      <div
        className="w-full sm:max-w-md bg-[#FAF8F4] rounded-t-3xl sm:rounded-3xl border border-[#ECE7DE] shadow-2xl overflow-hidden max-h-[85vh] flex flex-col"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between px-5 py-4 border-b border-[#ECE7DE] bg-white">
          <h3 className="text-lg font-bold text-[#141210]">Set your city</h3>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close city picker"
            className="w-9 h-9 rounded-full bg-[#F3EFE8] flex items-center justify-center text-[#141210] hover:bg-[#E7E0D5]"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-4 space-y-3 bg-white border-b border-[#ECE7DE]">
          <div className="relative">
            <Search className="w-4 h-4 text-[#7A7267] absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search city or country..."
              className="w-full h-11 pl-10 pr-4 rounded-xl bg-[#F5F2EC] border border-[#E7E0D5] text-sm text-[#141210] placeholder:text-[#8A8277] focus:outline-none focus:ring-2 focus:ring-[#2B2118]/20"
            />
          </div>
          <button
            type="button"
            onClick={handleUseGps}
            disabled={locating}
            className="w-full h-11 rounded-xl border border-[#E7E0D5] bg-[#FAF8F4] hover:bg-[#F3EFE8] flex items-center justify-center gap-2 text-sm font-semibold text-[#2B2118] transition-colors disabled:opacity-60"
          >
            <LocateFixed className="w-4 h-4 text-[#0A8A54]" />
            <span>{locating ? 'Detecting nearest city...' : 'Use my current location'}</span>
          </button>
        </div>

        <div className="overflow-y-auto p-3 space-y-1.5 flex-1">
          {filtered.map((c) => {
            const active = c.id === selectedCity.id;
            return (
              <button
                key={c.id}
                type="button"
                onClick={() => {
                  onSelectCity(c);
                  onNotify(`Prayer times updated for ${c.name}`);
                  onClose();
                }}
                className={`w-full flex items-center justify-between px-4 py-3 rounded-xl text-left transition-colors ${
                  active
                    ? 'bg-[#2B2118] text-white'
                    : 'bg-white border border-[#ECE7DE] text-[#141210] hover:bg-[#F5F2EC]'
                }`}
              >
                <div>
                  <p className="font-semibold text-sm">{c.name}</p>
                  <p className={`text-xs ${active ? 'text-white/75' : 'text-[#7A7267]'}`}>
                    {c.country}
                  </p>
                </div>
                {active && <Check className="w-4 h-4 text-[#5CE1A8]" />}
              </button>
            );
          })}
          {filtered.length === 0 && (
            <p className="text-center text-sm text-[#7A7267] py-8">
              No cities match "{query}".
            </p>
          )}
        </div>
      </div>
    </div>
  );
}

export function IslamicToolsHubView({
  city,
  prayerSettings,
  hijriAdjustment,
  onOpenCityPicker,
  onOpenPrayerTimes,
  onOpenQibla,
  onOpenTasbih,
  onOpenCalendar,
  onOpenAllahNames,
  onOpenDuas,
}: {
  city: City;
  prayerSettings: PrayerSettings;
  hijriAdjustment: number;
  onOpenCityPicker: () => void;
  onOpenPrayerTimes: () => void;
  onOpenQibla: () => void;
  onOpenTasbih: () => void;
  onOpenCalendar: () => void;
  onOpenAllahNames: () => void;
  onOpenDuas: () => void;
}) {
  const [now, setNow] = useState(() => new Date());

  useEffect(() => {
    const id = window.setInterval(() => setNow(new Date()), 1000);
    return () => window.clearInterval(id);
  }, []);

  const computed = useMemo(
    () => calculatePrayerDay(city, now, prayerSettings, now),
    [city, now, prayerSettings]
  );

  const hijri = useMemo(
    () => gregorianToHijri(now, hijriAdjustment),
    [now, hijriAdjustment]
  );

  const gregorianStr = now.toLocaleDateString('en-GB', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });

  const pad2 = (n: number) => String(n).padStart(2, '0');

  const tools = [
    { id: 'prayer', label: 'Prayer Times', icon: <PrayerMatArt />, onClick: onOpenPrayerTimes },
    { id: 'qibla', label: 'Qibla', icon: <QiblaCompassArt />, onClick: onOpenQibla },
    { id: 'tasbih', label: 'Tasbih', icon: <TasbihHandArt />, onClick: onOpenTasbih },
    { id: 'calendar', label: 'Islamic Calendar', icon: <IslamicCalendarArt />, onClick: onOpenCalendar },
    { id: 'names', label: 'Allah Names', icon: <AllahNamesArt />, onClick: onOpenAllahNames },
    { id: 'duas', label: 'Dua', icon: <DuaHandsArt />, onClick: onOpenDuas },
  ];

  return (
    <div className="space-y-6 pb-8">
      {/* Hero Banner with Islamic Geometric Lattice & Live Prayer Countdown */}
      <section className="islamic-pattern-bg rounded-3xl border border-[#ECE7DE] overflow-hidden relative px-5 pt-5 pb-5 sm:px-7 sm:pt-7">
        <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-4 relative z-10">
          <div>
            <div className="inline-flex items-center gap-2 mb-1">
              <span className="text-base font-semibold text-[#6F675E]">
                Now {computed.currentPrayerLabel}
              </span>
              <span className="inline-flex items-center justify-center w-5 h-5 rounded-full bg-[#DDF8EB]">
                <span className="w-2.5 h-2.5 rounded-full bg-[#16A34A]" />
              </span>
            </div>

            <div className="flex items-baseline gap-1.5 tabular-nums">
              <span className="text-4xl sm:text-5xl font-extrabold tracking-tight text-[#141210]">
                {computed.countdownHours}h {pad2(computed.countdownMinutes)}m
              </span>
              <span className="text-base sm:text-lg font-semibold text-[#6F675E]">
                {pad2(computed.countdownSeconds)}s
              </span>
            </div>

            <p className="mt-1.5 text-sm font-medium text-[#141210]">
              {gregorianStr}{' '}
              <span className="text-[#7A7267] font-normal ml-1.5">
                {hijri.day} {hijri.monthName} {hijri.year}
              </span>
            </p>
          </div>

          <button
            type="button"
            onClick={onOpenCityPicker}
            data-testid="city-picker-btn"
            className="self-start inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full bg-[#EDE8DF]/90 hover:bg-[#E4DDD1] text-xs sm:text-sm font-semibold text-[#2B2118] transition-colors border border-[#DFD8CC] max-w-full"
          >
            <MapPin className="w-3.5 h-3.5 shrink-0 text-[#2B2118]" />
            <span className="truncate max-w-[200px]">
              {city.name}, {city.country}
            </span>
          </button>
        </div>

        {/* Subtle Mosque Silhouette */}
        <div className="pointer-events-none absolute right-4 bottom-24 sm:bottom-20 text-[#D8CFC0] opacity-55">
          <MosqueSilhouetteArt className="w-48 h-16 sm:w-64 sm:h-20" />
        </div>

        {/* 5-Prayer Horizontal Strip */}
        <div
          onClick={onOpenPrayerTimes}
          role="button"
          tabIndex={0}
          onKeyDown={(e) => {
            if (e.key === 'Enter' || e.key === ' ') onOpenPrayerTimes();
          }}
          className="mt-6 relative z-10 bg-[#EFEAE2]/90 backdrop-blur-xs rounded-2xl p-1.5 grid grid-cols-5 gap-1 cursor-pointer"
        >
          {computed.schedule.map((item) => (
            <div
              key={item.key}
              className={`flex flex-col items-center justify-center py-3 px-0.5 sm:px-1 rounded-2xl transition-all ${
                item.isCurrent
                  ? 'bg-white shadow-md ring-1 ring-[#ECE7DE]'
                  : 'text-[#5E564C]'
              }`}
            >
              <span
                className={`text-[11px] sm:text-xs font-semibold ${
                  item.isCurrent ? 'text-[#141210]' : 'text-[#5E564C]'
                }`}
              >
                {item.label}
              </span>
              <div
                className={`my-2 ${
                  item.isCurrent ? 'text-[#2B2118]' : 'text-[#6F675E]'
                }`}
              >
                <PrayerIcon prayer={item.key} className="w-5 h-5" />
              </div>
              <span
                className={`text-[10.5px] sm:text-xs tabular-nums font-semibold whitespace-nowrap ${
                  item.isCurrent ? 'text-[#141210]' : 'text-[#5E564C]'
                }`}
              >
                {item.formattedStart}
              </span>
            </div>
          ))}
        </div>
      </section>

      {/* 6 Islamic Utility Tiles */}
      <section>
        <div className="grid grid-cols-3 sm:grid-cols-4 lg:grid-cols-6 gap-3.5 sm:gap-4">
          {tools.map((tool) => (
            <button
              key={tool.id}
              type="button"
              onClick={tool.onClick}
              data-testid={`tool-tile-${tool.id}`}
              className="group flex flex-col items-center text-center focus:outline-none"
            >
              <div className="w-full aspect-square max-w-[110px] rounded-2xl bg-white border border-[#ECE7DE] shadow-xs group-hover:shadow-md group-hover:-translate-y-0.5 transition-all flex items-center justify-center">
                {tool.icon}
              </div>
              <span className="mt-2 text-xs sm:text-sm font-semibold text-[#141210] leading-tight">
                {tool.label}
              </span>
            </button>
          ))}
        </div>
      </section>
    </div>
  );
}

export function PrayerTimesView({
  city,
  prayerSettings,
  hijriAdjustment,
  onOpenCityPicker,
  onOpenSettings,
  onToggleNotifications,
  onTogglePrayerAlert,
  onBack,
}: {
  city: City;
  prayerSettings: PrayerSettings;
  hijriAdjustment: number;
  onOpenCityPicker: () => void;
  onOpenSettings: () => void;
  onToggleNotifications: () => void;
  onTogglePrayerAlert: (prayer: 'fajr' | 'dhuhr' | 'asr' | 'maghrib' | 'isha') => void;
  onBack: () => void;
}) {
  const [dayOffset, setDayOffset] = useState(0);
  const [now, setNow] = useState(() => new Date());

  useEffect(() => {
    const id = window.setInterval(() => setNow(new Date()), 1000);
    return () => window.clearInterval(id);
  }, []);

  const targetDate = useMemo(
    () => new Date(now.getFullYear(), now.getMonth(), now.getDate() + dayOffset),
    [now, dayOffset]
  );

  const computed = useMemo(
    () => calculatePrayerDay(city, targetDate, prayerSettings, now),
    [city, targetDate, prayerSettings, now]
  );

  const hijri = useMemo(
    () => gregorianToHijri(targetDate, hijriAdjustment),
    [targetDate, hijriAdjustment]
  );

  const dayLabel =
    dayOffset === 0
      ? 'Today'
      : dayOffset === 1
      ? 'Tomorrow'
      : dayOffset === -1
      ? 'Yesterday'
      : targetDate.toLocaleDateString('en-US', { weekday: 'short' });

  const dateLine = targetDate.toLocaleDateString('en-GB', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });

  const pad2 = (n: number) => String(n).padStart(2, '0');

  return (
    <div className="space-y-5 pb-10 max-w-3xl mx-auto">
      {/* Header */}
      <div className="flex items-center justify-between">
        <button
          type="button"
          onClick={onBack}
          className="w-10 h-10 rounded-full bg-white border border-[#ECE7DE] flex items-center justify-center text-[#141210] hover:bg-[#F3EFE8]"
          aria-label="Back to Islamic Tools"
        >
          <ArrowLeft className="w-5 h-5" />
        </button>
        <h1 className="text-lg font-bold text-[#141210]">Prayer Times</h1>
        <button
          type="button"
          onClick={onOpenSettings}
          data-testid="prayer-settings-btn"
          className="w-10 h-10 rounded-full bg-white border border-[#ECE7DE] flex items-center justify-center text-[#141210] hover:bg-[#F3EFE8]"
          aria-label="Prayer settings"
        >
          <Settings className="w-5 h-5" />
        </button>
      </div>

      {/* Hero Countdown Card */}
      <div className="islamic-pattern-bg rounded-3xl border border-[#ECE7DE] p-5 sm:p-6 relative overflow-hidden">
        <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
          <div className="inline-flex items-center gap-2">
            <span className="text-sm font-semibold text-[#6F675E]">
              Now {computed.currentPrayerLabel}
            </span>
            <span className="w-2.5 h-2.5 rounded-full bg-[#16A34A]" />
          </div>
          <button
            type="button"
            onClick={onOpenCityPicker}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white/90 border border-[#E5DFD3] text-xs font-semibold text-[#2B2118] hover:bg-white"
          >
            <MapPin className="w-3.5 h-3.5" />
            <span>{city.name}, {city.country}</span>
          </button>
        </div>

        <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-[#7A7267]">
              Next: {computed.nextPrayerLabel} in
            </p>
            <p className="text-4xl font-extrabold tabular-nums tracking-tight text-[#141210] mt-0.5">
              {computed.countdownHours}h {pad2(computed.countdownMinutes)}m{' '}
              <span className="text-lg font-semibold text-[#6F675E]">
                {pad2(computed.countdownSeconds)}s
              </span>
            </p>
          </div>
          <div className="flex items-center gap-4 text-xs font-semibold text-[#5E564C]">
            <div className="flex items-center gap-1.5 bg-white/80 px-3 py-2 rounded-xl border border-[#ECE7DE]">
              <Sunrise className="w-4 h-4 text-[#D97706]" />
              <span>Sunrise {computed.formattedSunrise}</span>
            </div>
            <div className="flex items-center gap-1.5 bg-white/80 px-3 py-2 rounded-xl border border-[#ECE7DE]">
              <Sunset className="w-4 h-4 text-[#C2410C]" />
              <span>Sunset {computed.formattedSunset}</span>
            </div>
          </div>
        </div>

        {/* Date Stepper */}
        <div className="mt-5 pt-4 border-t border-[#E5DFD3] flex items-center justify-between">
          <button
            type="button"
            onClick={() => setDayOffset((d) => d - 1)}
            aria-label="Previous day"
            className="w-9 h-9 rounded-full bg-white border border-[#ECE7DE] flex items-center justify-center text-[#141210] hover:bg-[#F3EFE8]"
          >
            <ChevronLeft className="w-4 h-4" />
          </button>
          <div className="text-center">
            <p className="text-sm font-bold text-[#141210]">
              {dayLabel}, {dateLine}
            </p>
            <p className="text-xs text-[#7A7267]">
              {hijri.day} {hijri.monthName} {hijri.year} AH
            </p>
          </div>
          <button
            type="button"
            onClick={() => setDayOffset((d) => d + 1)}
            aria-label="Next day"
            className="w-9 h-9 rounded-full bg-white border border-[#ECE7DE] flex items-center justify-center text-[#141210] hover:bg-[#F3EFE8]"
          >
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Prayer Notifications Prompt */}
      {!prayerSettings.notificationsEnabled && (
        <div className="rounded-2xl bg-[#FFF7E6] border border-[#F3DFAF] px-4 py-3.5 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-9 h-9 rounded-xl bg-[#FCE9BE] flex items-center justify-center text-[#9A5B06] shrink-0">
              <BellOff className="w-4 h-4" />
            </div>
            <div className="min-w-0">
              <p className="text-sm font-bold text-[#141210]">Prayer notifications are off</p>
              <p className="text-xs text-[#6F675E] truncate">
                Get timely reminders before each obligatory prayer.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onToggleNotifications}
            className="px-3.5 py-2 rounded-xl bg-[#2B2118] text-white text-xs font-semibold hover:bg-[#3F3124] shrink-0"
          >
            Enable
          </button>
        </div>
      )}

      {/* 5 Prayer Schedule Rows */}
      <div className="space-y-2.5">
        {computed.schedule.map((item) => {
          const isCurrent = dayOffset === 0 && item.isCurrent;
          const alertOn =
            prayerSettings.notificationsEnabled && prayerSettings.prayerAlerts[item.key];
          return (
            <div
              key={item.key}
              className={`rounded-2xl px-4 py-4 flex items-center justify-between gap-3 transition-all ${
                isCurrent
                  ? 'bg-[#3D2B1E] text-white shadow-md'
                  : 'bg-white border border-[#ECE7DE] text-[#141210]'
              }`}
            >
              <div className="flex items-center gap-3.5 min-w-0">
                <div
                  className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${
                    isCurrent
                      ? 'bg-white/15 text-[#FDE68A]'
                      : 'bg-[#F5F2EC] text-[#5E4A39]'
                  }`}
                >
                  <PrayerIcon prayer={item.key} className="w-5 h-5" />
                </div>
                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    <p className="font-bold text-base">{item.label}</p>
                    {isCurrent && (
                      <span className="text-[11px] font-semibold px-2 py-0.5 rounded-md bg-white/15 text-[#FDE68A]">
                        Current
                      </span>
                    )}
                  </div>
                  <p
                    className={`text-xs font-mono-tabular mt-0.5 ${
                      isCurrent ? 'text-white/75' : 'text-[#7A7267]'
                    }`}
                  >
                    {item.formattedRange}
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-3 shrink-0">
                <span className="font-mono-tabular font-bold text-sm sm:text-base">
                  {item.formattedStart}
                </span>
                <button
                  type="button"
                  onClick={() => onTogglePrayerAlert(item.key)}
                  aria-label={`Toggle ${item.label} alert`}
                  className={`w-9 h-9 rounded-full flex items-center justify-center transition-colors ${
                    isCurrent
                      ? alertOn
                        ? 'bg-white/20 text-white'
                        : 'bg-white/10 text-white/50'
                      : alertOn
                      ? 'bg-[#E6FAF0] text-[#0A8A54]'
                      : 'bg-[#F5F2EC] text-[#9A9288]'
                  }`}
                >
                  {alertOn ? <Bell className="w-4 h-4" /> : <BellOff className="w-4 h-4" />}
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

export function PrayerSettingsView({
  settings,
  onUpdateSettings,
  onBack,
  onNotify,
}: {
  settings: PrayerSettings;
  onUpdateSettings: (next: PrayerSettings) => void;
  onBack: () => void;
  onNotify: (msg: string) => void;
}) {
  const [modal, setModal] = useState<'none' | 'method' | 'asr' | 'adjust'>('none');
  const [methodQuery, setMethodQuery] = useState('');
  const [draftAdj, setDraftAdj] = useState<PrayerAdjustments>(settings.adjustments);

  const activeMethod =
    CALCULATION_METHODS.find((m) => m.id === settings.calculationMethod) ??
    CALCULATION_METHODS[0];

  const filteredMethods = useMemo(() => {
    const q = methodQuery.trim().toLowerCase();
    if (!q) return CALCULATION_METHODS;
    return CALCULATION_METHODS.filter(
      (m) =>
        m.name.toLowerCase().includes(q) || m.subtitle.toLowerCase().includes(q)
    );
  }, [methodQuery]);

  const adjustRows: { key: keyof PrayerAdjustments; label: string }[] = [
    { key: 'fajr', label: 'Fajr' },
    { key: 'sunrise', label: 'Sunrise' },
    { key: 'dhuhr', label: 'Dhuhr' },
    { key: 'asr', label: 'Asr' },
    { key: 'maghrib', label: 'Maghrib' },
    { key: 'isha', label: 'Isha' },
  ];

  const hasCustomAdjustments = Object.values(settings.adjustments).some((v) => v !== 0);

  return (
    <div className="space-y-5 pb-10 max-w-2xl mx-auto">
      <div className="flex items-center justify-between">
        <button
          type="button"
          onClick={onBack}
          className="w-10 h-10 rounded-full bg-white border border-[#ECE7DE] flex items-center justify-center text-[#141210] hover:bg-[#F3EFE8]"
          aria-label="Back to Prayer Times"
        >
          <ArrowLeft className="w-5 h-5" />
        </button>
        <h1 className="text-lg font-bold text-[#141210]">Prayer Settings</h1>
        <div className="w-10" />
      </div>

      <div className="bg-white rounded-3xl border border-[#ECE7DE] divide-y divide-[#ECE7DE] overflow-hidden">
        {/* Notifications Toggle */}
        <div className="px-5 py-4 flex items-center justify-between gap-4">
          <div>
            <p className="font-semibold text-sm text-[#141210]">Prayer Notifications</p>
            <p className="text-xs text-[#7A7267] mt-0.5">
              Enable adhan and pre-prayer alerts on this device
            </p>
          </div>
          <button
            type="button"
            role="switch"
            aria-checked={settings.notificationsEnabled}
            onClick={() =>
              onUpdateSettings({
                ...settings,
                notificationsEnabled: !settings.notificationsEnabled,
              })
            }
            className={`w-12 h-7 rounded-full transition-colors p-1 ${
              settings.notificationsEnabled ? 'bg-[#0A8A54]' : 'bg-[#D6CFC5]'
            }`}
          >
            <span
              className={`block w-5 h-5 rounded-full bg-white shadow-xs transition-transform ${
                settings.notificationsEnabled ? 'translate-x-5' : 'translate-x-0'
              }`}
            />
          </button>
        </div>

        {/* Calculation Method */}
        <button
          type="button"
          onClick={() => setModal('method')}
          className="w-full px-5 py-4 flex items-center justify-between gap-4 text-left hover:bg-[#FAF8F4]"
        >
          <div>
            <p className="font-semibold text-sm text-[#141210]">Calculation method</p>
            <p className="text-xs text-[#7A7267] mt-0.5">{activeMethod.name}</p>
          </div>
          <ChevronRight className="w-4 h-4 text-[#8A8277]" />
        </button>

        {/* Asr Time */}
        <button
          type="button"
          onClick={() => setModal('asr')}
          className="w-full px-5 py-4 flex items-center justify-between gap-4 text-left hover:bg-[#FAF8F4]"
        >
          <div>
            <p className="font-semibold text-sm text-[#141210]">Asr time</p>
            <p className="text-xs text-[#7A7267] mt-0.5">
              {settings.asrMethod === 'Hanafi'
                ? 'Hanafi (Shadow length 2x)'
                : "Standard (Shafi'i, Maliki, Hanbali)"}
            </p>
          </div>
          <ChevronRight className="w-4 h-4 text-[#8A8277]" />
        </button>

        {/* Adjust Prayer Times */}
        <button
          type="button"
          onClick={() => {
            setDraftAdj({ ...settings.adjustments });
            setModal('adjust');
          }}
          className="w-full px-5 py-4 flex items-center justify-between gap-4 text-left hover:bg-[#FAF8F4]"
        >
          <div className="flex items-center gap-3">
            <SlidersHorizontal className="w-4 h-4 text-[#5E4A39]" />
            <div>
              <p className="font-semibold text-sm text-[#141210]">Adjust Prayer Times</p>
              <p className="text-xs text-[#7A7267] mt-0.5">
                {hasCustomAdjustments ? 'Custom minute offsets active' : 'No manual offsets'}
              </p>
            </div>
          </div>
          <ChevronRight className="w-4 h-4 text-[#8A8277]" />
        </button>
      </div>

      {/* Calculation Method Modal */}
      {modal === 'method' && (
        <div
          className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-end sm:items-center justify-center p-0 sm:p-4"
          onClick={() => setModal('none')}
        >
          <div
            className="w-full sm:max-w-md bg-[#FAF8F4] rounded-t-3xl sm:rounded-3xl border border-[#ECE7DE] shadow-2xl max-h-[82vh] flex flex-col overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="px-5 py-4 bg-white border-b border-[#ECE7DE] flex items-center justify-between">
              <h3 className="text-base font-bold text-[#141210]">Calculation method</h3>
              <button
                type="button"
                onClick={() => setModal('none')}
                className="w-8 h-8 rounded-full bg-[#F3EFE8] flex items-center justify-center"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="p-4 bg-white border-b border-[#ECE7DE]">
              <div className="relative">
                <Search className="w-4 h-4 text-[#7A7267] absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={methodQuery}
                  onChange={(e) => setMethodQuery(e.target.value)}
                  placeholder="Search calculation method..."
                  className="w-full h-10 pl-9 pr-3 rounded-xl bg-[#F5F2EC] border border-[#E7E0D5] text-sm"
                />
              </div>
            </div>
            <div className="p-3 overflow-y-auto space-y-2">
              {filteredMethods.map((m) => {
                const selected = settings.calculationMethod === m.id;
                return (
                  <button
                    key={m.id}
                    type="button"
                    onClick={() => {
                      onUpdateSettings({
                        ...settings,
                        calculationMethod: m.id as CalculationMethodId,
                      });
                      onNotify(`Calculation method set to ${m.name}`);
                      setModal('none');
                    }}
                    className={`w-full text-left p-3.5 rounded-2xl border transition-colors flex items-start justify-between gap-3 ${
                      selected
                        ? 'bg-[#2B2118] text-white border-[#2B2118]'
                        : 'bg-white border-[#ECE7DE] hover:bg-[#F5F2EC]'
                    }`}
                  >
                    <div>
                      <p className="font-semibold text-sm">{m.name}</p>
                      <p className={`text-xs mt-0.5 ${selected ? 'text-white/75' : 'text-[#7A7267]'}`}>
                        {m.subtitle} · {m.angles}
                      </p>
                    </div>
                    {selected && <Check className="w-4 h-4 text-[#5CE1A8] shrink-0 mt-0.5" />}
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* Asr Method Modal */}
      {modal === 'asr' && (
        <div
          className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-end sm:items-center justify-center p-0 sm:p-4"
          onClick={() => setModal('none')}
        >
          <div
            className="w-full sm:max-w-md bg-white rounded-t-3xl sm:rounded-3xl border border-[#ECE7DE] shadow-2xl p-5 space-y-3"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between mb-1">
              <h3 className="text-base font-bold text-[#141210]">Asr Juristic Method</h3>
              <button
                type="button"
                onClick={() => setModal('none')}
                className="w-8 h-8 rounded-full bg-[#F3EFE8] flex items-center justify-center"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            {(
              [
                {
                  id: 'Standard' as AsrMethodId,
                  title: "Standard (Shafi'i, Maliki, Hanbali)",
                  desc: 'Asr begins when the shadow equals the length of the object.',
                },
                {
                  id: 'Hanafi' as AsrMethodId,
                  title: 'Hanafi',
                  desc: 'Asr begins when the shadow equals twice the length of the object.',
                },
              ] as const
            ).map((opt) => {
              const selected = settings.asrMethod === opt.id;
              return (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => {
                    onUpdateSettings({ ...settings, asrMethod: opt.id });
                    onNotify(`Asr method updated to ${opt.id}`);
                    setModal('none');
                  }}
                  className={`w-full text-left p-4 rounded-2xl border flex items-start justify-between gap-3 ${
                    selected
                      ? 'bg-[#2B2118] text-white border-[#2B2118]'
                      : 'bg-[#FAF8F4] border-[#ECE7DE] hover:bg-[#F3EFE8]'
                  }`}
                >
                  <div>
                    <p className="font-semibold text-sm">{opt.title}</p>
                    <p className={`text-xs mt-1 ${selected ? 'text-white/75' : 'text-[#7A7267]'}`}>
                      {opt.desc}
                    </p>
                  </div>
                  {selected && <Check className="w-4 h-4 text-[#5CE1A8] shrink-0 mt-0.5" />}
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* Manual Minute Adjustments Modal */}
      {modal === 'adjust' && (
        <div
          className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-end sm:items-center justify-center p-0 sm:p-4"
          onClick={() => setModal('none')}
        >
          <div
            className="w-full sm:max-w-md bg-white rounded-t-3xl sm:rounded-3xl border border-[#ECE7DE] shadow-2xl p-5 space-y-4"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between">
              <h3 className="text-base font-bold text-[#141210]">Adjust Prayer Times</h3>
              <button
                type="button"
                onClick={() => setModal('none')}
                className="w-8 h-8 rounded-full bg-[#F3EFE8] flex items-center justify-center"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="divide-y divide-[#ECE7DE]">
              {adjustRows.map((row) => (
                <div key={row.key} className="py-3 flex items-center justify-between">
                  <span className="font-semibold text-sm text-[#141210]">{row.label}</span>
                  <div className="flex items-center gap-3">
                    <button
                      type="button"
                      onClick={() =>
                        setDraftAdj((prev) => ({
                          ...prev,
                          [row.key]: Math.max(-30, prev[row.key] - 1),
                        }))
                      }
                      className="w-8 h-8 rounded-full bg-[#F3EFE8] flex items-center justify-center text-[#141210] hover:bg-[#E7E0D5]"
                    >
                      <Minus className="w-4 h-4" />
                    </button>
                    <span className="w-16 text-center font-mono-tabular text-sm font-bold text-[#141210]">
                      {draftAdj[row.key] > 0 ? `+${draftAdj[row.key]}` : draftAdj[row.key]} min
                    </span>
                    <button
                      type="button"
                      onClick={() =>
                        setDraftAdj((prev) => ({
                          ...prev,
                          [row.key]: Math.min(30, prev[row.key] + 1),
                        }))
                      }
                      className="w-8 h-8 rounded-full bg-[#F3EFE8] flex items-center justify-center text-[#141210] hover:bg-[#E7E0D5]"
                    >
                      <Plus className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
            <div className="flex items-center gap-3 pt-2">
              <button
                type="button"
                onClick={() =>
                  setDraftAdj({ fajr: 0, sunrise: 0, dhuhr: 0, asr: 0, maghrib: 0, isha: 0 })
                }
                className="flex-1 h-11 rounded-xl border border-[#ECE7DE] font-semibold text-sm text-[#5E564C] hover:bg-[#FAF8F4]"
              >
                Reset
              </button>
              <button
                type="button"
                onClick={() => {
                  onUpdateSettings({ ...settings, adjustments: draftAdj });
                  onNotify('Prayer time adjustments saved');
                  setModal('none');
                }}
                className="flex-1 h-11 rounded-xl bg-[#2B2118] text-white font-semibold text-sm hover:bg-[#3E3024]"
              >
                Apply Changes
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export function QiblaView({
  city,
  onOpenCityPicker,
  onBack,
  onNotify,
}: {
  city: City;
  onOpenCityPicker: () => void;
  onBack: () => void;
  onNotify: (msg: string) => void;
}) {
  const [deviceHeading, setDeviceHeading] = useState<number>(0);
  const [liveCompass, setLiveCompass] = useState(false);

  const info = useMemo(() => calculateQiblaInfo(city.lat, city.lng), [city.lat, city.lng]);

  useEffect(() => {
    if (!liveCompass) return;
    const handler = (ev: DeviceOrientationEvent) => {
      const webkitHeading = (ev as DeviceOrientationEvent & { webkitCompassHeading?: number })
        .webkitCompassHeading;
      if (typeof webkitHeading === 'number' && !Number.isNaN(webkitHeading)) {
        setDeviceHeading(webkitHeading);
      } else if (typeof ev.alpha === 'number') {
        setDeviceHeading((360 - ev.alpha) % 360);
      }
    };
    window.addEventListener('deviceorientation', handler, true);
    return () => window.removeEventListener('deviceorientation', handler, true);
  }, [liveCompass]);

  const relativeAngle = (info.bearing - deviceHeading + 360) % 360;

  const toggleLiveCompass = async () => {
    if (liveCompass) {
      setLiveCompass(false);
      setDeviceHeading(0);
      return;
    }
    const devOrient = DeviceOrientationEvent as unknown as {
      requestPermission?: () => Promise<string>;
    };
    if (typeof devOrient?.requestPermission === 'function') {
      try {
        const res = await devOrient.requestPermission();
        if (res === 'granted') {
          setLiveCompass(true);
          onNotify('Live compass sensor activated');
        } else {
          onNotify('Compass permission denied — showing True North Qibla bearing.');
        }
      } catch {
        onNotify('Compass sensor unavailable on this device.');
      }
    } else {
      setLiveCompass(true);
      onNotify('Live orientation tracking enabled (or using True North on desktop).');
    }
  };

  return (
    <div className="space-y-6 pb-10 max-w-2xl mx-auto">
      <div className="flex items-center justify-between">
        <button
          type="button"
          onClick={onBack}
          className="w-10 h-10 rounded-full bg-white border border-[#ECE7DE] flex items-center justify-center text-[#141210] hover:bg-[#F3EFE8]"
          aria-label="Back to Islamic Tools"
        >
          <ArrowLeft className="w-5 h-5" />
        </button>
        <h1 className="text-lg font-bold text-[#141210]">Qibla Compass</h1>
        <button
          type="button"
          onClick={onOpenCityPicker}
          className="px-3 py-1.5 rounded-full bg-white border border-[#ECE7DE] text-xs font-semibold text-[#2B2118] flex items-center gap-1"
        >
          <MapPin className="w-3.5 h-3.5" />
          <span>{city.name}</span>
        </button>
      </div>

      <div className="islamic-pattern-bg rounded-3xl border border-[#ECE7DE] p-6 sm:p-8 flex flex-col items-center text-center">
        <p className="text-xs font-semibold uppercase tracking-widest text-[#7A7267]">
          Qibla Direction from {city.name}
        </p>
        <p className="text-3xl font-extrabold font-mono-tabular text-[#141210] mt-1">
          {info.bearing}° {info.cardinal}
        </p>
        <p className="text-sm text-[#6F675E] mt-1">
          {info.distanceKm.toLocaleString()} km to the Sacred Kaaba, Makkah
        </p>

        {/* Compass Dial */}
        <div className="relative w-64 h-64 sm:w-72 sm:h-72 my-8 flex items-center justify-center">
          <div
            className="w-full h-full rounded-full bg-white border-4 border-[#E6DFD3] shadow-lg relative transition-transform duration-300"
            style={{ transform: `rotate(${-deviceHeading}deg)` }}
          >
            {/* Cardinal Labels */}
            <span className="absolute top-3 left-1/2 -translate-x-1/2 text-xs font-extrabold text-[#D92D20]">
              N
            </span>
            <span className="absolute bottom-3 left-1/2 -translate-x-1/2 text-xs font-bold text-[#7A7267]">
              S
            </span>
            <span className="absolute right-3.5 top-1/2 -translate-y-1/2 text-xs font-bold text-[#7A7267]">
              E
            </span>
            <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-xs font-bold text-[#7A7267]">
              W
            </span>

            {/* Tick Ring */}
            <div className="absolute inset-6 rounded-full border border-dashed border-[#DFD8CC]" />

            {/* Qibla Pointer Needle */}
            <div
              className="absolute inset-0 flex flex-col items-center justify-start pt-5"
              style={{ transform: `rotate(${info.bearing}deg)` }}
            >
              <div className="w-8 h-8 rounded-lg bg-[#141210] border-2 border-[#EAB308] flex items-center justify-center shadow-md">
                <div className="w-full h-1 bg-[#EAB308]" />
              </div>
              <div className="w-1 h-20 bg-gradient-to-b from-[#0A8A54] to-transparent rounded-full mt-1" />
            </div>
          </div>

          {/* Center Pivot */}
          <div className="absolute w-12 h-12 rounded-full bg-[#2B2118] text-white flex items-center justify-center shadow-md border-2 border-white">
            <Compass className="w-5 h-5 text-[#FDE68A]" />
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-center gap-3">
          <button
            type="button"
            onClick={toggleLiveCompass}
            className={`px-5 h-11 rounded-xl font-semibold text-sm transition-colors ${
              liveCompass
                ? 'bg-[#0A8A54] text-white'
                : 'bg-[#2B2118] text-white hover:bg-[#3F3124]'
            }`}
          >
            {liveCompass ? 'Live Compass Active' : 'Enable Live Sensor'}
          </button>
          <span className="text-xs text-[#6F675E] font-mono-tabular">
            Relative angle: {Math.round(relativeAngle)}°
          </span>
        </div>
      </div>
    </div>
  );
}
