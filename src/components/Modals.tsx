import React, { useState } from 'react';
import {
  Check,
  Lock,
  ShieldCheck,
  Sparkles,
  Star,
  X,
  Zap,
} from 'lucide-react';

export function PaywallModal({
  open,
  isPro,
  onActivatePro,
  onCloseToFounderLetter,
}: {
  open: boolean;
  isPro: boolean;
  onActivatePro: (plan: 'yearly' | 'weekly') => void;
  onCloseToFounderLetter: () => void;
}) {
  const [plan, setPlan] = useState<'yearly' | 'weekly'>('yearly');

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-end sm:items-center justify-center p-0 sm:p-4"
      onClick={onCloseToFounderLetter}
    >
      <div
        data-testid="paywall-modal"
        className="w-full sm:max-w-md bg-[#FAF8F4] rounded-t-3xl sm:rounded-3xl border border-[#ECE7DE] shadow-2xl overflow-hidden max-h-[92vh] overflow-y-auto"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Hero Image Header */}
        <div className="relative h-44 sm:h-48 w-full overflow-hidden bg-[#2B2118]">
          <img
            src="/src/assets/images/halal_paywall_hero_1798019371785.jpg"
            alt="Halal grocery verification"
            className="w-full h-full object-cover object-[50%_20%]"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#FAF8F4] via-black/25 to-black/35" />
          <button
            type="button"
            onClick={onCloseToFounderLetter}
            data-testid="paywall-close-btn"
            aria-label="Close Pro offer"
            className="absolute top-3.5 right-3.5 w-9 h-9 rounded-full bg-black/45 backdrop-blur-xs text-white flex items-center justify-center hover:bg-black/65"
          >
            <X className="w-4 h-4" />
          </button>
          <div className="absolute bottom-3 left-5 inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/95 shadow-xs text-xs font-bold text-[#141210]">
            <Star className="w-3.5 h-3.5 text-[#F59E0B]" fill="currentColor" />
            <span>4.9 · Trusted by 1M+ Users</span>
          </div>
        </div>

        <div className="px-6 pt-3 pb-6 space-y-5">
          <div>
            <h2 className="text-2xl font-extrabold text-[#141210] leading-tight">
              Never second-guess what&apos;s halal
            </h2>
            <p className="text-xs sm:text-sm text-[#6F675E] mt-1">
              Shop with peace of mind in every aisle with instant ingredient verification.
            </p>
          </div>

          {/* 3 Benefits */}
          <ul className="space-y-2.5 text-sm text-[#2B2118]">
            {[
              {
                icon: <Sparkles className="w-4 h-4 text-[#0A8A54]" />,
                text: 'Unlimited AI ingredient photo & label scans',
              },
              {
                icon: <ShieldCheck className="w-4 h-4 text-[#0A8A54]" />,
                text: 'Complete E-Code database with scholarly notes',
              },
              {
                icon: <Zap className="w-4 h-4 text-[#0A8A54]" />,
                text: '100% Ad-Free scanning & Islamic tools experience',
              },
            ].map((b) => (
              <li key={b.text} className="flex items-center gap-2.5 font-medium">
                <span className="w-7 h-7 rounded-lg bg-[#DDF8EB] flex items-center justify-center shrink-0">
                  {b.icon}
                </span>
                <span>{b.text}</span>
              </li>
            ))}
          </ul>

          {/* Plan Selector */}
          <div className="grid grid-cols-2 gap-3">
            <button
              type="button"
              onClick={() => setPlan('yearly')}
              className={`relative p-3.5 rounded-2xl border-2 text-left transition-all ${
                plan === 'yearly'
                  ? 'border-[#141210] bg-white shadow-sm'
                  : 'border-[#E7E0D5] bg-[#F5F2EC]'
              }`}
            >
              <span className="absolute -top-2.5 right-3 px-2 py-0.5 rounded-md bg-[#0A8A54] text-white text-[10px] font-bold">
                SAVE 67%
              </span>
              <p className="text-xs font-bold text-[#7A7267]">Yearly</p>
              <p className="text-lg font-extrabold font-mono-tabular text-[#141210] mt-0.5">
                $29.99<span className="text-xs font-normal text-[#7A7267]">/yr</span>
              </p>
              <p className="text-[11px] text-[#0A8A54] font-semibold mt-0.5">
                3-day free trial
              </p>
            </button>

            <button
              type="button"
              onClick={() => setPlan('weekly')}
              className={`p-3.5 rounded-2xl border-2 text-left transition-all ${
                plan === 'weekly'
                  ? 'border-[#141210] bg-white shadow-sm'
                  : 'border-[#E7E0D5] bg-[#F5F2EC]'
              }`}
            >
              <p className="text-xs font-bold text-[#7A7267]">Weekly</p>
              <p className="text-lg font-extrabold font-mono-tabular text-[#141210] mt-0.5">
                $2.99<span className="text-xs font-normal text-[#7A7267]">/wk</span>
              </p>
              <p className="text-[11px] text-[#7A7267] mt-0.5">Cancel anytime</p>
            </button>
          </div>

          <button
            type="button"
            onClick={() => onActivatePro(plan)}
            className="w-full h-12 rounded-2xl bg-[#141210] text-white font-bold text-sm hover:bg-[#2B2118] transition-colors flex items-center justify-center gap-2"
          >
            {isPro ? (
              <>
                <Check className="w-4 h-4 text-[#5CE1A8]" />
                <span>Pro Active — Continue</span>
              </>
            ) : (
              <span>Start my free trial</span>
            )}
          </button>

          <p className="text-[11px] text-center text-[#8A8277]">
            Cancel anytime in settings. Demo mode activates Pro locally with no charge.
          </p>
        </div>
      </div>
    </div>
  );
}

export function FounderLetterModal({
  open,
  onSupport,
  onDismiss,
}: {
  open: boolean;
  onSupport: () => void;
  onDismiss: () => void;
}) {
  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4"
      onClick={onDismiss}
    >
      <div
        data-testid="founder-letter-modal"
        className="w-full max-w-md bg-[#FAF8F4] rounded-3xl border border-[#ECE7DE] shadow-2xl p-6 space-y-4"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between">
          <span className="text-xs font-bold uppercase tracking-wider text-[#8A6D46]">
            A quick note from our team
          </span>
          <button
            type="button"
            onClick={onDismiss}
            aria-label="Close letter"
            className="w-8 h-8 rounded-full bg-[#EFEAE2] flex items-center justify-center text-[#141210]"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <h3 className="text-xl font-extrabold text-[#141210]">Assalamu alaikum,</h3>
        <div className="text-sm text-[#4A433C] leading-relaxed space-y-2.5">
          <p>
            We built Halal Scanner so nobody has to squint at tiny ingredient lists in the grocery aisle wondering whether E471, gelatin, or hidden enzymes are permissible.
          </p>
          <p>
            Core barcode lookup, E-codes, Prayer Times, Qibla, Tasbih, 99 Names, and Duas remain free for the Ummah. Supporting Pro helps us keep our product database verified and independent.
          </p>
        </div>

        <div className="flex flex-col gap-2.5 pt-2">
          <button
            type="button"
            onClick={onSupport}
            className="w-full h-12 rounded-2xl bg-[#141210] text-white font-bold text-sm hover:bg-[#2B2118]"
          >
            Support us — Unlock Pro
          </button>
          <button
            type="button"
            onClick={onDismiss}
            data-testid="founder-dismiss-btn"
            className="w-full h-10 rounded-xl text-sm font-semibold text-[#7A7267] hover:text-[#141210]"
          >
            Not today
          </button>
        </div>
      </div>
    </div>
  );
}

export function AuthModal({
  open,
  loading,
  error,
  onGoogleSignIn,
  onClose,
}: {
  open: boolean;
  loading: boolean;
  error: string;
  onGoogleSignIn: () => void;
  onClose: () => void;
}) {
  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-end sm:items-center justify-center p-0 sm:p-4"
      onClick={onClose}
    >
      <div
        data-testid="auth-modal"
        className="w-full sm:max-w-md bg-white rounded-t-3xl sm:rounded-3xl border border-[#ECE7DE] shadow-2xl p-6 space-y-5"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="w-10 h-1 bg-[#E5DFD5] rounded-full mx-auto sm:hidden" />

        <div className="flex items-start gap-3.5">
          <div className="w-12 h-12 rounded-2xl bg-[#FAF8F4] border border-[#ECE7DE] flex items-center justify-center text-[#141210] shrink-0">
            <Lock className="w-5 h-5" />
          </div>
          <div>
            <h3 className="text-lg font-extrabold text-[#141210]">
              Log in to sync your data
            </h3>
            <p className="text-sm text-[#7A7267] mt-0.5">
              Keep your Halal lists, favorites, scan history, and saved duas backed up across devices.
            </p>
          </div>
        </div>

        {error && (
          <div className="p-3 rounded-xl bg-[#FDE4E4] text-[#D92D20] text-xs font-semibold">
            {error}
          </div>
        )}

        <div className="space-y-2.5">
          <button
            type="button"
            disabled={loading}
            onClick={onGoogleSignIn}
            className="w-full h-12 rounded-2xl bg-[#141210] text-white font-semibold text-sm hover:bg-[#2B2118] disabled:opacity-60 flex items-center justify-center gap-2.5"
          >
            <svg viewBox="0 0 24 24" className="w-5 h-5" aria-hidden="true">
              <path
                fill="#EA4335"
                d="M12 5.04c1.68 0 3.19.58 4.38 1.71l3.27-3.27C17.68 1.64 15.09.5 12 .5 7.31.5 3.25 3.19 1.28 7.11l3.84 2.98C6.03 7.18 8.77 5.04 12 5.04z"
              />
              <path
                fill="#4285F4"
                d="M23.49 12.27c0-.79-.07-1.54-.19-2.27H12v4.51h6.47c-.29 1.48-1.14 2.73-2.4 3.58l3.7 2.87c2.16-1.99 3.72-4.93 3.72-8.69z"
              />
              <path
                fill="#FBBC05"
                d="M5.12 14.09c-.24-.71-.38-1.47-.38-2.27s.14-1.56.38-2.27L1.28 6.57C.46 8.21 0 10.05 0 11.82s.46 3.61 1.28 5.25l3.84-2.98z"
              />
              <path
                fill="#34A853"
                d="M12 23.5c3.24 0 5.95-1.08 7.93-2.91l-3.7-2.87c-1.08.72-2.45 1.16-4.23 1.16-3.23 0-5.97-2.14-6.88-5.05l-3.84 2.98C3.25 20.81 7.31 23.5 12 23.5z"
              />
            </svg>
            <span>{loading ? 'Connecting...' : 'Continue with Google'}</span>
          </button>

          <button
            type="button"
            onClick={onClose}
            className="w-full h-11 rounded-xl text-sm font-semibold text-[#7A7267] hover:text-[#141210]"
          >
            Not Now
          </button>
        </div>
      </div>
    </div>
  );
}

interface ErrorBoundaryState {
  hasError: boolean;
  message: string;
}

export class ErrorBoundary extends React.Component<
  { children: React.ReactNode },
  ErrorBoundaryState
> {
  constructor(props: { children: React.ReactNode }) {
    super(props);
    this.state = { hasError: false, message: '' };
  }

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return { hasError: true, message: error?.message || 'Unexpected application error' };
  }

  componentDidCatch(error: Error) {
    console.error('App ErrorBoundary caught:', error);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-[#FAF8F4] flex items-center justify-center p-6">
          <div className="max-w-md w-full bg-white rounded-3xl border border-[#ECE7DE] p-6 text-center space-y-4 shadow-sm">
            <h2 className="text-lg font-extrabold text-[#141210]">
              Something went wrong
            </h2>
            <p className="text-sm text-[#6F675E] break-words">
              {this.state.message.slice(0, 220)}
            </p>
            <button
              type="button"
              onClick={() => {
                this.setState({ hasError: false, message: '' });
                window.location.reload();
              }}
              className="px-5 h-11 rounded-xl bg-[#141210] text-white text-sm font-semibold"
            >
              Reload App
            </button>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}
