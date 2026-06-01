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
  Palette
} from 'lucide-react';

export default function Navbar({ activeTab, setActiveTab }) {
  const { 
    theme, 
    setTheme, 
    mode, 
    setMode, 
    timeLimit, 
    setTimeLimit, 
    wordLimit, 
    setWordLimit 
  } = useTypingStore();

  const themes = [
    { id: 'carbon', name: 'Carbon' },
    { id: 'glassmorphism', name: 'Glassmorphism' },
    { id: 'nord', name: 'Nordic Ice' },
    { id: 'cyberpunk', name: 'Cyberpunk' },
    { id: 'matrix', name: 'The Matrix' }
  ];

  return (
    <header className="w-full py-6 px-4 md:px-8 border-b border-[var(--glass-border)] bg-[rgba(10,10,10,0.2)] backdrop-blur-md sticky top-0 z-50">
      <div className="max-w-6xl mx-auto flex flex-col md:flex-row md:items-center md:justify-between gap-6">
        {/* Logo and Brand */}
        <div className="flex items-center gap-3 justify-center md:justify-start">
          <motion.div
            animate={{ rotate: [0, 10, -10, 0] }}
            transition={{ duration: 1.5, repeat: Infinity, repeatDelay: 5 }}
            className="p-2.5 rounded-xl bg-[var(--main-color)] text-[var(--bg-color)] shadow-md"
          >
            <Keyboard size={24} className="stroke-[2.5]" />
          </motion.div>
          <div>
            <h1 className="text-2xl font-bold tracking-wider m-0 flex items-center gap-2">
              <span className="text-[var(--text-color)] font-sans">you</span>
              <span className="text-[var(--main-color)] font-mono">type</span>
            </h1>
            <p className="text-xs text-[var(--sub-color)] font-medium -mt-1">
              minimal & premium typing sandbox
            </p>
          </div>
        </div>

        {/* Tab & Mode Selector */}
        <div className="flex flex-wrap items-center justify-center gap-2 bg-[var(--glass-bg)] border border-[var(--glass-border)] p-1 rounded-xl shadow-lg">
          <button
            onClick={() => { setActiveTab('practice'); }}
            className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-all ${
              activeTab === 'practice' 
                ? 'bg-[var(--main-color)] text-[var(--bg-color)] shadow-md' 
                : 'text-[var(--text-color)] hover:bg-[rgba(255,255,255,0.05)]'
            }`}
          >
            <Keyboard size={16} />
            Practice
          </button>
          
          <button
            onClick={() => { setActiveTab('books'); }}
            className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-all ${
              activeTab === 'books' 
                ? 'bg-[var(--main-color)] text-[var(--bg-color)] shadow-md' 
                : 'text-[var(--text-color)] hover:bg-[rgba(255,255,255,0.05)]'
            }`}
          >
            <BookOpen size={16} />
            Library
          </button>

          <button
            onClick={() => { setActiveTab('custom'); }}
            className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-all ${
              activeTab === 'custom' 
                ? 'bg-[var(--main-color)] text-[var(--bg-color)] shadow-md' 
                : 'text-[var(--text-color)] hover:bg-[rgba(255,255,255,0.05)]'
            }`}
          >
            <Sparkles size={16} />
            Custom
          </button>

          <button
            onClick={() => { setActiveTab('stats'); }}
            className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-all ${
              activeTab === 'stats' 
                ? 'bg-[var(--main-color)] text-[var(--bg-color)] shadow-md' 
                : 'text-[var(--text-color)] hover:bg-[rgba(255,255,255,0.05)]'
            }`}
          >
            <History size={16} />
            Telemetry
          </button>
        </div>

        {/* Theme and Mode Controls */}
        <div className="flex items-center justify-center gap-4">
          {/* Theme Dropdown */}
          <div className="relative group flex items-center gap-2 bg-[var(--glass-bg)] border border-[var(--glass-border)] px-3 py-2 rounded-xl text-xs text-[var(--text-color)] cursor-pointer hover:bg-[rgba(255,255,255,0.03)] transition-all">
            <Palette size={14} className="text-[var(--main-color)]" />
            <select
              value={theme}
              onChange={(e) => setTheme(e.target.value)}
              className="bg-transparent border-none outline-none font-medium cursor-pointer pr-4 appearance-none text-[var(--text-color)]"
            >
              {themes.map(t => (
                <option key={t.id} value={t.id} className="bg-[var(--bg-color)] text-[var(--text-color)]">
                  {t.name}
                </option>
              ))}
            </select>
            <div className="absolute right-3 pointer-events-none text-[var(--sub-color)] font-mono text-[8px]">▼</div>
          </div>
        </div>
      </div>

      {/* Dynamic Sub-Navbar for Config Options in Practice Mode */}
      {activeTab === 'practice' && (
        <motion.div 
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          className="max-w-4xl mx-auto mt-6 flex flex-wrap items-center justify-center gap-6 text-sm text-[var(--sub-color)] bg-[rgba(0,0,0,0.1)] py-2.5 px-4 rounded-xl border border-[var(--glass-border)]"
        >
          {/* Main typing modes */}
          <div className="flex items-center gap-1.5 border-r border-[var(--glass-border)] pr-6 mr-2">
            <button
              onClick={() => setMode('time')}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg transition-all ${
                mode === 'time' ? 'text-[var(--main-color)] bg-[rgba(255,255,255,0.04)] font-semibold' : 'hover:text-[var(--text-color)]'
              }`}
            >
              <Clock size={14} /> Time
            </button>
            <button
              onClick={() => setMode('words')}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg transition-all ${
                mode === 'words' ? 'text-[var(--main-color)] bg-[rgba(255,255,255,0.04)] font-semibold' : 'hover:text-[var(--text-color)]'
              }`}
            >
              <Type size={14} /> Words
            </button>
          </div>

          {/* Time Limit Sub-selector */}
          {mode === 'time' && (
            <motion.div 
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              className="flex items-center gap-3"
            >
              <span>Limit:</span>
              {[15, 30, 60, 120].map((t) => (
                <button
                  key={t}
                  onClick={() => setTimeLimit(t)}
                  className={`px-2.5 py-1 rounded-md font-mono transition-all text-xs ${
                    timeLimit === t 
                      ? 'text-[var(--main-color)] border border-[var(--main-color)] bg-[rgba(226,183,20,0.05)]' 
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
              className="flex items-center gap-3"
            >
              <span>Target:</span>
              {[10, 25, 50, 100].map((w) => (
                <button
                  key={w}
                  onClick={() => setWordLimit(w)}
                  className={`px-2.5 py-1 rounded-md font-mono transition-all text-xs ${
                    wordLimit === w 
                      ? 'text-[var(--main-color)] border border-[var(--main-color)] bg-[rgba(226,183,20,0.05)]' 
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
              <BookOpen size={13} />
              Book Practice Mode Active (Browse books in "Library" tab)
            </motion.div>
          )}

          {/* Custom Info display */}
          {mode === 'custom' && (
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="text-xs text-[var(--main-color)] font-medium flex items-center gap-2"
            >
              <Sparkles size={13} />
              Custom Collection Mode Active (Configure in "Custom" tab)
            </motion.div>
          )}
        </motion.div>
      )}
    </header>
  );
}
