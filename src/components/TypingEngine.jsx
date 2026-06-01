import React, { useRef, useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useTypingEngine } from '../hooks/useTypingEngine';
import { useTypingStore } from '../store/useTypingStore';
import { english200 } from '../utils/textGenerator';
import { RotateCcw, AlertCircle, Sparkles, BookOpen } from 'lucide-react';
import confetti from 'canvas-confetti';

export default function TypingEngine({ onSessionComplete }) {
  const { 
    mode, 
    timeLimit, 
    wordLimit, 
    books, 
    currentBookId, 
    updateBookProgress,
    customCollections,
    selectedCollectionId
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
      return 'No book text available. Please upload a book.';
    }
    
    if (mode === 'custom') {
      const activeCol = customCollections.find(c => c.id === selectedCollectionId);
      return activeCol ? activeCol.words : 'create some custom collections first';
    }

    // Default 'words' or 'time' mode generates common words
    const wordCount = mode === 'words' ? wordLimit : 150; // time mode needs long stream of words
    const generated = [];
    for (let i = 0; i < wordCount; i++) {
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
      // Handle require fallback if not initialized in execution order
      setTargetText("the quick brown fox jumps over the lazy dog practicing keys to improve speed and consistency");
    }
  }, [mode, timeLimit, wordLimit, currentBookId, selectedCollectionId, books]);

  // Handle saving book progress or celebrate on complete
  const handleComplete = (sessionStats) => {
    if (mode === 'book') {
      const activeBook = books.find(b => b.id === currentBookId);
      if (activeBook) {
        const nextPageIndex = activeBook.currentPage + 1;
        updateBookProgress(currentBookId, nextPageIndex);
        
        // Trigger confetti celebration on book page completion!
        confetti({
          particleCount: 100,
          spread: 70,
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
    
    // Find coordinates of the current character
    const activeWordTyped = typedWords[currentWordIndex] || '';
    const charIndex = activeWordTyped.length;
    const targetWord = targetWords[currentWordIndex] || '';

    let activeCharEl = null;

    if (charIndex < targetWord.length) {
      // Normal caret at an untyped character
      activeCharEl = document.getElementById(`char-${currentWordIndex}-${charIndex}`);
    } else {
      // Caret is past the word (or typing extra character)
      // Find the last typed character element
      activeCharEl = document.getElementById(`char-${currentWordIndex}-${charIndex - 1}`);
    }

    if (activeCharEl && wordsContainerRef.current) {
      const containerRect = wordsContainerRef.current.getBoundingClientRect();
      const charRect = activeCharEl.getBoundingClientRect();
      
      const leftOffset = charRect.left - containerRect.left;
      const topOffset = charRect.top - containerRect.top;

      // Position caret
      if (charIndex < targetWord.length) {
        caret.style.left = `${leftOffset}px`;
      } else {
        // Position caret after the last character
        caret.style.left = `${leftOffset + charRect.width}px`;
      }
      caret.style.top = `${topOffset + 4}px`;
      caret.style.height = `${charRect.height - 8}px`;
    }
  }, [inputVal, currentWordIndex, typedWords, targetWords, isCompleted]);

  // Automatic scrolling container adjustment to keep active word visible
  useEffect(() => {
    if (isCompleted || !wordsContainerRef.current) return;
    const activeWordEl = document.getElementById(`word-${currentWordIndex}`);
    if (activeWordEl) {
      const container = wordsContainerRef.current;
      const wordOffsetTop = activeWordEl.offsetTop;
      
      // If the word flows beyond the center line of our container view, scroll it!
      if (wordOffsetTop > container.scrollTop + 80) {
        container.scrollTo({
          top: wordOffsetTop - 40,
          behavior: 'smooth'
        });
      } else if (wordOffsetTop < container.scrollTop) {
        container.scrollTo({
          top: wordOffsetTop,
          behavior: 'smooth'
        });
      }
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

  // Keyboard shortcut listener (Tab resets the test)
  useEffect(() => {
    const handleGlobalKeyDown = (e) => {
      if (e.key === 'Tab') {
        e.preventDefault();
        handleRestart();
      }
    };
    window.addEventListener('keydown', handleGlobalKeyDown);
    return () => window.removeEventListener('keydown', handleGlobalKeyDown);
  }, [targetText]);

  // Display book stats if active
  const activeBook = mode === 'book' ? books.find(b => b.id === currentBookId) : null;

  return (
    <div className="w-full max-w-4xl mx-auto flex flex-col gap-6 py-6 px-4">
      {/* Live HUD Dashboard */}
      <div className="flex items-center justify-between px-6 py-3 rounded-2xl bg-[rgba(20,20,20,0.3)] border border-[var(--glass-border)] text-sm">
        <div className="flex items-center gap-6">
          {mode === 'time' && (
            <div className="flex flex-col">
              <span className="text-[var(--sub-color)] text-xs font-semibold uppercase tracking-wider">Time Remaining</span>
              <span className="text-3xl font-mono text-[var(--main-color)] font-bold">{timeLeft}s</span>
            </div>
          )}
          {mode !== 'time' && (
            <div className="flex flex-col">
              <span className="text-[var(--sub-color)] text-xs font-semibold uppercase tracking-wider">Elapsed Time</span>
              <span className="text-3xl font-mono text-[var(--main-color)] font-bold">{elapsedTime}s</span>
            </div>
          )}
          
          <div className="flex flex-col">
            <span className="text-[var(--sub-color)] text-xs font-semibold uppercase tracking-wider">Live WPM</span>
            <span className="text-3xl font-mono text-[var(--text-color)] font-bold">{wpm}</span>
          </div>

          <div className="flex flex-col">
            <span className="text-[var(--sub-color)] text-xs font-semibold uppercase tracking-wider">Accuracy</span>
            <span className="text-3xl font-mono text-[var(--text-color)] font-bold">{accuracy}%</span>
          </div>
        </div>

        {mode === 'book' && activeBook && (
          <div className="flex items-center gap-2 bg-[rgba(255,255,255,0.03)] px-4 py-2 rounded-xl border border-[var(--glass-border)] text-xs">
            <BookOpen size={14} className="text-[var(--main-color)]" />
            <span className="font-medium text-[var(--text-color)] truncate max-w-[200px]">
              {activeBook.title} — Page {activeBook.currentPage + 1}/{activeBook.pages.length}
            </span>
          </div>
        )}
      </div>

      {/* Typing Workspace */}
      <div 
        onClick={() => { 
          setIsFocused(true); 
          if (hiddenInputRef.current) hiddenInputRef.current.focus();
        }}
        className="relative min-h-[160px] p-6 rounded-3xl bg-[var(--glass-bg)] border border-[var(--glass-border)] backdrop-blur-md cursor-text overflow-hidden transition-all duration-300"
      >
        {/* Unfocused Blur Overlay */}
        <AnimatePresence>
          {!isFocused && !isCompleted && (
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="absolute inset-0 bg-[rgba(10,10,10,0.85)] backdrop-blur-sm z-30 flex flex-col items-center justify-center gap-3 cursor-pointer text-center"
            >
              <AlertCircle size={28} className="text-[var(--main-color)] animate-bounce" />
              <p className="text-[var(--text-color)] font-medium text-lg">Out of Focus</p>
              <p className="text-[var(--sub-color)] text-xs">Click here or press any key to resume typing...</p>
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

        {/* Typing Characters Board */}
        {!isCompleted && (
          <div 
            ref={wordsContainerRef}
            className="word-container flex flex-wrap text-2xl leading-relaxed select-none relative h-[140px] overflow-hidden content-start"
          >
            {/* Smooth Caret Cursor */}
            <div ref={caretRef} className="caret-cursor caret-pulse-anim" />

            {/* Render Target Words */}
            {targetWords.map((word, wIdx) => {
              const typedWord = typedWords[wIdx] || '';
              const isCurrent = wIdx === currentWordIndex;
              const hasTypo = typedWord !== word.slice(0, typedWord.length);

              // Rendered extra character blocks
              const extraChars = typedWord.slice(word.length).split('');

              return (
                <div 
                  key={wIdx} 
                  id={`word-${wIdx}`}
                  className={`word mr-4 my-1.5 flex relative rounded-md transition-all duration-100 ${
                    isCurrent ? 'bg-[rgba(255,255,255,0.02)] px-1' : ''
                  } ${
                    wIdx < currentWordIndex && hasTypo ? 'border-b border-dashed border-[var(--error-color)]' : ''
                  }`}
                >
                  {/* Standard letters rendering */}
                  {word.split('').map((char, cIdx) => {
                    let charTyped = typedWord[cIdx];
                    let status = 'char-untyped';

                    if (charTyped !== undefined) {
                      status = charTyped === char ? 'char-correct' : 'char-incorrect';
                    }

                    return (
                      <span 
                        key={cIdx} 
                        id={`char-${wIdx}-${cIdx}`}
                        className={status}
                      >
                        {char}
                      </span>
                    );
                  })}

                  {/* Extra letters rendering */}
                  {extraChars.map((char, eIdx) => {
                    const cIdx = word.length + eIdx;
                    return (
                      <span 
                        key={cIdx} 
                        id={`char-${wIdx}-${cIdx}`}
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
        )}

        {isCompleted && (
          <div className="flex flex-col items-center justify-center py-6 text-center">
            <Sparkles className="text-[var(--main-color)] animate-spin-slow mb-3" size={32} />
            <h3 className="text-xl font-semibold text-[var(--text-color)]">Typing Session Completed!</h3>
            <p className="text-[var(--sub-color)] text-sm mt-1 mb-4">Generating telemetric stats...</p>
          </div>
        )}
      </div>

      {/* Control Buttons */}
      <div className="flex items-center justify-center gap-4">
        <button
          onClick={handleRestart}
          className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[var(--glass-bg)] border border-[var(--glass-border)] text-sm font-semibold text-[var(--text-color)] hover:text-[var(--main-color)] transition-all glow-on-hover hover:-translate-y-0.5 cursor-pointer shadow-md"
        >
          <RotateCcw size={16} />
          Reset Practice <kbd className="text-[8px] ml-1.5 opacity-50 bg-[var(--bg-color)] px-1.5 py-0.5 rounded border border-[var(--glass-border)]">Tab</kbd>
        </button>
      </div>
    </div>
  );
}
