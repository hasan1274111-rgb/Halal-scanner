import React, { useMemo, useState } from 'react';
import {
  ArrowLeft,
  Bed,
  Bookmark,
  BookOpen,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Droplets,
  HeartPulse,
  Home,
  Info,
  Moon,
  MoreHorizontal,
  Plane,
  RotateCcw,
  Search,
  Share2,
  Shirt,
  Sparkles,
  Sun,
  Sunrise,
  Undo2,
  Utensils,
  Volume2,
  X,
} from 'lucide-react';
import type { DuaCategoryId, DuaItem } from '../types';
import {
  ALLAH_NAMES,
  DUA_CATEGORIES,
  DUAS_DATA,
  TASBIH_PRESETS,
} from '../data/islamicData';
import { buildDualCalendarMonth } from '../utils/islamicUtils';
import {
  BrassLanternArt,
  MosqueSilhouetteArt,
  SavedBookmarkArt,
} from './Icons';

function speakArabicOrText(text: string, fallbackEnglish: string, onNotify: (m: string) => void) {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
    onNotify(`Pronunciation: ${fallbackEnglish}`);
    return;
  }
  try {
    window.speechSynthesis.cancel();
    const utter = new SpeechSynthesisUtterance(text);
    const voices = window.speechSynthesis.getVoices();
    const arabicVoice = voices.find((v) => v.lang.toLowerCase().startsWith('ar'));
    if (arabicVoice) {
      utter.voice = arabicVoice;
      utter.lang = arabicVoice.lang;
    } else {
      utter.text = fallbackEnglish;
      utter.lang = 'en-US';
    }
    utter.rate = 0.88;
    window.speechSynthesis.speak(utter);
  } catch {
    onNotify(`Pronunciation: ${fallbackEnglish}`);
  }
}

export function TasbihView({
  count,
  target,
  presetId,
  onIncrement,
  onUndo,
  onReset,
  onChangeTarget,
  onChangePreset,
  onBack,
}: {
  count: number;
  target: number;
  presetId: string;
  onIncrement: () => void;
  onUndo: () => void;
  onReset: () => void;
  onChangeTarget: (t: number) => void;
  onChangePreset: (id: string) => void;
  onBack: () => void;
}) {
  const [presetModal, setPresetModal] = useState(false);
  const [targetModal, setTargetModal] = useState(false);
  const [customTarget, setCustomTarget] = useState(String(target));

  const preset =
    TASBIH_PRESETS.find((p) => p.id === presetId) ?? TASBIH_PRESETS[0];

  const progress = Math.min(1, target > 0 ? count / target : 0);
  const radius = 92;
  const circumference = 2 * Math.PI * radius;
  const dashOffset = circumference * (1 - progress);

  return (
    <div className="space-y-5 pb-10 max-w-2xl mx-auto">
      <div className="flex items-center justify-between">
        <button
          type="button"
          onClick={onBack}
          className="w-10 h-10 rounded-full bg-white border border-[#ECE7DE] flex items-center justify-center text-[#141210] hover:bg-[#F3EFE8]"
          aria-label="Back to Islamic Tools"
        >
          <ArrowLeft className="w-5 h-5" />
        </button>
        <h1 className="text-lg font-bold text-[#141210]">Tasbih</h1>
        <button
          type="button"
          onClick={() => {
            setCustomTarget(String(target));
            setTargetModal(true);
          }}
          className="px-3.5 py-1.5 rounded-full bg-white border border-[#ECE7DE] text-xs font-semibold text-[#2B2118] hover:bg-[#F3EFE8]"
        >
          Target: {target}
        </button>
      </div>

      {/* Arched Geometric Header Card */}
      <div className="islamic-pattern-bg rounded-3xl border border-[#ECE7DE] p-5 sm:p-7 text-center relative overflow-hidden">
        <button
          type="button"
          onClick={() => setPresetModal(true)}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-white border border-[#E5DFD3] text-xs sm:text-sm font-bold text-[#2B2118] hover:bg-[#FAF8F4] shadow-2xs"
        >
          <span>{preset.title}</span>
          <ChevronDown className="w-4 h-4 text-[#7A7267]" />
        </button>

        <p
          className="font-arabic text-2xl sm:text-3xl leading-relaxed text-[#141210] mt-5 px-2"
          dir="rtl"
        >
          {preset.arabic}
        </p>
        <p className="text-xs sm:text-sm text-[#6F675E] mt-2 max-w-lg mx-auto">
          {preset.transliteration}
        </p>

        {/* Numeric Counter */}
        <div className="mt-6 flex items-baseline justify-center gap-1.5 font-mono-tabular">
          <span
            data-testid="tasbih-count"
            className="text-5xl font-extrabold text-[#141210]"
          >
            {String(count).padStart(2, '0')}
          </span>
          <span className="text-xl font-semibold text-[#8A8277]">/{target}</span>
        </div>

        {/* Action Row */}
        <div className="mt-4 flex items-center justify-center gap-3">
          <button
            type="button"
            onClick={onUndo}
            disabled={count === 0}
            className="px-3.5 py-2 rounded-xl bg-white border border-[#ECE7DE] text-xs font-semibold text-[#2B2118] inline-flex items-center gap-1.5 hover:bg-[#F5F2EC] disabled:opacity-40"
          >
            <Undo2 className="w-3.5 h-3.5" />
            <span>Undo</span>
          </button>
          <button
            type="button"
            onClick={onReset}
            disabled={count === 0}
            className="px-3.5 py-2 rounded-xl bg-white border border-[#ECE7DE] text-xs font-semibold text-[#2B2118] inline-flex items-center gap-1.5 hover:bg-[#F5F2EC] disabled:opacity-40"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Reset</span>
          </button>
        </div>
      </div>

      {/* Large Circular Tap Button with SVG Progress Ring */}
      <div className="flex flex-col items-center justify-center py-4">
        <button
          type="button"
          onClick={onIncrement}
          data-testid="tasbih-tap-btn"
          className="relative w-52 h-52 rounded-full flex items-center justify-center focus:outline-none active:scale-95 transition-transform select-none"
        >
          <svg
            className="w-full h-full -rotate-90 absolute inset-0"
            viewBox="0 0 208 208"
            aria-hidden="true"
          >
            <circle
              cx="104"
              cy="104"
              r={radius}
              fill="none"
              stroke="#EAE3D7"
              strokeWidth="10"
            />
            <circle
              cx="104"
              cy="104"
              r={radius}
              fill="none"
              stroke="#0A8A54"
              strokeWidth="10"
              strokeLinecap="round"
              strokeDasharray={circumference}
              strokeDashoffset={dashOffset}
              className="transition-all duration-200"
            />
          </svg>
          <div className="w-40 h-40 rounded-full bg-gradient-to-b from-[#3E2C1E] to-[#1E1610] text-white shadow-xl flex flex-col items-center justify-center gap-1">
            <span className="text-base font-bold">Tap to count</span>
            <span className="text-xs text-white/65">
              {count >= target ? 'Goal reached!' : `${target - count} left`}
            </span>
          </div>
        </button>
      </div>

      {/* Preset Picker Modal */}
      {presetModal && (
        <div
          className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-end sm:items-center justify-center p-0 sm:p-4"
          onClick={() => setPresetModal(false)}
        >
          <div
            className="w-full sm:max-w-md bg-white rounded-t-3xl sm:rounded-3xl border border-[#ECE7DE] shadow-2xl p-5 space-y-2.5 max-h-[80vh] overflow-y-auto"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between mb-1">
              <h3 className="text-base font-bold text-[#141210]">Select Dhikr</h3>
              <button
                type="button"
                onClick={() => setPresetModal(false)}
                className="w-8 h-8 rounded-full bg-[#F3EFE8] flex items-center justify-center"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            {TASBIH_PRESETS.map((p) => {
              const active = p.id === preset.id;
              return (
                <button
                  key={p.id}
                  type="button"
                  onClick={() => {
                    onChangePreset(p.id);
                    onChangeTarget(p.defaultTarget);
                    setPresetModal(false);
                  }}
                  className={`w-full text-left p-3.5 rounded-2xl border transition-colors ${
                    active
                      ? 'bg-[#2B2118] text-white border-[#2B2118]'
                      : 'bg-[#FAF8F4] border-[#ECE7DE] hover:bg-[#F3EFE8]'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-sm">{p.title}</span>
                    <span className={`text-xs ${active ? 'text-white/75' : 'text-[#7A7267]'}`}>
                      {p.defaultTarget}x
                    </span>
                  </div>
                  <p className="font-arabic text-base mt-1" dir="rtl">
                    {p.arabic}
                  </p>
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* Target Editor Modal */}
      {targetModal && (
        <div
          className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-end sm:items-center justify-center p-0 sm:p-4"
          onClick={() => setTargetModal(false)}
        >
          <div
            className="w-full sm:max-w-sm bg-white rounded-t-3xl sm:rounded-3xl border border-[#ECE7DE] shadow-2xl p-5 space-y-4"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between">
              <h3 className="text-base font-bold text-[#141210]">Set Target Count</h3>
              <button
                type="button"
                onClick={() => setTargetModal(false)}
                className="w-8 h-8 rounded-full bg-[#F3EFE8] flex items-center justify-center"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="grid grid-cols-3 gap-2">
              {[33, 99, 100].map((v) => (
                <button
                  key={v}
                  type="button"
                  onClick={() => {
                    onChangeTarget(v);
                    setTargetModal(false);
                  }}
                  className={`h-11 rounded-xl font-bold text-sm border ${
                    target === v
                      ? 'bg-[#2B2118] text-white border-[#2B2118]'
                      : 'bg-[#FAF8F4] border-[#ECE7DE] text-[#141210]'
                  }`}
                >
                  {v}
                </button>
              ))}
            </div>
            <div className="flex items-center gap-2">
              <input
                type="number"
                min={1}
                max={10000}
                value={customTarget}
                onChange={(e) => setCustomTarget(e.target.value)}
                className="flex-1 h-11 px-3 rounded-xl bg-[#F5F2EC] border border-[#E7E0D5] text-sm font-mono-tabular"
              />
              <button
                type="button"
                onClick={() => {
                  const parsed = Math.max(1, Math.min(10000, parseInt(customTarget, 10) || 33));
                  onChangeTarget(parsed);
                  setTargetModal(false);
                }}
                className="px-4 h-11 rounded-xl bg-[#2B2118] text-white text-sm font-semibold"
              >
                Save
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export function IslamicCalendarView({
  hijriAdjustment,
  onChangeAdjustment,
  onBack,
  onNotify,
}: {
  hijriAdjustment: number;
  onChangeAdjustment: (adj: number) => void;
  onBack: () => void;
  onNotify: (msg: string) => void;
}) {
  const today = useMemo(() => new Date(), []);
  const [viewYear, setViewYear] = useState(today.getFullYear());
  const [viewMonth, setViewMonth] = useState(today.getMonth());
  const [adjustModal, setAdjustModal] = useState(false);

  const monthData = useMemo(
    () => buildDualCalendarMonth(viewYear, viewMonth, hijriAdjustment, today),
    [viewYear, viewMonth, hijriAdjustment, today]
  );

  const monthName = new Date(viewYear, viewMonth, 1).toLocaleDateString('en-US', {
    month: 'long',
    year: 'numeric',
  });

  const stepMonth = (delta: number) => {
    const next = new Date(viewYear, viewMonth + delta, 1);
    setViewYear(next.getFullYear());
    setViewMonth(next.getMonth());
  };

  const adjustOptions = [
    { value: 0, label: 'None' },
    { value: -1, label: 'One Day Ago' },
    { value: -2, label: 'Two Days Ago' },
    { value: 1, label: 'One Day Ahead' },
    { value: 2, label: 'Two Days Ahead' },
  ];

  return (
    <div className="space-y-5 pb-10 max-w-3xl mx-auto">
      <div className="flex items-center justify-between">
        <button
          type="button"
          onClick={onBack}
          className="w-10 h-10 rounded-full bg-white border border-[#ECE7DE] flex items-center justify-center text-[#141210] hover:bg-[#F3EFE8]"
          aria-label="Back to Islamic Tools"
        >
          <ArrowLeft className="w-5 h-5" />
        </button>
        <h1 className="text-lg font-bold text-[#141210]">Islamic Calendar</h1>
        <button
          type="button"
          onClick={() => setAdjustModal(true)}
          aria-label="Hijri date adjustment"
          className="w-10 h-10 rounded-full bg-white border border-[#ECE7DE] flex items-center justify-center text-[#141210] hover:bg-[#F3EFE8]"
        >
          <MoreHorizontal className="w-5 h-5" />
        </button>
      </div>

      {/* Month Card */}
      <div className="bg-white rounded-3xl border border-[#ECE7DE] p-5 sm:p-6">
        <div className="flex items-center justify-between mb-5">
          <button
            type="button"
            onClick={() => stepMonth(-1)}
            aria-label="Previous month"
            className="w-9 h-9 rounded-full bg-[#FAF8F4] border border-[#ECE7DE] flex items-center justify-center hover:bg-[#F3EFE8]"
          >
            <ChevronLeft className="w-4 h-4" />
          </button>
          <div className="text-center">
            <h2 className="text-lg font-bold text-[#141210]">{monthName}</h2>
            <p className="text-xs font-medium text-[#7A7267] mt-0.5">
              {monthData.hijriRangeLabel}
            </p>
          </div>
          <button
            type="button"
            onClick={() => stepMonth(1)}
            aria-label="Next month"
            className="w-9 h-9 rounded-full bg-[#FAF8F4] border border-[#ECE7DE] flex items-center justify-center hover:bg-[#F3EFE8]"
          >
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>

        {/* Day Headers */}
        <div className="grid grid-cols-7 gap-1 text-center mb-2">
          {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map((d) => (
            <div key={d} className="text-xs font-semibold text-[#8A8277] py-1">
              {d}
            </div>
          ))}
        </div>

        {/* Dual Gregorian + Hijri Grid */}
        <div className="grid grid-cols-7 gap-1.5">
          {monthData.cells.map((cell, idx) => (
            <div
              key={idx}
              className={`rounded-xl py-2 px-1 flex flex-col items-center justify-center min-h-[54px] transition-colors ${
                cell.isToday
                  ? 'bg-[#2B2118] text-white shadow-sm'
                  : cell.occasion && cell.inCurrentMonth
                  ? 'bg-[#E6FAF0] text-[#0A8A54] border border-[#BBEED6]'
                  : cell.inCurrentMonth
                  ? 'bg-[#FAF8F4] text-[#141210]'
                  : 'opacity-35 text-[#8A8277]'
              }`}
            >
              <span className="text-sm font-bold font-mono-tabular leading-none">
                {cell.gregorianDay}
              </span>
              <span
                className={`text-[10px] font-mono-tabular mt-1 leading-none ${
                  cell.isToday
                    ? 'text-[#FDE68A]'
                    : cell.occasion && cell.inCurrentMonth
                    ? 'text-[#0A8A54] font-semibold'
                    : 'text-[#8A8277]'
                }`}
              >
                {cell.hijri.day}
              </span>
            </div>
          ))}
        </div>
      </div>

      {/* Islamic Occasions */}
      <div className="bg-white rounded-3xl border border-[#ECE7DE] p-5 sm:p-6">
        <div className="flex items-center justify-between mb-3">
          <h3 className="text-base font-bold text-[#141210]">Islamic Occasions</h3>
          {hijriAdjustment !== 0 && (
            <span className="text-xs font-semibold text-[#0A8A54]">
              Offset: {hijriAdjustment > 0 ? `+${hijriAdjustment}` : hijriAdjustment}d
            </span>
          )}
        </div>
        {monthData.occasions.length > 0 ? (
          <div className="space-y-2.5">
            {monthData.occasions.map((occ) => (
              <div
                key={occ.title}
                className="p-3.5 rounded-2xl bg-[#FAF8F4] border border-[#ECE7DE] flex items-start justify-between gap-3"
              >
                <div>
                  <p className="font-bold text-sm text-[#141210]">{occ.title}</p>
                  <p className="text-xs text-[#6F675E] mt-0.5">{occ.description}</p>
                </div>
                <div className="text-right shrink-0">
                  <p className="text-xs font-bold text-[#0A8A54]">
                    {occ.gregorianDate.toLocaleDateString('en-GB', {
                      day: 'numeric',
                      month: 'short',
                    })}
                  </p>
                  <p className="text-[11px] text-[#7A7267]">{occ.hijriLabel}</p>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="py-6 text-center">
            <MosqueSilhouetteArt className="w-40 h-14 mx-auto text-[#D9D0C1]" />
            <p className="text-sm font-semibold text-[#5E564C] mt-3">
              No major Islamic occasions this month
            </p>
            <p className="text-xs text-[#8A8277] mt-1">
              Use the month arrows above to explore upcoming dates like Ramadan and Eid.
            </p>
          </div>
        )}
      </div>

      {/* Hijri Date Adjustment Modal */}
      {adjustModal && (
        <div
          className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-end sm:items-center justify-center p-0 sm:p-4"
          onClick={() => setAdjustModal(false)}
        >
          <div
            className="w-full sm:max-w-md bg-white rounded-t-3xl sm:rounded-3xl border border-[#ECE7DE] shadow-2xl p-5 space-y-3"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between">
              <h3 className="text-base font-bold text-[#141210]">Hijri Date Adjustment</h3>
              <button
                type="button"
                onClick={() => setAdjustModal(false)}
                className="w-8 h-8 rounded-full bg-[#F3EFE8] flex items-center justify-center"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="p-3 rounded-2xl bg-[#FAF8F4] border border-[#ECE7DE] flex items-start gap-2.5 text-xs text-[#6F675E]">
              <Info className="w-4 h-4 text-[#8A6D46] shrink-0 mt-0.5" />
              <span>
                Because lunar crescent sightings vary slightly by region, you can adjust the Hijri calendar by up to ±2 days.
              </span>
            </div>
            <div className="space-y-2">
              {adjustOptions.map((opt) => {
                const selected = hijriAdjustment === opt.value;
                return (
                  <button
                    key={opt.value}
                    type="button"
                    onClick={() => {
                      onChangeAdjustment(opt.value);
                      onNotify(`Hijri adjustment set to ${opt.label}`);
                      setAdjustModal(false);
                    }}
                    className={`w-full px-4 py-3 rounded-xl border text-sm font-semibold flex items-center justify-between ${
                      selected
                        ? 'bg-[#2B2118] text-white border-[#2B2118]'
                        : 'bg-[#FAF8F4] border-[#ECE7DE] text-[#141210] hover:bg-[#F3EFE8]'
                    }`}
                  >
                    <span>{opt.label}</span>
                    <span
                      className={`w-4 h-4 rounded-full border-2 flex items-center justify-center ${
                        selected ? 'border-[#5CE1A8]' : 'border-[#BFB7AC]'
                      }`}
                    >
                      {selected && <span className="w-2 h-2 rounded-full bg-[#5CE1A8]" />}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export function AllahNamesGridView({
  onSelectName,
  onBack,
  onNotify,
}: {
  onSelectName: (num: number) => void;
  onBack: () => void;
  onNotify: (msg: string) => void;
}) {
  const [query, setQuery] = useState('');

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return ALLAH_NAMES;
    return ALLAH_NAMES.filter(
      (n) =>
        n.transliteration.toLowerCase().includes(q) ||
        n.meaning.toLowerCase().includes(q) ||
        String(n.number) === q
    );
  }, [query]);

  return (
    <div className="space-y-5 pb-10">
      <div className="flex items-center justify-between">
        <button
          type="button"
          onClick={onBack}
          className="w-10 h-10 rounded-full bg-white border border-[#ECE7DE] flex items-center justify-center text-[#141210] hover:bg-[#F3EFE8]"
          aria-label="Back to Islamic Tools"
        >
          <ArrowLeft className="w-5 h-5" />
        </button>
        <h1 className="text-lg font-bold text-[#141210]">99 Names of Allah</h1>
        <div className="w-10" />
      </div>

      <div className="relative max-w-xl">
        <Search className="w-4 h-4 text-[#7A7267] absolute left-3.5 top-1/2 -translate-y-1/2" />
        <input
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search by name, meaning, or number (1-99)..."
          className="w-full h-11 pl-10 pr-4 rounded-2xl bg-white border border-[#ECE7DE] text-sm text-[#141210] focus:outline-none focus:ring-2 focus:ring-[#2B2118]/15"
        />
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-3">
        {filtered.map((item) => (
          <div
            key={item.number}
            onClick={() => onSelectName(item.number)}
            role="button"
            tabIndex={0}
            onKeyDown={(e) => {
              if (e.key === 'Enter' || e.key === ' ') onSelectName(item.number);
            }}
            data-testid={`allah-name-${item.number}`}
            className="bg-white rounded-2xl border border-[#ECE7DE] p-4 flex flex-col justify-between hover:shadow-md hover:-translate-y-0.5 transition-all cursor-pointer"
          >
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-bold font-mono-tabular text-[#8A8277]">
                #{item.number}
              </span>
              <button
                type="button"
                aria-label={`Play ${item.transliteration}`}
                onClick={(e) => {
                  e.stopPropagation();
                  speakArabicOrText(item.arabic, item.transliteration, onNotify);
                }}
                className="w-7 h-7 rounded-full bg-[#FAF8F4] border border-[#ECE7DE] flex items-center justify-center text-[#5E4A39] hover:bg-[#EFEAE2]"
              >
                <Volume2 className="w-3.5 h-3.5" />
              </button>
            </div>
            <div className="text-center my-3">
              <p className="font-arabic text-2xl text-[#141210] leading-snug" dir="rtl">
                {item.arabic}
              </p>
            </div>
            <div className="text-center">
              <p className="text-sm font-bold text-[#141210] truncate">
                {item.transliteration}
              </p>
              <p className="text-xs text-[#7A7267] truncate mt-0.5">{item.meaning}</p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

export function AllahNameDetailView({
  number,
  onSelectNumber,
  onBack,
  onNotify,
}: {
  number: number;
  onSelectNumber: (n: number) => void;
  onBack: () => void;
  onNotify: (msg: string) => void;
}) {
  const item = ALLAH_NAMES.find((n) => n.number === number) ?? ALLAH_NAMES[0];

  const handleShare = () => {
    const text = `${item.arabic} (${item.transliteration}) — ${item.meaning}. ${item.reflection}`;
    if (navigator.clipboard?.writeText) {
      void navigator.clipboard.writeText(text);
    }
    onNotify(`Copied ${item.transliteration} to clipboard`);
  };

  return (
    <div className="space-y-5 pb-10 max-w-2xl mx-auto">
      <div className="flex items-center justify-between">
        <button
          type="button"
          onClick={onBack}
          className="w-10 h-10 rounded-full bg-white border border-[#ECE7DE] flex items-center justify-center text-[#141210] hover:bg-[#F3EFE8]"
          aria-label="Back to 99 Names"
        >
          <ArrowLeft className="w-5 h-5" />
        </button>
        <span className="text-sm font-bold font-mono-tabular text-[#6F675E]">
          Name #{item.number} of 99
        </span>
        <button
          type="button"
          onClick={handleShare}
          className="w-10 h-10 rounded-full bg-white border border-[#ECE7DE] flex items-center justify-center text-[#141210] hover:bg-[#F3EFE8]"
          aria-label="Share Name"
        >
          <Share2 className="w-4 h-4" />
        </button>
      </div>

      {/* Arched Calligraphy Card */}
      <div className="islamic-pattern-bg rounded-3xl border border-[#ECE7DE] p-7 text-center">
        <p className="font-arabic text-5xl sm:text-6xl text-[#141210] leading-normal" dir="rtl">
          {item.arabic}
        </p>
        <h1 className="text-2xl font-extrabold text-[#141210] mt-3">
          {item.transliteration}
        </h1>
        <p className="text-base font-semibold text-[#7A593C] mt-1">{item.meaning}</p>

        <button
          type="button"
          onClick={() => speakArabicOrText(item.arabic, item.transliteration, onNotify)}
          className="mt-5 inline-flex items-center gap-2 px-5 h-11 rounded-full bg-[#2B2118] text-white text-sm font-semibold hover:bg-[#3E3024]"
        >
          <Volume2 className="w-4 h-4" />
          <span>Play this name</span>
        </button>
      </div>

      {/* Reflection & Quran Mention */}
      <div className="bg-white rounded-3xl border border-[#ECE7DE] p-5 sm:p-6 space-y-4">
        <div>
          <p className="text-xs font-bold uppercase tracking-wider text-[#8A8277]">
            Meaning & Reflection
          </p>
          <h2 className="text-base font-bold text-[#141210] mt-1">{item.headline}</h2>
          <p className="text-sm text-[#4F4840] leading-relaxed mt-2">{item.reflection}</p>
        </div>

        <div className="pt-4 border-t border-[#ECE7DE]">
          <p className="text-xs font-bold uppercase tracking-wider text-[#8A8277]">
            Qur&apos;an & Hadith Mention
          </p>
          <p className="text-sm text-[#4F4840] leading-relaxed mt-1.5">{item.quranHadith}</p>
        </div>
      </div>

      {/* Prev / Next */}
      <div className="grid grid-cols-2 gap-3">
        <button
          type="button"
          disabled={item.number <= 1}
          onClick={() => onSelectNumber(Math.max(1, item.number - 1))}
          className="h-12 rounded-2xl bg-white border border-[#ECE7DE] font-semibold text-sm text-[#141210] hover:bg-[#F5F2EC] disabled:opacity-40 flex items-center justify-center gap-1.5"
        >
          <ChevronLeft className="w-4 h-4" />
          <span>Previous</span>
        </button>
        <button
          type="button"
          disabled={item.number >= 99}
          onClick={() => onSelectNumber(Math.min(99, item.number + 1))}
          className="h-12 rounded-2xl bg-[#2B2118] text-white font-semibold text-sm hover:bg-[#3F3124] disabled:opacity-40 flex items-center justify-center gap-1.5"
        >
          <span>Next</span>
          <ChevronRight className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
}

function DuaCategoryIcon({ id }: { id: DuaCategoryId }) {
  const cls = 'w-6 h-6';
  switch (id) {
    case 'sleeping':
      return <Bed className={`${cls} text-[#4F46E5]`} />;
    case 'toilet':
      return <Droplets className={`${cls} text-[#0284C7]`} />;
    case 'ablution':
      return <Droplets className={`${cls} text-[#0D9488]`} />;
    case 'mosque':
      return <Sparkles className={`${cls} text-[#0A8A54]`} />;
    case 'prayer':
      return <BookOpen className={`${cls} text-[#8A5A12]`} />;
    case 'home':
      return <Home className={`${cls} text-[#B45309]`} />;
    case 'garment':
      return <Shirt className={`${cls} text-[#7C3AED]`} />;
    case 'travel':
      return <Plane className={`${cls} text-[#2563EB]`} />;
    case 'food':
      return <Utensils className={`${cls} text-[#D97706]`} />;
    case 'morning':
      return <Sunrise className={`${cls} text-[#EA580C]`} />;
    case 'evening':
      return <Moon className={`${cls} text-[#4338CA]`} />;
    case 'after_prayer':
      return <Sun className={`${cls} text-[#0A8A54]`} />;
    case 'healing':
      return <HeartPulse className={`${cls} text-[#DC2626]`} />;
  }
}

export function DuasHubView({
  savedDuaIds,
  onOpenCategory,
  onOpenDua,
  onOpenSavedDuas,
  onBack,
}: {
  savedDuaIds: string[];
  onOpenCategory: (id: DuaCategoryId) => void;
  onOpenDua: (duaId: string) => void;
  onOpenSavedDuas: () => void;
  onBack: () => void;
}) {
  const [query, setQuery] = useState('');

  const duaOfDay = DUAS_DATA.find((d) => d.isDuaOfTheDay) ?? DUAS_DATA[0];
  const dailyCategories = DUA_CATEGORIES.filter((c) => c.group === 'Daily Life');
  const azkarCategories = DUA_CATEGORIES.filter((c) => c.group === 'Azkar');

  const searchResults = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return [];
    return DUAS_DATA.filter(
      (d) =>
        d.title.toLowerCase().includes(q) ||
        d.translation.toLowerCase().includes(q) ||
        d.transliteration.toLowerCase().includes(q)
    );
  }, [query]);

  return (
    <div className="space-y-6 pb-10">
      <div className="flex items-center justify-between">
        <button
          type="button"
          onClick={onBack}
          className="w-10 h-10 rounded-full bg-white border border-[#ECE7DE] flex items-center justify-center text-[#141210] hover:bg-[#F3EFE8]"
          aria-label="Back to Islamic Tools"
        >
          <ArrowLeft className="w-5 h-5" />
        </button>
        <h1 className="text-lg font-bold text-[#141210]">Duas & Azkar</h1>
        <button
          type="button"
          onClick={onOpenSavedDuas}
          data-testid="saved-duas-btn"
          className="relative w-10 h-10 rounded-full bg-white border border-[#ECE7DE] flex items-center justify-center text-[#141210] hover:bg-[#F3EFE8]"
          aria-label="Saved Duas"
        >
          <Bookmark className="w-4 h-4" />
          {savedDuaIds.length > 0 && (
            <span className="absolute -top-1 -right-1 min-w-[18px] h-[18px] px-1 rounded-full bg-[#2B2118] text-white text-[10px] font-bold flex items-center justify-center">
              {savedDuaIds.length}
            </span>
          )}
        </button>
      </div>

      {/* Search */}
      <div className="relative max-w-xl">
        <Search className="w-4 h-4 text-[#7A7267] absolute left-3.5 top-1/2 -translate-y-1/2" />
        <input
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search duas (e.g., eating, sleep, forgiveness)..."
          className="w-full h-11 pl-10 pr-4 rounded-2xl bg-white border border-[#ECE7DE] text-sm text-[#141210] focus:outline-none focus:ring-2 focus:ring-[#2B2118]/15"
        />
      </div>

      {query.trim() ? (
        <div className="space-y-2.5">
          {searchResults.map((d) => (
            <button
              key={d.id}
              type="button"
              onClick={() => onOpenDua(d.id)}
              className="w-full text-left bg-white rounded-2xl border border-[#ECE7DE] p-4 hover:shadow-sm"
            >
              <p className="font-bold text-sm text-[#141210]">{d.title}</p>
              <p className="text-xs text-[#6F675E] mt-1 line-clamp-2">{d.translation}</p>
            </button>
          ))}
          {searchResults.length === 0 && (
            <p className="text-sm text-[#7A7267] py-6 text-center">
              No duas matched "{query}".
            </p>
          )}
        </div>
      ) : (
        <>
          {/* Dua of the Day Warm Taupe-Bronze Hero Card with BrassLanternArt */}
          <button
            type="button"
            onClick={() => onOpenDua(duaOfDay.id)}
            className="w-full text-left rounded-3xl bg-gradient-to-br from-[#6B533E] via-[#543E2C] to-[#3B2A1E] text-white p-5 sm:p-6 shadow-md hover:shadow-lg transition-shadow flex items-center justify-between gap-4 overflow-hidden"
          >
            <div className="space-y-2 min-w-0 flex-1">
              <span className="inline-block text-[11px] font-bold uppercase tracking-wider px-2.5 py-1 rounded-md bg-white/15 text-[#FDE68A]">
                Dua of the day
              </span>
              <h2 className="text-lg sm:text-xl font-bold">{duaOfDay.title}</h2>
              <p className="font-arabic text-xl sm:text-2xl text-[#FFF7E6] leading-relaxed" dir="rtl">
                {duaOfDay.arabic}
              </p>
              <p className="text-xs sm:text-sm text-white/80 line-clamp-2">
                {duaOfDay.translation}
              </p>
            </div>
            <BrassLanternArt />
          </button>

          {/* Daily Life Grid */}
          <section className="space-y-3">
            <h3 className="text-base font-bold text-[#141210]">Daily Life</h3>
            <div className="grid grid-cols-3 sm:grid-cols-5 lg:grid-cols-9 gap-3">
              {dailyCategories.map((cat) => (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => onOpenCategory(cat.id)}
                  className="bg-white rounded-2xl border border-[#ECE7DE] p-3.5 flex flex-col items-center justify-center gap-2 hover:shadow-sm hover:-translate-y-0.5 transition-all"
                >
                  <div className="w-11 h-11 rounded-xl bg-[#FAF8F4] flex items-center justify-center">
                    <DuaCategoryIcon id={cat.id} />
                  </div>
                  <span className="text-xs font-semibold text-[#141210] text-center">
                    {cat.name}
                  </span>
                </button>
              ))}
            </div>
          </section>

          {/* Azkar Grid */}
          <section className="space-y-3">
            <h3 className="text-base font-bold text-[#141210]">Azkar & Remembrance</h3>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              {azkarCategories.map((cat) => (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => onOpenCategory(cat.id)}
                  className="bg-white rounded-2xl border border-[#ECE7DE] p-4 flex items-center gap-3 hover:shadow-sm transition-all text-left"
                >
                  <div className="w-11 h-11 rounded-xl bg-[#FAF8F4] flex items-center justify-center shrink-0">
                    <DuaCategoryIcon id={cat.id} />
                  </div>
                  <span className="text-sm font-bold text-[#141210]">{cat.name}</span>
                </button>
              ))}
            </div>
          </section>
        </>
      )}
    </div>
  );
}

export function DuaCategoryView({
  categoryId,
  savedDuaIds,
  onToggleSaveDua,
  onOpenDua,
  onBack,
  onNotify,
}: {
  categoryId: DuaCategoryId;
  savedDuaIds: string[];
  onToggleSaveDua: (dua: DuaItem) => void;
  onOpenDua: (duaId: string) => void;
  onBack: () => void;
  onNotify: (msg: string) => void;
}) {
  const category = DUA_CATEGORIES.find((c) => c.id === categoryId);
  const items = DUAS_DATA.filter((d) => d.categoryId === categoryId);

  return (
    <div className="space-y-5 pb-10 max-w-3xl mx-auto">
      <div className="flex items-center justify-between">
        <button
          type="button"
          onClick={onBack}
          className="w-10 h-10 rounded-full bg-white border border-[#ECE7DE] flex items-center justify-center text-[#141210] hover:bg-[#F3EFE8]"
          aria-label="Back to Duas"
        >
          <ArrowLeft className="w-5 h-5" />
        </button>
        <h1 className="text-lg font-bold text-[#141210]">
          {category?.name ?? 'Duas'}
        </h1>
        <div className="w-10" />
      </div>

      <div className="space-y-3">
        {items.map((dua) => {
          const saved = savedDuaIds.includes(dua.id);
          return (
            <div
              key={dua.id}
              onClick={() => onOpenDua(dua.id)}
              role="button"
              tabIndex={0}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') onOpenDua(dua.id);
              }}
              className="bg-white rounded-3xl border border-[#ECE7DE] p-5 space-y-3 hover:shadow-md transition-shadow cursor-pointer"
            >
              <div className="flex items-start justify-between gap-3">
                <div>
                  <h2 className="font-bold text-base text-[#141210]">{dua.title}</h2>
                  <p className="text-xs text-[#7A7267]">{dua.subtitle}</p>
                </div>
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    aria-label="Listen to dua"
                    onClick={(e) => {
                      e.stopPropagation();
                      speakArabicOrText(dua.arabic, dua.transliteration, onNotify);
                    }}
                    className="w-9 h-9 rounded-full bg-[#FAF8F4] border border-[#ECE7DE] flex items-center justify-center text-[#5E4A39]"
                  >
                    <Volume2 className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    aria-label={saved ? 'Remove bookmark' : 'Save dua'}
                    onClick={(e) => {
                      e.stopPropagation();
                      onToggleSaveDua(dua);
                    }}
                    className={`w-9 h-9 rounded-full border flex items-center justify-center ${
                      saved
                        ? 'bg-[#2B2118] text-[#FDE68A] border-[#2B2118]'
                        : 'bg-[#FAF8F4] text-[#5E4A39] border-[#ECE7DE]'
                    }`}
                  >
                    <Bookmark className="w-4 h-4" fill={saved ? 'currentColor' : 'none'} />
                  </button>
                </div>
              </div>

              <p className="font-arabic text-2xl text-[#141210] leading-loose text-right" dir="rtl">
                {dua.arabic}
              </p>
              <p className="text-xs italic text-[#6F675E]">{dua.transliteration}</p>
              <p className="text-sm text-[#3A342E] leading-relaxed">{dua.translation}</p>
            </div>
          );
        })}
      </div>
    </div>
  );
}

export function DuaDetailView({
  duaId,
  isSaved,
  onToggleSave,
  onOpenDua,
  onBack,
  onNotify,
}: {
  duaId: string;
  isSaved: boolean;
  onToggleSave: (dua: DuaItem) => void;
  onOpenDua: (duaId: string) => void;
  onBack: () => void;
  onNotify: (msg: string) => void;
}) {
  const idx = Math.max(0, DUAS_DATA.findIndex((d) => d.id === duaId));
  const dua = DUAS_DATA[idx] ?? DUAS_DATA[0];
  const prevDua = idx > 0 ? DUAS_DATA[idx - 1] : null;
  const nextDua = idx < DUAS_DATA.length - 1 ? DUAS_DATA[idx + 1] : null;

  const handleShare = () => {
    const text = `${dua.title}\n${dua.arabic}\n${dua.transliteration}\n"${dua.translation}" (${dua.reference})`;
    if (navigator.clipboard?.writeText) {
      void navigator.clipboard.writeText(text);
    }
    onNotify('Dua copied to clipboard');
  };

  return (
    <div className="space-y-5 pb-10 max-w-2xl mx-auto">
      <div className="flex items-center justify-between">
        <button
          type="button"
          onClick={onBack}
          className="w-10 h-10 rounded-full bg-white border border-[#ECE7DE] flex items-center justify-center text-[#141210] hover:bg-[#F3EFE8]"
          aria-label="Back"
        >
          <ArrowLeft className="w-5 h-5" />
        </button>
        <h1 className="text-base font-bold text-[#141210] truncate px-2">{dua.title}</h1>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => onToggleSave(dua)}
            data-testid="dua-bookmark-btn"
            aria-label={isSaved ? 'Remove saved dua' : 'Save dua'}
            className={`w-10 h-10 rounded-full border flex items-center justify-center ${
              isSaved
                ? 'bg-[#2B2118] text-[#FDE68A] border-[#2B2118]'
                : 'bg-white text-[#141210] border-[#ECE7DE]'
            }`}
          >
            <Bookmark className="w-4 h-4" fill={isSaved ? 'currentColor' : 'none'} />
          </button>
          <button
            type="button"
            onClick={handleShare}
            aria-label="Share dua"
            className="w-10 h-10 rounded-full bg-white border border-[#ECE7DE] flex items-center justify-center text-[#141210]"
          >
            <Share2 className="w-4 h-4" />
          </button>
        </div>
      </div>

      <div className="islamic-pattern-bg rounded-3xl border border-[#ECE7DE] p-6 sm:p-7 space-y-4">
        <p className="text-xs font-bold uppercase tracking-wider text-[#8A6D46]">
          {dua.subtitle}
        </p>
        <p className="font-arabic text-3xl sm:text-4xl text-[#141210] leading-loose text-right" dir="rtl">
          {dua.arabic}
        </p>
        <button
          type="button"
          onClick={() => speakArabicOrText(dua.arabic, dua.transliteration, onNotify)}
          className="inline-flex items-center gap-2 px-4 h-10 rounded-full bg-[#2B2118] text-white text-xs font-semibold hover:bg-[#3F3124]"
        >
          <Volume2 className="w-4 h-4" />
          <span>Listen</span>
        </button>
      </div>

      <div className="bg-white rounded-3xl border border-[#ECE7DE] p-5 sm:p-6 space-y-4">
        <div>
          <p className="text-xs font-bold uppercase tracking-wider text-[#8A8277]">
            Transliteration
          </p>
          <p className="text-sm italic text-[#3A342E] mt-1 leading-relaxed">
            {dua.transliteration}
          </p>
        </div>
        <div className="pt-3 border-t border-[#ECE7DE]">
          <p className="text-xs font-bold uppercase tracking-wider text-[#8A8277]">
            Translation
          </p>
          <p className="text-sm font-medium text-[#141210] mt-1 leading-relaxed">
            {dua.translation}
          </p>
        </div>
        <div className="pt-3 border-t border-[#ECE7DE]">
          <p className="text-xs font-bold uppercase tracking-wider text-[#8A8277]">
            Context & Reference
          </p>
          <p className="text-sm text-[#5E564C] mt-1 leading-relaxed">{dua.context}</p>
          <p className="text-xs font-semibold text-[#0A8A54] mt-2">{dua.reference}</p>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-3">
        <button
          type="button"
          disabled={!prevDua}
          onClick={() => prevDua && onOpenDua(prevDua.id)}
          className="h-12 rounded-2xl bg-white border border-[#ECE7DE] font-semibold text-sm text-[#141210] disabled:opacity-40 flex items-center justify-center gap-1.5"
        >
          <ChevronLeft className="w-4 h-4" />
          <span>Previous</span>
        </button>
        <button
          type="button"
          disabled={!nextDua}
          onClick={() => nextDua && onOpenDua(nextDua.id)}
          className="h-12 rounded-2xl bg-[#2B2118] text-white font-semibold text-sm disabled:opacity-40 flex items-center justify-center gap-1.5"
        >
          <span>Next</span>
          <ChevronRight className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
}

export function SavedDuasView({
  savedDuaIds,
  onOpenDua,
  onToggleSave,
  onBack,
}: {
  savedDuaIds: string[];
  onOpenDua: (duaId: string) => void;
  onToggleSave: (dua: DuaItem) => void;
  onBack: () => void;
}) {
  const saved = DUAS_DATA.filter((d) => savedDuaIds.includes(d.id));

  return (
    <div className="space-y-5 pb-10 max-w-2xl mx-auto">
      <div className="flex items-center justify-between">
        <button
          type="button"
          onClick={onBack}
          className="w-10 h-10 rounded-full bg-white border border-[#ECE7DE] flex items-center justify-center text-[#141210] hover:bg-[#F3EFE8]"
          aria-label="Back to Duas"
        >
          <ArrowLeft className="w-5 h-5" />
        </button>
        <h1 className="text-lg font-bold text-[#141210]">Saved Duas</h1>
        <div className="w-10" />
      </div>

      {saved.length === 0 ? (
        <div className="bg-white rounded-3xl border border-[#ECE7DE] py-14 px-6 text-center">
          <SavedBookmarkArt />
          <h2 className="text-lg font-bold text-[#141210] mt-4">No saved duas yet</h2>
          <p className="text-sm text-[#7A7267] mt-1 max-w-xs mx-auto">
            Bookmark any dua from Daily Life or Azkar to access it quickly right here.
          </p>
        </div>
      ) : (
        <div className="space-y-3">
          {saved.map((dua) => (
            <div
              key={dua.id}
              onClick={() => onOpenDua(dua.id)}
              role="button"
              tabIndex={0}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') onOpenDua(dua.id);
              }}
              className="bg-white rounded-2xl border border-[#ECE7DE] p-4 flex items-center justify-between gap-3 hover:shadow-sm cursor-pointer"
            >
              <div className="min-w-0">
                <p className="font-bold text-sm text-[#141210]">{dua.title}</p>
                <p className="text-xs text-[#6F675E] truncate mt-0.5">{dua.translation}</p>
              </div>
              <button
                type="button"
                aria-label="Remove saved dua"
                onClick={(e) => {
                  e.stopPropagation();
                  onToggleSave(dua);
                }}
                className="w-9 h-9 rounded-full bg-[#2B2118] text-[#FDE68A] flex items-center justify-center shrink-0"
              >
                <Bookmark className="w-4 h-4" fill="currentColor" />
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
