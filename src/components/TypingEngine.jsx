import React, { useRef, useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useTypingEngine } from '../hooks/useTypingEngine';
import { useTypingStore } from '../store/useTypingStore';
import { english200 } from '../utils/textGenerator';
import { 
  RotateCcw, 
  AlertCircle, 
  Sparkles, 
  BookOpen, 
  ChevronLeft, 
  ChevronRight, 
  Eye, 
  EyeOff, 
  Volume2, 
  VolumeX,
  Clock,
  Compass
} from 'lucide-react';
import confetti from 'canvas-confetti';

export default function TypingEngine({ onSessionComplete, onOpenSettings }) {
  const { 
    mode, 
    timeLimit, 
    wordLimit, 
    books, 
    currentBookId, 
    updateBookProgress,
    customCollections,
    selectedCollectionId,
    zenMode,
    toggleZenMode,
    showLiveWpm,
    showLiveAccuracy,
    showTimer,
    fontFamily,
    fontSize,
    soundEnabled,
    setSoundEnabled
  } = useTypingStore();

  const [isFocused, setIsFocused] = useState(true);
  const hiddenInputRef = useRef(null);
  const wordsContainerRef = useRef(null);
  const caretRef = useRef(null);

  // Determine target text based on active mode
  const getTargetText = () => {
    if (mode === 'book') {
      const activeBook = books.find(b => b.id === currentBookId);
      if (activeBook && activeBook.pages && activeBook.pages.length > 0) {
        return activeBook.pages[activeBook.currentPage] || '';
      }
      return 'No book text available. Please upload a book from the Library.';
    }
    
    if (mode === 'custom') {
      const activeCol = customCollections.find(c => c.id === selectedCollectionId);
      return activeCol ? activeCol.words : 'create some custom collections first';
    }

    // Default 'words' or 'time' mode generates common words
    const count = mode === 'words' ? wordLimit : (timeLimit === 0 ? 100 : 150);
    const generated = [];
    for (let i = 0; i < count; i++) {
      const idx = Math.floor(Math.random() * english200.length);
      generated.push(english200[idx]);
    }
    return generated.join(' ');
  };

  const [targetText, setTargetText] = useState('');

  // Update target text when modes or selections change
  useEffect(() => {
    try {
      setTargetText(getTargetText());
    } catch (e) {
      setTargetText("The quick brown fox jumps over the lazy dog.");
    }
  }, [mode, timeLimit, wordLimit, currentBookId, selectedCollectionId, books]);

  // Handle saving book progress or celebrate on complete
  const handleComplete = (sessionStats) => {
    if (mode === 'book') {
      const activeBook = books.find(b => b.id === currentBookId);
      if (activeBook) {
        const nextPageIndex = activeBook.currentPage + 1;
        if (nextPageIndex < activeBook.pages.length) {
          updateBookProgress(currentBookId, nextPageIndex);
        }
        
        // Celebration confetti on book page completion
        confetti({
          particleCount: 110,
          spread: 75,
          origin: { y: 0.6 }
        });
      }
    } else {
      confetti({
        particleCount: 80,
        spread: 60,
        origin: { y: 0.6 }
      });
    }

    onSessionComplete(sessionStats);
  };

  const {
    targetWords,
    paragraphs,
    wordMeta,
    typedWords,
    currentWordIndex,
    inputVal,
    isRunning,
    isCompleted,
    timeLeft,
    elapsedTime,
    wpm,
    rawWpm,
    accuracy,
    handleInputChange,
    handleKeyDown,
    resetEngine
  } = useTypingEngine({
    targetText,
    mode,
    timeLimit,
    wordLimit,
    onComplete: handleComplete
  });

  // Focus hidden input on render & container click
  useEffect(() => {
    if (isFocused && hiddenInputRef.current) {
      hiddenInputRef.current.focus();
    }
  }, [isFocused]);

  // Caret positioning logic
  useEffect(() => {
    if (isCompleted || !wordsContainerRef.current || !caretRef.current) return;

    const caret = caretRef.current;
    const activeWordTyped = typedWords[currentWordIndex] || '';
    const charIndex = activeWordTyped.length;
    const targetWord = targetWords[currentWordIndex] || '';

    let activeCharEl = null;

    if (charIndex < targetWord.length) {
      activeCharEl = document.getElementById(`char-${currentWordIndex}-${charIndex}`);
    } else {
      activeCharEl = document.getElementById(`char-${currentWordIndex}-${charIndex - 1}`);
    }

    if (activeCharEl && wordsContainerRef.current) {
      const containerRect = wordsContainerRef.current.getBoundingClientRect();
      const charRect = activeCharEl.getBoundingClientRect();
      
      const leftOffset = charRect.left - containerRect.left;
      const topOffset = charRect.top - containerRect.top + wordsContainerRef.current.scrollTop;

      if (charIndex < targetWord.length) {
        caret.style.left = `${leftOffset}px`;
      } else {
        caret.style.left = `${leftOffset + charRect.width}px`;
      }
      caret.style.top = `${topOffset + 4}px`;
      caret.style.height = `${charRect.height - 8}px`;
    }
  }, [inputVal, currentWordIndex, typedWords, targetWords, isCompleted]);

  // Centered auto-scroll keeping the active word comfortably in view
  useEffect(() => {
    if (isCompleted || !wordsContainerRef.current) return;
    const activeWordEl = document.getElementById(`word-${currentWordIndex}`);
    if (activeWordEl && wordsContainerRef.current) {
      const container = wordsContainerRef.current;
      const containerHeight = container.clientHeight;
      const wordOffsetTop = activeWordEl.offsetTop;

      // Center the active line inside the container
      const targetScroll = Math.max(0, wordOffsetTop - containerHeight / 2 + 30);
      
      container.scrollTo({
        top: targetScroll,
        behavior: 'smooth'
      });
    }
  }, [currentWordIndex, isCompleted]);

  // Restart handler
  const handleRestart = () => {
    resetEngine();
    if (hiddenInputRef.current) {
      hiddenInputRef.current.focus();
    }
    setIsFocused(true);
  };

  // Keyboard shortcut listener (Tab resets, Escape or Ctrl+Z toggles Zen)
  useEffect(() => {
    const handleGlobalKeyDown = (e) => {
      if (e.key === 'Tab') {
        e.preventDefault();
        handleRestart();
      } else if (e.key === 'z' && (e.ctrlKey || e.metaKey)) {
        e.preventDefault();
        toggleZenMode();
      }
    };
    window.addEventListener('keydown', handleGlobalKeyDown);
    return () => window.removeEventListener('keydown', handleGlobalKeyDown);
  }, [targetText]);

  // Active book details
  const activeBook = mode === 'book' ? books.find(b => b.id === currentBookId) : null;
  const isTimedMode = mode === 'time' && timeLimit > 0;

  // Font family and size classes
  const fontModeClass = 
    fontFamily === 'serif' ? 'font-mode-serif' :
    fontFamily === 'sans' ? 'font-mode-sans' : 'font-mode-mono';

  const fontSizeClass =
    fontSize === 'sm' ? 'text-lg leading-relaxed' :
    fontSize === 'base' ? 'text-xl leading-relaxed' :
    fontSize === 'xl' ? 'text-3xl leading-loose' : 'text-2xl leading-loose';

  return (
    <div className="w-full max-w-4xl mx-auto flex flex-col gap-5 py-4 px-2 sm:px-4">
      
      {/* Live HUD Dashboard - Hidden in Zen Mode when typing */}
      <AnimatePresence>
        {(!zenMode || !isRunning) && (
          <motion.div 
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className="flex flex-wrap items-center justify-between gap-4 px-6 py-3.5 rounded-2xl bg-[rgba(20,20,20,0.35)] border border-[var(--glass-border)] text-sm backdrop-blur-md shadow-sm"
          >
            {/* Stats Metrics */}
            <div className="flex items-center gap-6">
              {showTimer && (
                <div className="flex flex-col">
                  <span className="text-[var(--sub-color)] text-[10px] font-semibold uppercase tracking-wider flex items-center gap-1">
                    <Clock size={11} /> {isTimedMode ? 'Time Left' : 'Elapsed'}
                  </span>
                  <span className="text-2xl font-mono text-[var(--main-color)] font-bold">
                    {isTimedMode ? `${timeLeft}s` : `${elapsedTime}s`}
                  </span>
                </div>
              )}

              {showLiveWpm && (
                <div className="flex flex-col">
                  <span className="text-[var(--sub-color)] text-[10px] font-semibold uppercase tracking-wider">
                    Speed
                  </span>
                  <div className="flex items-baseline gap-1">
                    <span className="text-2xl font-mono text-[var(--text-color)] font-bold">{wpm}</span>
                    <span className="text-[10px] text-[var(--sub-color)] font-mono">wpm</span>
                  </div>
                </div>
              )}

              {showLiveAccuracy && (
                <div className="flex flex-col">
                  <span className="text-[var(--sub-color)] text-[10px] font-semibold uppercase tracking-wider">
                    Accuracy
                  </span>
                  <span className="text-2xl font-mono text-[var(--text-color)] font-bold">{accuracy}%</span>
                </div>
              )}

              {/* Untimed Mode Indicator badge */}
              {!isTimedMode && mode === 'time' && (
                <div className="hidden sm:flex items-center gap-1 text-[11px] text-[var(--sub-color)] bg-[rgba(255,255,255,0.03)] px-2.5 py-1 rounded-lg border border-[var(--glass-border)]">
                  <Compass size={12} className="text-[var(--main-color)]" />
                  <span>Free Flow Mode</span>
                </div>
              )}
            </div>

            {/* Book Navigation or Zen Mode Toggle Button */}
            <div className="flex items-center gap-2.5">
              {mode === 'book' && activeBook && (
                <div className="flex items-center gap-2 bg-[rgba(255,255,255,0.03)] px-3 py-1.5 rounded-xl border border-[var(--glass-border)] text-xs">
                  <BookOpen size={13} className="text-[var(--main-color)]" />
                  <span className="font-medium text-[var(--text-color)] truncate max-w-[150px] sm:max-w-[200px]">
                    {activeBook.title}
                  </span>
                  <span className="text-[10px] text-[var(--sub-color)] font-mono ml-1">
                    Page {activeBook.currentPage + 1}/{activeBook.pages.length}
                  </span>
                </div>
              )}

              {/* Zen Mode Button */}
              <button
                onClick={toggleZenMode}
                className={`p-2 rounded-xl border transition-all cursor-pointer ${
                  zenMode 
                    ? 'border-[var(--main-color)] text-[var(--main-color)] bg-[rgba(226,183,20,0.08)]' 
                    : 'border-[var(--glass-border)] text-[var(--sub-color)] hover:text-[var(--text-color)] hover:bg-[rgba(255,255,255,0.04)]'
                }`}
                title="Toggle Zen Mode (Ctrl+Z)"
              >
                {zenMode ? <EyeOff size={16} /> : <Eye size={16} />}
              </button>

              {/* Sound Toggle Button */}
              <button
                onClick={() => setSoundEnabled(!soundEnabled)}
                className={`p-2 rounded-xl border transition-all cursor-pointer ${
                  soundEnabled 
                    ? 'border-[var(--main-color)] text-[var(--main-color)] bg-[rgba(226,183,20,0.08)]' 
                    : 'border-[var(--glass-border)] text-[var(--sub-color)] hover:text-[var(--text-color)] hover:bg-[rgba(255,255,255,0.04)]'
                }`}
                title="Toggle Keystroke Sound"
              >
                {soundEnabled ? <Volume2 size={16} /> : <VolumeX size={16} />}
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Typing & Book Reading Workspace */}
      <div 
        onClick={() => { 
          setIsFocused(true); 
          if (hiddenInputRef.current) hiddenInputRef.current.focus();
        }}
        className="relative min-h-[340px] max-h-[500px] p-6 sm:p-10 rounded-3xl bg-[var(--glass-bg)] border border-[var(--glass-border)] backdrop-blur-md cursor-text overflow-hidden transition-all duration-300 shadow-xl flex flex-col"
      >
        {/* Unfocused Blur Overlay */}
        <AnimatePresence>
          {!isFocused && !isCompleted && (
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="absolute inset-0 bg-[rgba(10,10,10,0.85)] backdrop-blur-sm z-30 flex flex-col items-center justify-center gap-3 cursor-pointer text-center p-6"
            >
              <AlertCircle size={32} className="text-[var(--main-color)] animate-bounce" />
              <p className="text-[var(--text-color)] font-semibold text-lg font-sans">Paused (Out of Focus)</p>
              <p className="text-[var(--sub-color)] text-xs max-w-xs">
                Click anywhere or press any key to resume reading and typing...
              </p>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Hidden Input field mapping keys */}
        <input
          ref={hiddenInputRef}
          type="text"
          value={inputVal}
          onChange={handleInputChange}
          onKeyDown={handleKeyDown}
          onBlur={() => setIsFocused(false)}
          onFocus={() => setIsFocused(true)}
          className="absolute -top-40 opacity-0 pointer-events-none"
          autoComplete="off"
          autoCapitalize="off"
          spellCheck="false"
        />

        {/* Typing Characters & Paragraphs Display */}
        {!isCompleted && (
          <div 
            ref={wordsContainerRef}
            className={`word-container relative flex-1 overflow-y-auto pr-2 select-none ${fontModeClass} ${fontSizeClass}`}
          >
            {/* Smooth Caret Cursor */}
            <div ref={caretRef} className="caret-cursor caret-pulse-anim" />

            {/* Paragraph-by-Paragraph Render */}
            {paragraphs.map((paraWords, pIdx) => {
              // Find starting index of this paragraph in flatWords
              let startIndex = 0;
              for (let i = 0; i < pIdx; i++) {
                startIndex += paragraphs[i].length;
              }

              return (
                <div 
                  key={pIdx} 
                  className="paragraph mb-8 flex flex-wrap items-baseline transition-opacity duration-200"
                >
                  {paraWords.map((word, wInPara) => {
                    const globalIdx = startIndex + wInPara;
                    const typedWord = typedWords[globalIdx] || '';
                    const isCurrent = globalIdx === currentWordIndex;
                    const hasTypo = typedWord !== word.slice(0, typedWord.length);
                    const extraChars = typedWord.slice(word.length).split('');
                    const isPast = globalIdx < currentWordIndex;

                    return (
                      <div 
                        key={globalIdx} 
                        id={`word-${globalIdx}`}
                        className={`word mr-3.5 my-1 inline-flex relative rounded-md transition-all duration-100 ${
                          isCurrent ? 'bg-[rgba(255,255,255,0.04)] px-1' : ''
                        } ${
                          isPast && hasTypo ? 'border-b-2 border-dotted border-[var(--error-color)]' : ''
                        }`}
                      >
                        {/* Standard characters */}
                        {word.split('').map((char, cIdx) => {
                          let charTyped = typedWord[cIdx];
                          let status = 'char-untyped';

                          if (charTyped !== undefined) {
                            status = charTyped === char ? 'char-correct' : 'char-incorrect';
                          }

                          return (
                            <span 
                              key={cIdx} 
                              id={`char-${globalIdx}-${cIdx}`}
                              className={status}
                            >
                              {char}
                            </span>
                          );
                        })}

                        {/* Extra characters typed beyond target word */}
                        {extraChars.map((char, eIdx) => {
                          const cIdx = word.length + eIdx;
                          return (
                            <span 
                              key={cIdx} 
                              id={`char-${globalIdx}-${cIdx}`}
                              className="char-extra char-incorrect"
                            >
                              {char}
                            </span>
                          );
                        })}
                      </div>
                    );
                  })}
                </div>
              );
            })}
          </div>
        )}

        {/* Completion Celebration Display */}
        {isCompleted && (
          <div className="flex flex-col items-center justify-center py-12 text-center my-auto">
            <Sparkles className="text-[var(--main-color)] animate-spin-slow mb-3" size={36} />
            <h3 className="text-2xl font-bold text-[var(--text-color)] font-sans">
              {mode === 'book' ? 'Chapter / Page Finished!' : 'Typing Session Completed!'}
            </h3>
            <p className="text-[var(--sub-color)] text-sm mt-1 mb-4">
              Analyzing telemetric accuracy and speed...
            </p>
          </div>
        )}
      </div>

      {/* Control Buttons & Book Page Stepper */}
      <div className="flex flex-wrap items-center justify-between gap-4 pt-1">
        {/* Book Page Controls (if in book mode) */}
        {mode === 'book' && activeBook ? (
          <div className="flex items-center gap-2">
            <button
              onClick={() => {
                if (activeBook.currentPage > 0) {
                  updateBookProgress(currentBookId, activeBook.currentPage - 1);
                  handleRestart();
                }
              }}
              disabled={activeBook.currentPage <= 0}
              className={`flex items-center gap-1 px-3 py-2 rounded-xl border text-xs font-semibold transition-all cursor-pointer ${
                activeBook.currentPage > 0
                  ? 'border-[var(--glass-border)] text-[var(--text-color)] hover:bg-[rgba(255,255,255,0.05)]'
                  : 'opacity-40 border-transparent cursor-not-allowed'
              }`}
            >
              <ChevronLeft size={14} /> Previous Page
            </button>

            <span className="text-xs font-mono text-[var(--sub-color)] px-2">
              {activeBook.currentPage + 1} / {activeBook.pages.length}
            </span>

            <button
              onClick={() => {
                if (activeBook.currentPage < activeBook.pages.length - 1) {
                  updateBookProgress(currentBookId, activeBook.currentPage + 1);
                  handleRestart();
                }
              }}
              disabled={activeBook.currentPage >= activeBook.pages.length - 1}
              className={`flex items-center gap-1 px-3 py-2 rounded-xl border text-xs font-semibold transition-all cursor-pointer ${
                activeBook.currentPage < activeBook.pages.length - 1
                  ? 'border-[var(--glass-border)] text-[var(--text-color)] hover:bg-[rgba(255,255,255,0.05)]'
                  : 'opacity-40 border-transparent cursor-not-allowed'
              }`}
            >
              Next Page <ChevronRight size={14} />
            </button>
          </div>
        ) : <div />}

        {/* Reset & Settings Buttons */}
        <div className="flex items-center gap-3">
          <button
            onClick={handleRestart}
            className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[var(--glass-bg)] border border-[var(--glass-border)] text-xs font-semibold text-[var(--text-color)] hover:text-[var(--main-color)] transition-all glow-on-hover hover:-translate-y-0.5 cursor-pointer shadow-md"
          >
            <RotateCcw size={14} />
            Restart Practice <kbd className="text-[9px] ml-1 opacity-60 bg-[var(--bg-color)] px-1.5 py-0.5 rounded border border-[var(--glass-border)] font-mono">Tab</kbd>
          </button>
        </div>
      </div>
    </div>
  );
}
