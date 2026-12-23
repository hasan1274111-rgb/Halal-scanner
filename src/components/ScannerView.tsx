import React, { useEffect, useRef, useState } from 'react';
import {
  ArrowLeft,
  Camera,
  CheckCircle2,
  ImagePlus,
  Loader2,
  Sparkles,
  X,
  Zap,
} from 'lucide-react';
import type { HalalStatus, Product, ProductIngredientRef } from '../types';
import { analyzeIngredientText, validateBarcode } from '../utils/halalEngine';
import { StatusBadge, StatusIconBox } from './Icons';

export function ScannerView({
  initialMode,
  products,
  onBarcodeFound,
  onOpenManualBarcode,
  onSaveScannedIngredients,
  onClose,
}: {
  initialMode: 'barcode' | 'ingredients';
  products: Product[];
  onBarcodeFound: (barcode: string, source: 'barcode' | 'manual') => Promise<void>;
  onOpenManualBarcode: () => void;
  onSaveScannedIngredients: (result: {
    productName: string;
    overallStatus: HalalStatus;
    summary: string;
    reasons: string[];
    ingredients: ProductIngredientRef[];
  }) => void;
  onClose: () => void;
}) {
  const [mode, setMode] = useState<'barcode' | 'ingredients'>(initialMode);
  const [cameraActive, setCameraActive] = useState(false);
  const [cameraError, setCameraError] = useState('');
  const [torchOn, setTorchOn] = useState(false);
  const [ingredientInput, setIngredientInput] = useState('');
  const [analyzing, setAnalyzing] = useState(false);
  const [analysisError, setAnalysisError] = useState('');
  const [scanResult, setScanResult] = useState<{
    productName?: string;
    overallStatus: HalalStatus;
    summary: string;
    reasons: string[];
    ingredients: ProductIngredientRef[];
  } | null>(null);

  const videoRef = useRef<HTMLVideoElement | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const stopCamera = () => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((t) => t.stop());
      streamRef.current = null;
    }
    setCameraActive(false);
  };

  useEffect(() => {
    return () => stopCamera();
  }, []);

  const startCamera = async () => {
    setCameraError('');
    if (!navigator.mediaDevices?.getUserMedia) {
      setCameraError('Camera unavailable in this browser. Upload a label photo or test a sample below.');
      return;
    }
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: 'environment' },
      });
      streamRef.current = stream;
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        await videoRef.current.play();
      }
      setCameraActive(true);
    } catch {
      setCameraError('Camera permission unavailable. Upload an ingredient label photo or use instant text check below.');
    }
  };

  const handleAnalyzeText = async () => {
    setAnalysisError('');
    if (!ingredientInput.trim()) {
      setAnalysisError('Paste or type an ingredient list to check.');
      return;
    }
    setAnalyzing(true);
    try {
      const resp = await fetch('/api/scan-ingredients', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ text: ingredientInput.trim() }),
      });
      if (resp.ok) {
        const data = await resp.json();
        if (data.analysis) {
          setScanResult(data.analysis);
          onSaveScannedIngredients({
            productName: data.analysis.productName || 'Scanned Label',
            overallStatus: data.analysis.overallStatus,
            summary: data.analysis.summary,
            reasons: data.analysis.reasons || [],
            ingredients: data.analysis.ingredients || [],
          });
          setAnalyzing(false);
          return;
        }
      }
      // Fallback to local deterministic engine if API unreachable
      const local = analyzeIngredientText(ingredientInput.trim());
      setScanResult({ ...local, productName: 'Scanned Ingredient Label' });
      onSaveScannedIngredients({ ...local, productName: 'Scanned Ingredient Label' });
    } catch {
      const local = analyzeIngredientText(ingredientInput.trim());
      setScanResult({ ...local, productName: 'Scanned Ingredient Label' });
      onSaveScannedIngredients({ ...local, productName: 'Scanned Ingredient Label' });
    } finally {
      setAnalyzing(false);
    }
  };

  const handleUploadImage = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setAnalysisError('');
    setAnalyzing(true);
    try {
      const base64 = await new Promise<string>((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => resolve(String(reader.result));
        reader.onerror = () => reject(new Error('Failed to read image'));
        reader.readAsDataURL(file);
      });

      const resp = await fetch('/api/scan-ingredients', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ imageBase64: base64, mimeType: file.type || 'image/jpeg' }),
      });
      const data = await resp.json();
      if (!resp.ok) {
        setAnalysisError(data.error || 'Could not analyze image.');
      } else if (data.analysis) {
        setScanResult(data.analysis);
        onSaveScannedIngredients({
          productName: data.analysis.productName || file.name.replace(/\.[^.]+$/, ''),
          overallStatus: data.analysis.overallStatus,
          summary: data.analysis.summary,
          reasons: data.analysis.reasons || [],
          ingredients: data.analysis.ingredients || [],
        });
      }
    } catch {
      setAnalysisError('Failed to process uploaded image. Try pasting the ingredients text below.');
    } finally {
      setAnalyzing(false);
      e.target.value = '';
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-[#0B0A09] text-white flex flex-col overflow-y-auto">
      {/* Top Bar */}
      <div className="max-w-3xl w-full mx-auto px-4 pt-4 pb-3 flex items-center justify-between gap-3">
        <button
          type="button"
          onClick={() => {
            stopCamera();
            onClose();
          }}
          aria-label="Close scanner"
          className="w-11 h-11 rounded-full bg-white/10 border border-white/15 flex items-center justify-center hover:bg-white/20"
        >
          <ArrowLeft className="w-5 h-5" />
        </button>

        {/* Barcode | Ingredients Segmented Switch */}
        <div className="flex-1 max-w-xs p-1 rounded-2xl bg-white/10 border border-white/10 grid grid-cols-2">
          <button
            type="button"
            onClick={() => {
              setMode('barcode');
              setScanResult(null);
            }}
            className={`h-10 rounded-xl text-sm font-semibold transition-colors ${
              mode === 'barcode' ? 'bg-white text-[#141210]' : 'text-white/80 hover:text-white'
            }`}
          >
            Barcode
          </button>
          <button
            type="button"
            onClick={() => setMode('ingredients')}
            className={`h-10 rounded-xl text-sm font-semibold transition-colors ${
              mode === 'ingredients' ? 'bg-white text-[#141210]' : 'text-white/80 hover:text-white'
            }`}
          >
            Ingredients
          </button>
        </div>

        <button
          type="button"
          onClick={() => setTorchOn((v) => !v)}
          aria-label={torchOn ? 'Turn flashlight off' : 'Turn flashlight on'}
          className={`w-11 h-11 rounded-full border flex items-center justify-center transition-colors ${
            torchOn
              ? 'bg-[#F5B324] text-[#141210] border-[#F5B324]'
              : 'bg-white/10 border-white/15 text-white hover:bg-white/20'
          }`}
        >
          <Zap className="w-5 h-5" />
        </button>
      </div>

      {/* Main Scanner Workspace */}
      <div className="flex-1 max-w-3xl w-full mx-auto px-4 pb-8 flex flex-col items-center justify-between gap-5">
        <div className="text-center space-y-1">
          <p className="text-sm font-medium text-white/90">
            {mode === 'barcode'
              ? '“Align barcode within the frame.”'
              : '“Fill the frame with the ingredients list.”'}
          </p>
          {mode === 'ingredients' && (
            <p className="text-xs text-white/60">Hold steady and tilt to avoid glare, or upload a label photo.</p>
          )}
        </div>

        {/* Camera Viewfinder */}
        <div className="w-full max-w-md aspect-[4/3] rounded-3xl bg-[#161412] border border-white/15 relative overflow-hidden flex items-center justify-center">
          <video
            ref={videoRef}
            playsInline
            muted
            className={`absolute inset-0 w-full h-full object-cover ${cameraActive ? 'opacity-100' : 'opacity-0'}`}
          />

          {/* Corner Brackets */}
          <div className="absolute inset-6 pointer-events-none">
            <span className="absolute top-0 left-0 w-9 h-9 border-t-[3px] border-l-[3px] border-white rounded-tl-2xl" />
            <span className="absolute top-0 right-0 w-9 h-9 border-t-[3px] border-r-[3px] border-white rounded-tr-2xl" />
            <span className="absolute bottom-0 left-0 w-9 h-9 border-b-[3px] border-l-[3px] border-white rounded-bl-2xl" />
            <span className="absolute bottom-0 right-0 w-9 h-9 border-b-[3px] border-r-[3px] border-white rounded-br-2xl" />
            <div className="w-full h-0.5 bg-[#19C37D]/80 shadow-[0_0_12px_#19C37D] animate-scan-line" />
          </div>

          {!cameraActive && (
            <div className="relative z-10 text-center px-6 space-y-3">
              <button
                type="button"
                onClick={startCamera}
                className="px-5 py-3 rounded-2xl bg-white/15 hover:bg-white/25 border border-white/20 text-sm font-semibold inline-flex items-center gap-2 transition-colors"
              >
                <Camera className="w-4 h-4" />
                <span>Enable Camera Preview</span>
              </button>
              {cameraError && <p className="text-xs text-amber-300/90 max-w-xs mx-auto">{cameraError}</p>}
            </div>
          )}
        </div>

        {/* Mode-specific Controls */}
        {mode === 'barcode' ? (
          <div className="w-full max-w-md space-y-4">
            {/* Quick sample barcode scans for immediate testing */}
            <div className="bg-white/5 border border-white/10 rounded-2xl p-3.5 space-y-2.5">
              <p className="text-xs font-semibold text-white/70">Quick sample barcode scans</p>
              <div className="grid grid-cols-3 gap-2">
                {products.slice(0, 3).map((p) => (
                  <button
                    key={p.id}
                    type="button"
                    onClick={() => {
                      stopCamera();
                      void onBarcodeFound(p.barcode, 'barcode');
                    }}
                    className="p-2.5 rounded-xl bg-white/10 hover:bg-white/20 text-left transition-colors"
                  >
                    <p className="text-xs font-bold text-white truncate">{p.name}</p>
                    <p className="text-[10px] text-white/60 font-mono-tabular truncate">{p.barcode}</p>
                  </button>
                ))}
              </div>
            </div>

            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => {
                  setMode('ingredients');
                  fileInputRef.current?.click();
                }}
                aria-label="Upload product photo from gallery"
                className="w-13 h-13 rounded-2xl bg-white/10 border border-white/20 flex items-center justify-center hover:bg-white/20 shrink-0"
              >
                <ImagePlus className="w-5 h-5" />
              </button>
              <button
                type="button"
                onClick={() => {
                  stopCamera();
                  onClose();
                  onOpenManualBarcode();
                }}
                className="flex-1 h-13 rounded-2xl bg-white hover:bg-[#F3EFE7] text-[#141210] font-bold text-sm transition-colors"
              >
                Enter barcode manually
              </button>
            </div>
          </div>
        ) : (
          <div className="w-full max-w-md space-y-4">
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              onChange={handleUploadImage}
              className="hidden"
            />

            <div className="bg-white/8 border border-white/15 rounded-2xl p-4 space-y-3">
              <div className="flex items-center justify-between gap-2">
                <label htmlFor="ingredients-paste" className="text-xs font-bold text-white/90">
                  Paste ingredients label or upload a photo
                </label>
                <button
                  type="button"
                  onClick={() =>
                    setIngredientInput(
                      'Sugar, Wheat Flour, Cocoa Butter, Whey Powder, E471, Soy Lecithin, Citric Acid'
                    )
                  }
                  className="text-[11px] font-semibold text-[#F5D372] hover:underline"
                >
                  Load sample
                </button>
              </div>
              <textarea
                id="ingredients-paste"
                rows={3}
                value={ingredientInput}
                onChange={(e) => setIngredientInput(e.target.value)}
                placeholder="e.g. Wheat Flour, Sugar, Palm Oil, E471, Gelatin, Citric Acid..."
                className="w-full p-3 rounded-xl bg-black/50 border border-white/15 text-sm text-white placeholder:text-white/40 focus:outline-none focus:border-white/40"
              />
              {analysisError && <p className="text-xs text-red-300">{analysisError}</p>}

              <div className="flex items-center gap-2.5">
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  disabled={analyzing}
                  className="px-4 h-12 rounded-xl bg-white/12 hover:bg-white/20 border border-white/15 text-sm font-semibold inline-flex items-center gap-2 shrink-0"
                >
                  <ImagePlus className="w-4 h-4" />
                  <span>Photo</span>
                </button>
                <button
                  type="button"
                  onClick={handleAnalyzeText}
                  disabled={analyzing}
                  className="flex-1 h-12 rounded-xl bg-[#198754] hover:bg-[#146C43] text-white font-bold text-sm inline-flex items-center justify-center gap-2 transition-colors disabled:opacity-60"
                >
                  {analyzing ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" />
                      <span>Analyzing...</span>
                    </>
                  ) : (
                    <>
                      <Sparkles className="w-4 h-4" />
                      <span>Check Ingredients</span>
                    </>
                  )}
                </button>
              </div>
            </div>

            {/* Live Scan Result Card */}
            {scanResult && (
              <div className="bg-white text-[#1A1613] rounded-3xl p-5 space-y-4">
                <div className="flex items-center justify-between gap-3">
                  <div>
                    <p className="text-xs font-semibold text-[#7D7368]">Ingredient Verdict</p>
                    <h3 className="text-base font-extrabold">{scanResult.productName || 'Scanned Label'}</h3>
                  </div>
                  <StatusBadge status={scanResult.overallStatus} variant="product" size="md" />
                </div>
                <p className="text-sm text-[#4A4138]">{scanResult.summary}</p>
                {scanResult.ingredients.length > 0 && (
                  <div className="space-y-2 max-h-52 overflow-y-auto pr-1">
                    {scanResult.ingredients.map((ing, idx) => (
                      <div
                        key={`${ing.name}-${idx}`}
                        className="flex items-center justify-between gap-2 p-2.5 rounded-xl bg-[#FAF8F4] border border-[#ECE7DE]"
                      >
                        <div className="flex items-center gap-2.5 min-w-0">
                          <StatusIconBox status={ing.status} size="sm" />
                          <span className="text-xs font-bold truncate">{ing.name}</span>
                        </div>
                        <span className="text-[11px] font-semibold text-[#6D6358] shrink-0">
                          {ing.status}
                        </span>
                      </div>
                    ))}
                  </div>
                )}
                <div className="flex items-center gap-2 text-xs text-[#0A8A54] font-semibold">
                  <CheckCircle2 className="w-4 h-4" />
                  <span>Saved to your Scan History</span>
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}

export function ManualBarcodeModal({
  open,
  loading,
  error,
  onSubmit,
  onClose,
}: {
  open: boolean;
  loading: boolean;
  error: string;
  onSubmit: (barcode: string) => void;
  onClose: () => void;
}) {
  const [value, setValue] = useState('');
  const [localError, setLocalError] = useState('');

  if (!open) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const check = validateBarcode(value);
    if (!check.valid) {
      setLocalError(check.error || 'Enter a valid barcode');
      return;
    }
    setLocalError('');
    onSubmit(check.normalized);
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-black/45 backdrop-blur-xs flex items-end sm:items-center justify-center p-0 sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-label="Enter barcode manually"
    >
      <form
        onSubmit={handleSubmit}
        className="w-full sm:max-w-md bg-white rounded-t-3xl sm:rounded-3xl p-6 space-y-4 shadow-2xl"
      >
        <div className="w-10 h-1.5 bg-[#DDD6CB] rounded-full mx-auto sm:hidden" />
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-extrabold text-[#1A1613]">Enter barcode manually</h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close barcode dialog"
            className="w-9 h-9 rounded-full bg-[#F3EFE7] flex items-center justify-center text-[#1A1613]"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="space-y-2">
          <label htmlFor="manual-barcode-input" className="sr-only">
            Barcode number
          </label>
          <input
            id="manual-barcode-input"
            type="text"
            inputMode="numeric"
            value={value}
            onChange={(e) => {
              setValue(e.target.value);
              setLocalError('');
            }}
            placeholder="e.g. 7622210449283 or 038000138430"
            className="w-full h-13 px-4 rounded-2xl bg-[#FAF8F4] border border-[#DCD5C9] text-sm font-mono-tabular text-[#1A1613] placeholder:text-[#9A9084] focus:outline-none focus:border-[#1A1613]"
          />
          <p className="text-xs text-[#7D7368]">Enter the numbers below the barcode on the product</p>
          {(localError || error) && (
            <p className="text-xs font-semibold text-[#D92D20]">{localError || error}</p>
          )}
        </div>

        {/* Sample quick-fill pills */}
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => {
              setValue('7622210449283');
              setLocalError('');
            }}
            className="px-3 py-1.5 rounded-lg bg-[#FAF8F4] border border-[#E5DEC9] text-xs font-medium text-[#4A4138] hover:bg-[#EFEAE1]"
          >
            LU Prince (Halal)
          </button>
          <button
            type="button"
            onClick={() => {
              setValue('038000138430');
              setLocalError('');
            }}
            className="px-3 py-1.5 rounded-lg bg-[#FAF8F4] border border-[#E5DEC9] text-xs font-medium text-[#4A4138] hover:bg-[#EFEAE1]"
          >
            Pringles (Haram)
          </button>
          <button
            type="button"
            onClick={() => {
              setValue('8901058003574');
              setLocalError('');
            }}
            className="px-3 py-1.5 rounded-lg bg-[#FAF8F4] border border-[#E5DEC9] text-xs font-medium text-[#4A4138] hover:bg-[#EFEAE1]"
          >
            KitKat (Mushbooh)
          </button>
        </div>

        <button
          type="submit"
          disabled={loading}
          className="w-full h-13 rounded-2xl bg-[#141210] hover:bg-[#2B2118] text-white font-semibold text-sm inline-flex items-center justify-center gap-2 transition-colors disabled:opacity-60"
        >
          {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : null}
          <span>{loading ? 'Looking up product...' : 'Scan Product'}</span>
        </button>
      </form>
    </div>
  );
}
