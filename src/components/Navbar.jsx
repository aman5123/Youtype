import React from 'react';
import { motion } from 'framer-motion';
import { useTypingStore } from '../store/useTypingStore';
import { 
  Keyboard, 
  Clock, 
  Type, 
  BookOpen, 
  Settings, 
  Sparkles, 
  History, 
  Palette,
  Eye,
  EyeOff,
  Infinity as InfinityIcon
} from 'lucide-react';

export default function Navbar({ activeTab, setActiveTab, onOpenSettings }) {
  const { 
    theme, 
    setTheme, 
    mode, 
    setMode, 
    timeLimit, 
    setTimeLimit, 
    wordLimit, 
    setWordLimit,
    zenMode,
    toggleZenMode
  } = useTypingStore();

  const themes = [
    { id: 'carbon', name: 'Carbon' },
    { id: 'sepia', name: 'Warm Sepia' },
    { id: 'midnight', name: 'Midnight' },
    { id: 'nord', name: 'Nordic Ice' },
    { id: 'cyberpunk', name: 'Cyberpunk' },
    { id: 'matrix', name: 'The Matrix' },
    { id: 'glassmorphism', name: 'Glass' }
  ];

  return (
    <header className="w-full py-5 px-4 md:px-8 border-b border-[var(--glass-border)] bg-[rgba(10,10,10,0.25)] backdrop-blur-md sticky top-0 z-40">
      <div className="max-w-6xl mx-auto flex flex-col md:flex-row md:items-center md:justify-between gap-5">
        {/* Logo and Brand */}
        <div className="flex items-center gap-3 justify-center md:justify-start">
          <motion.div
            animate={{ rotate: [0, 8, -8, 0] }}
            transition={{ duration: 2, repeat: Infinity, repeatDelay: 6 }}
            className="p-2.5 rounded-xl bg-[var(--main-color)] text-[var(--bg-color)] shadow-md"
          >
            <Keyboard size={22} className="stroke-[2.5]" />
          </motion.div>
          <div>
            <h1 className="text-2xl font-bold tracking-wider m-0 flex items-center gap-1.5">
              <span className="text-[var(--text-color)] font-sans">you</span>
              <span className="text-[var(--main-color)] font-mono">type</span>
            </h1>
            <p className="text-[11px] text-[var(--sub-color)] font-medium -mt-1">
              book reading & typing sanctuary
            </p>
          </div>
        </div>

        {/* Tab & Mode Selector */}
        <div className="flex flex-wrap items-center justify-center gap-1.5 bg-[var(--glass-bg)] border border-[var(--glass-border)] p-1 rounded-xl shadow-md">
          <button
            onClick={() => { setActiveTab('practice'); }}
            className={`flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
              activeTab === 'practice' 
                ? 'bg-[var(--main-color)] text-[var(--bg-color)] shadow-md' 
                : 'text-[var(--text-color)] hover:bg-[rgba(255,255,255,0.05)]'
            }`}
          >
            <Keyboard size={15} />
            Practice
          </button>
          
          <button
            onClick={() => { setActiveTab('books'); }}
            className={`flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
              activeTab === 'books' 
                ? 'bg-[var(--main-color)] text-[var(--bg-color)] shadow-md' 
                : 'text-[var(--text-color)] hover:bg-[rgba(255,255,255,0.05)]'
            }`}
          >
            <BookOpen size={15} />
            Book Library
          </button>

          <button
            onClick={() => { setActiveTab('custom'); }}
            className={`flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
              activeTab === 'custom' 
                ? 'bg-[var(--main-color)] text-[var(--bg-color)] shadow-md' 
                : 'text-[var(--text-color)] hover:bg-[rgba(255,255,255,0.05)]'
            }`}
          >
            <Sparkles size={15} />
            Custom
          </button>

          <button
            onClick={() => { setActiveTab('stats'); }}
            className={`flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
              activeTab === 'stats' 
                ? 'bg-[var(--main-color)] text-[var(--bg-color)] shadow-md' 
                : 'text-[var(--text-color)] hover:bg-[rgba(255,255,255,0.05)]'
            }`}
          >
            <History size={15} />
            Telemetry
          </button>
        </div>

        {/* Theme, Zen & Settings Controls */}
        <div className="flex items-center justify-center gap-2">
          {/* Quick Zen Toggle */}
          <button
            onClick={toggleZenMode}
            className={`p-2 rounded-xl border text-xs font-semibold transition-all cursor-pointer flex items-center gap-1.5 ${
              zenMode
                ? 'border-[var(--main-color)] text-[var(--main-color)] bg-[rgba(226,183,20,0.1)]'
                : 'border-[var(--glass-border)] text-[var(--sub-color)] hover:text-[var(--text-color)] bg-[var(--glass-bg)]'
            }`}
            title="Toggle Focus / Zen Mode"
          >
            {zenMode ? <EyeOff size={15} /> : <Eye size={15} />}
            <span className="hidden sm:inline text-[11px]">{zenMode ? 'Zen ON' : 'Zen'}</span>
          </button>

          {/* Theme Dropdown */}
          <div className="relative group flex items-center gap-1.5 bg-[var(--glass-bg)] border border-[var(--glass-border)] px-2.5 py-1.5 rounded-xl text-xs text-[var(--text-color)] cursor-pointer hover:bg-[rgba(255,255,255,0.03)] transition-all">
            <Palette size={14} className="text-[var(--main-color)]" />
            <select
              value={theme}
              onChange={(e) => setTheme(e.target.value)}
              className="bg-transparent border-none outline-none font-medium cursor-pointer pr-4 appearance-none text-[var(--text-color)] text-xs"
            >
              {themes.map(t => (
                <option key={t.id} value={t.id} className="bg-[var(--bg-color)] text-[var(--text-color)]">
                  {t.name}
                </option>
              ))}
            </select>
            <div className="absolute right-2.5 pointer-events-none text-[var(--sub-color)] font-mono text-[8px]">▼</div>
          </div>

          {/* Experience Settings Button */}
          <button
            onClick={onOpenSettings}
            className="p-2 rounded-xl border border-[var(--glass-border)] bg-[var(--glass-bg)] text-[var(--sub-color)] hover:text-[var(--text-color)] hover:border-[var(--main-color)] transition-all cursor-pointer"
            title="Settings (Focus, Sound, Typography)"
          >
            <Settings size={16} />
          </button>
        </div>
      </div>

      {/* Dynamic Sub-Navbar for Config Options in Practice Mode */}
      {activeTab === 'practice' && (
        <motion.div 
          initial={{ opacity: 0, y: -8 }}
          animate={{ opacity: 1, y: 0 }}
          className="max-w-4xl mx-auto mt-4 flex flex-wrap items-center justify-center gap-4 text-xs text-[var(--sub-color)] bg-[rgba(0,0,0,0.12)] py-2 px-4 rounded-xl border border-[var(--glass-border)]"
        >
          {/* Main typing modes */}
          <div className="flex items-center gap-1 border-r border-[var(--glass-border)] pr-4 mr-1">
            <button
              onClick={() => setMode('book')}
              className={`flex items-center gap-1.5 px-2.5 py-1 rounded-lg transition-all cursor-pointer ${
                mode === 'book' ? 'text-[var(--main-color)] bg-[rgba(255,255,255,0.05)] font-semibold' : 'hover:text-[var(--text-color)]'
              }`}
            >
              <BookOpen size={13} /> Book
            </button>
            <button
              onClick={() => setMode('time')}
              className={`flex items-center gap-1.5 px-2.5 py-1 rounded-lg transition-all cursor-pointer ${
                mode === 'time' ? 'text-[var(--main-color)] bg-[rgba(255,255,255,0.05)] font-semibold' : 'hover:text-[var(--text-color)]'
              }`}
            >
              <Clock size={13} /> Time
            </button>
            <button
              onClick={() => setMode('words')}
              className={`flex items-center gap-1.5 px-2.5 py-1 rounded-lg transition-all cursor-pointer ${
                mode === 'words' ? 'text-[var(--main-color)] bg-[rgba(255,255,255,0.05)] font-semibold' : 'hover:text-[var(--text-color)]'
              }`}
            >
              <Type size={13} /> Words
            </button>
          </div>

          {/* Time Limit Sub-selector (including Untimed / Free Flow!) */}
          {mode === 'time' && (
            <motion.div 
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              className="flex items-center gap-2"
            >
              <span>Limit:</span>
              <button
                onClick={() => setTimeLimit(0)}
                className={`px-2 py-0.5 rounded-md font-mono transition-all text-xs flex items-center gap-1 cursor-pointer ${
                  timeLimit === 0 
                    ? 'text-[var(--main-color)] border border-[var(--main-color)] bg-[rgba(226,183,20,0.08)] font-bold' 
                    : 'hover:text-[var(--text-color)] hover:bg-[rgba(255,255,255,0.02)]'
                }`}
                title="No time limit - practice freely"
              >
                <InfinityIcon size={12} /> Free
              </button>
              {[15, 30, 60, 120].map((t) => (
                <button
                  key={t}
                  onClick={() => setTimeLimit(t)}
                  className={`px-2 py-0.5 rounded-md font-mono transition-all text-xs cursor-pointer ${
                    timeLimit === t 
                      ? 'text-[var(--main-color)] border border-[var(--main-color)] bg-[rgba(226,183,20,0.08)] font-bold' 
                      : 'hover:text-[var(--text-color)] hover:bg-[rgba(255,255,255,0.02)]'
                  }`}
                >
                  {t}s
                </button>
              ))}
            </motion.div>
          )}

          {/* Word Limit Sub-selector */}
          {mode === 'words' && (
            <motion.div 
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              className="flex items-center gap-2"
            >
              <span>Words:</span>
              {[10, 25, 50, 100].map((w) => (
                <button
                  key={w}
                  onClick={() => setWordLimit(w)}
                  className={`px-2 py-0.5 rounded-md font-mono transition-all text-xs cursor-pointer ${
                    wordLimit === w 
                      ? 'text-[var(--main-color)] border border-[var(--main-color)] bg-[rgba(226,183,20,0.08)] font-bold' 
                      : 'hover:text-[var(--text-color)] hover:bg-[rgba(255,255,255,0.02)]'
                  }`}
                >
                  {w}
                </button>
              ))}
            </motion.div>
          )}

          {/* Book Info display */}
          {mode === 'book' && (
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="text-xs text-[var(--main-color)] font-medium flex items-center gap-2"
            >
              <BookOpen size={12} />
              Book Reading & Typing Mode Active
            </motion.div>
          )}
        </motion.div>
      )}
    </header>
  );
}
