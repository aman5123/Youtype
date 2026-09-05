import React, { useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useTypingStore } from '../store/useTypingStore';
import { soundFX } from '../utils/soundEffects';
import { 
  X, 
  Eye, 
  EyeOff, 
  Volume2, 
  VolumeX, 
  Type, 
  Palette, 
  Sparkles, 
  Clock, 
  Percent, 
  Gauge, 
  BookOpen 
} from 'lucide-react';

export default function SettingsModal({ isOpen, onClose }) {
  const {
    theme,
    setTheme,
    zenMode,
    setZenMode,
    showLiveWpm,
    setShowLiveWpm,
    showLiveAccuracy,
    setShowLiveAccuracy,
    showTimer,
    setShowTimer,
    fontFamily,
    setFontFamily,
    fontSize,
    setFontSize,
    soundEnabled,
    setSoundEnabled,
    soundVolume,
    setSoundVolume
  } = useTypingStore();

  const themes = [
    { id: 'carbon', name: 'Carbon Dark', desc: 'Minimalist charcoal with gold accent' },
    { id: 'sepia', name: 'Warm Paper (Sepia)', desc: 'Classic vintage book paper warmth' },
    { id: 'midnight', name: 'Midnight Blue', desc: 'Deep OLED dark with soft lavender' },
    { id: 'nord', name: 'Nordic Ice', desc: 'Cool arctic slate with ice blue' },
    { id: 'cyberpunk', name: 'Cyberpunk', desc: 'High-contrast neon pink and cyan' },
    { id: 'matrix', name: 'The Matrix', desc: 'Phosphor terminal green' },
    { id: 'glassmorphism', name: 'Glassmorphism', desc: 'Translucent frosted purple' }
  ];

  // Close on Escape key
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === 'Escape' && isOpen) {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-md">
        <motion.div
          initial={{ opacity: 0, scale: 0.95, y: 10 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.95, y: 10 }}
          className="glass-panel w-full max-w-2xl max-h-[90vh] overflow-y-auto p-6 md:p-8 flex flex-col gap-6 relative shadow-2xl border border-[var(--glass-border)] bg-[var(--card-bg)]"
        >
          {/* Header */}
          <div className="flex items-center justify-between pb-4 border-b border-[var(--glass-border)]">
            <div className="flex items-center gap-3">
              <div className="p-2.5 rounded-xl bg-[var(--main-color)] text-[var(--bg-color)]">
                <Sparkles size={20} />
              </div>
              <div>
                <h2 className="text-xl font-bold text-[var(--text-color)] font-sans">Experience & Reader Settings</h2>
                <p className="text-xs text-[var(--sub-color)]">Customize focus, book readability, sounds, and appearance</p>
              </div>
            </div>
            <button
              onClick={onClose}
              className="p-2 rounded-xl text-[var(--sub-color)] hover:text-[var(--text-color)] hover:bg-[rgba(255,255,255,0.05)] transition-all cursor-pointer"
            >
              <X size={20} />
            </button>
          </div>

          {/* Section 1: Zen & Focus Mode */}
          <div className="flex flex-col gap-3">
            <h3 className="text-sm font-bold uppercase tracking-wider text-[var(--main-color)] flex items-center gap-2">
              <Eye size={16} /> Focus & Zen Mode
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {/* Master Zen Mode Toggle */}
              <div 
                onClick={() => setZenMode(!zenMode)}
                className={`p-4 rounded-xl border cursor-pointer transition-all flex items-start gap-3 sm:col-span-2 ${
                  zenMode 
                    ? 'border-[var(--main-color)] bg-[rgba(226,183,20,0.08)]' 
                    : 'border-[var(--glass-border)] hover:bg-[rgba(255,255,255,0.02)]'
                }`}
              >
                <div className={`p-2 rounded-lg mt-0.5 ${zenMode ? 'bg-[var(--main-color)] text-[var(--bg-color)]' : 'bg-[rgba(255,255,255,0.04)] text-[var(--sub-color)]'}`}>
                  {zenMode ? <EyeOff size={18} /> : <Eye size={18} />}
                </div>
                <div className="flex-1">
                  <div className="flex items-center justify-between">
                    <span className="font-semibold text-sm text-[var(--text-color)]">Distraction-Free Zen Mode</span>
                    <span className={`text-xs font-mono px-2 py-0.5 rounded ${zenMode ? 'bg-[var(--main-color)] text-[var(--bg-color)] font-bold' : 'bg-[rgba(255,255,255,0.05)] text-[var(--sub-color)]'}`}>
                      {zenMode ? 'ACTIVE' : 'OFF'}
                    </span>
                  </div>
                  <p className="text-xs text-[var(--sub-color)] mt-1">
                    Hides the HUD, live speed, and timers while typing so you can immerse in the writing and reading flow.
                  </p>
                </div>
              </div>

              {/* Show Live WPM */}
              <label className="flex items-center justify-between p-3.5 rounded-xl border border-[var(--glass-border)] bg-[rgba(0,0,0,0.15)] cursor-pointer hover:bg-[rgba(255,255,255,0.02)] transition-all">
                <div className="flex items-center gap-2.5 text-xs text-[var(--text-color)] font-medium">
                  <Gauge size={15} className="text-[var(--main-color)]" />
                  <span>Show Live WPM</span>
                </div>
                <input
                  type="checkbox"
                  checked={showLiveWpm}
                  onChange={(e) => setShowLiveWpm(e.target.checked)}
                  className="accent-[var(--main-color)] w-4 h-4 cursor-pointer"
                />
              </label>

              {/* Show Live Accuracy */}
              <label className="flex items-center justify-between p-3.5 rounded-xl border border-[var(--glass-border)] bg-[rgba(0,0,0,0.15)] cursor-pointer hover:bg-[rgba(255,255,255,0.02)] transition-all">
                <div className="flex items-center gap-2.5 text-xs text-[var(--text-color)] font-medium">
                  <Percent size={15} className="text-[var(--main-color)]" />
                  <span>Show Live Accuracy</span>
                </div>
                <input
                  type="checkbox"
                  checked={showLiveAccuracy}
                  onChange={(e) => setShowLiveAccuracy(e.target.checked)}
                  className="accent-[var(--main-color)] w-4 h-4 cursor-pointer"
                />
              </label>

              {/* Show Timer / Clock */}
              <label className="flex items-center justify-between p-3.5 rounded-xl border border-[var(--glass-border)] bg-[rgba(0,0,0,0.15)] cursor-pointer hover:bg-[rgba(255,255,255,0.02)] transition-all sm:col-span-2">
                <div className="flex items-center gap-2.5 text-xs text-[var(--text-color)] font-medium">
                  <Clock size={15} className="text-[var(--main-color)]" />
                  <span>Show Timer & Elapsed Clock</span>
                </div>
                <input
                  type="checkbox"
                  checked={showTimer}
                  onChange={(e) => setShowTimer(e.target.checked)}
                  className="accent-[var(--main-color)] w-4 h-4 cursor-pointer"
                />
              </label>
            </div>
          </div>

          {/* Section 2: Typography & Book Formatting */}
          <div className="flex flex-col gap-3">
            <h3 className="text-sm font-bold uppercase tracking-wider text-[var(--main-color)] flex items-center gap-2">
              <Type size={16} /> Typography & Book Aesthetics
            </h3>
            
            {/* Font Family Selection */}
            <div className="flex flex-col gap-1.5">
              <span className="text-xs text-[var(--sub-color)] font-medium">Reading & Typing Typeface</span>
              <div className="grid grid-cols-3 gap-2">
                {[
                  { id: 'serif', name: 'Classic Serif', desc: 'Georgia / Book style', sample: 'Aa' },
                  { id: 'sans', name: 'Modern Sans', desc: 'Inter / Clean style', sample: 'Aa' },
                  { id: 'mono', name: 'Monospace', desc: 'Typewriter / Code', sample: 'Aa' }
                ].map((f) => (
                  <button
                    key={f.id}
                    onClick={() => setFontFamily(f.id)}
                    className={`p-3 rounded-xl border text-left transition-all cursor-pointer ${
                      fontFamily === f.id
                        ? 'border-[var(--main-color)] bg-[rgba(226,183,20,0.08)]'
                        : 'border-[var(--glass-border)] hover:bg-[rgba(255,255,255,0.02)]'
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <span className={`text-lg font-bold ${
                        f.id === 'serif' ? 'font-mode-serif' : f.id === 'sans' ? 'font-mode-sans' : 'font-mode-mono'
                      } text-[var(--text-color)]`}>{f.sample}</span>
                      {fontFamily === f.id && <span className="w-2 h-2 rounded-full bg-[var(--main-color)]" />}
                    </div>
                    <span className="text-xs font-semibold text-[var(--text-color)] block mt-1">{f.name}</span>
                    <span className="text-[10px] text-[var(--sub-color)] block">{f.desc}</span>
                  </button>
                ))}
              </div>
            </div>

            {/* Font Size Selection */}
            <div className="flex flex-col gap-1.5 mt-2">
              <span className="text-xs text-[var(--sub-color)] font-medium">Text Display Scale</span>
              <div className="grid grid-cols-4 gap-2">
                {[
                  { id: 'sm', label: 'Compact', size: 'text-lg' },
                  { id: 'base', label: 'Regular', size: 'text-xl' },
                  { id: 'lg', label: 'Book Large', size: 'text-2xl' },
                  { id: 'xl', label: 'Spacious', size: 'text-3xl' }
                ].map((s) => (
                  <button
                    key={s.id}
                    onClick={() => setFontSize(s.id)}
                    className={`py-2 px-3 rounded-xl border text-center transition-all cursor-pointer ${
                      fontSize === s.id
                        ? 'border-[var(--main-color)] bg-[var(--main-color)] text-[var(--bg-color)] font-bold'
                        : 'border-[var(--glass-border)] text-[var(--text-color)] hover:bg-[rgba(255,255,255,0.04)]'
                    }`}
                  >
                    <span className="text-xs block">{s.label}</span>
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Section 3: Tactile Audio / Sound Effects */}
          <div className="flex flex-col gap-3">
            <h3 className="text-sm font-bold uppercase tracking-wider text-[var(--main-color)] flex items-center gap-2">
              <Volume2 size={16} /> Keystroke Sound Effects
            </h3>
            <div className="p-4 rounded-xl border border-[var(--glass-border)] bg-[rgba(0,0,0,0.15)] flex flex-col gap-3">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2.5">
                  <div className={`p-2 rounded-lg ${soundEnabled ? 'text-[var(--main-color)] bg-[rgba(226,183,20,0.1)]' : 'text-[var(--sub-color)] bg-[rgba(255,255,255,0.03)]'}`}>
                    {soundEnabled ? <Volume2 size={18} /> : <VolumeX size={18} />}
                  </div>
                  <div>
                    <span className="text-xs font-semibold text-[var(--text-color)] block">Mechanical Typewriter Sound</span>
                    <span className="text-[10px] text-[var(--sub-color)]">Synthesized on-device clicks with zero latency</span>
                  </div>
                </div>
                <input
                  type="checkbox"
                  checked={soundEnabled}
                  onChange={(e) => {
                    setSoundEnabled(e.target.checked);
                    if (e.target.checked) soundFX.playKeyClick();
                  }}
                  className="accent-[var(--main-color)] w-4 h-4 cursor-pointer"
                />
              </div>

              {soundEnabled && (
                <div className="flex items-center gap-3 pt-2 border-t border-[var(--glass-border)]">
                  <span className="text-[10px] font-mono text-[var(--sub-color)] uppercase">Volume</span>
                  <input
                    type="range"
                    min="0.05"
                    max="1.0"
                    step="0.05"
                    value={soundVolume}
                    onChange={(e) => {
                      const v = parseFloat(e.target.value);
                      setSoundVolume(v);
                      soundFX.playKeyClick();
                    }}
                    className="flex-1 accent-[var(--main-color)] cursor-pointer"
                  />
                  <span className="text-xs font-mono text-[var(--main-color)] w-10 text-right">
                    {Math.round(soundVolume * 100)}%
                  </span>
                </div>
              )}
            </div>
          </div>

          {/* Section 4: Themes */}
          <div className="flex flex-col gap-3">
            <h3 className="text-sm font-bold uppercase tracking-wider text-[var(--main-color)] flex items-center gap-2">
              <Palette size={16} /> Color Themes
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {themes.map((t) => (
                <button
                  key={t.id}
                  onClick={() => setTheme(t.id)}
                  className={`p-3 rounded-xl border text-left flex items-center justify-between transition-all cursor-pointer ${
                    theme === t.id
                      ? 'border-[var(--main-color)] bg-[rgba(226,183,20,0.08)] shadow-sm'
                      : 'border-[var(--glass-border)] hover:bg-[rgba(255,255,255,0.02)]'
                  }`}
                >
                  <div>
                    <span className="text-xs font-bold text-[var(--text-color)] block">{t.name}</span>
                    <span className="text-[10px] text-[var(--sub-color)] block">{t.desc}</span>
                  </div>
                  {theme === t.id && (
                    <span className="w-2.5 h-2.5 rounded-full bg-[var(--main-color)] shadow-[0_0_8px_var(--main-color)]" />
                  )}
                </button>
              ))}
            </div>
          </div>

          {/* Footer Action */}
          <div className="pt-2 border-t border-[var(--glass-border)] flex justify-end">
            <button
              onClick={onClose}
              className="px-6 py-2.5 rounded-xl bg-[var(--main-color)] text-[var(--bg-color)] font-bold text-sm cursor-pointer shadow-md hover:shadow-lg transition-all"
            >
              Done
            </button>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
}
