import { useState, useEffect, useRef, useCallback } from 'react';
import { calculateStats } from '../utils/statsCalculator';
import { soundFX } from '../utils/soundEffects';

export function useTypingEngine({
  targetText,
  mode,
  timeLimit = 0,
  wordLimit = 50,
  onComplete
}) {
  const [inputVal, setInputVal] = useState('');
  const [typedWords, setTypedWords] = useState(['']);
  const [currentWordIndex, setCurrentWordIndex] = useState(0);
  
  // Telemetry & Timing States
  const [isRunning, setIsRunning] = useState(false);
  const [isCompleted, setIsCompleted] = useState(false);
  const [elapsedTime, setElapsedTime] = useState(0);
  const [timeLeft, setTimeLeft] = useState(timeLimit > 0 ? timeLimit : 0);
  const [keypressCount, setKeypressCount] = useState(0);
  const [errorCount, setErrorCount] = useState(0);
  const [secondLogs, setSecondLogs] = useState([]); // Array of { second, wpm, rawWpm }
  
  // Parsed structure: paragraphs and flat words with paragraph boundary metadata
  const [structure, setStructure] = useState({
    paragraphs: [],
    flatWords: [],
    wordMeta: []
  });

  // Refs
  const timerRef = useRef(null);
  const startTimeRef = useRef(null);
  const rawKeypressesRef = useRef(0);
  const errorsRef = useRef(0);
  const elapsedTimeRef = useRef(0);
  const timeLeftRef = useRef(timeLimit > 0 ? timeLimit : 0);
  
  // Parse target text into paragraphs and words
  useEffect(() => {
    const rawParagraphs = (targetText || '')
      .split(/\n\s*\n/)
      .map(p => p.trim())
      .filter(p => p.length > 0);

    const parsedParagraphs = rawParagraphs.length > 0
      ? rawParagraphs.map(p => p.split(/\s+/).filter(w => w.length > 0))
      : [['']];

    const flatWords = [];
    const wordMeta = [];
    let globalIdx = 0;

    parsedParagraphs.forEach((paraWords, pIdx) => {
      paraWords.forEach((word, wIdx) => {
        flatWords.push(word);
        wordMeta.push({
          globalIndex: globalIdx,
          paraIndex: pIdx,
          isParaStart: wIdx === 0,
          isParaEnd: wIdx === paraWords.length - 1
        });
        globalIdx++;
      });
    });

    setStructure({
      paragraphs: parsedParagraphs,
      flatWords,
      wordMeta
    });

    resetEngine();
  }, [targetText]);

  // Adjust time left when timeLimit changes
  useEffect(() => {
    if (mode === 'time' && timeLimit > 0) {
      setTimeLeft(timeLimit);
      timeLeftRef.current = timeLimit;
    } else {
      setTimeLeft(0);
      timeLeftRef.current = 0;
    }
  }, [timeLimit, mode]);

  // Reset function to clear state for a new typing run
  const resetEngine = useCallback(() => {
    if (timerRef.current) clearInterval(timerRef.current);
    timerRef.current = null;
    startTimeRef.current = null;
    
    setInputVal('');
    setTypedWords(['']);
    setCurrentWordIndex(0);
    setIsRunning(false);
    setIsCompleted(false);
    setElapsedTime(0);
    setTimeLeft(mode === 'time' && timeLimit > 0 ? timeLimit : 0);
    setKeypressCount(0);
    setErrorCount(0);
    setSecondLogs([]);
    
    rawKeypressesRef.current = 0;
    errorsRef.current = 0;
    elapsedTimeRef.current = 0;
    timeLeftRef.current = mode === 'time' && timeLimit > 0 ? timeLimit : 0;
  }, [mode, timeLimit]);

  // Ends the typing session and packages statistics
  const finishSession = useCallback(() => {
    if (timerRef.current) clearInterval(timerRef.current);
    setIsRunning(false);
    setIsCompleted(true);
    
    soundFX.playCompletionChime();

    // Count exact correct characters across all typed words
    let totalCorrectChars = 0;
    typedWords.forEach((typedWord, wIdx) => {
      const targetWord = structure.flatWords[wIdx] || '';
      for (let cIdx = 0; cIdx < typedWord.length; cIdx++) {
        if (cIdx < targetWord.length && typedWord[cIdx] === targetWord[cIdx]) {
          totalCorrectChars++;
        }
      }
    });

    const isTimedMode = mode === 'time' && timeLimit > 0;
    const sessionDuration = isTimedMode ? timeLimit - timeLeft : (elapsedTime || 1);
    const finalStats = calculateStats(
      totalCorrectChars,
      rawKeypressesRef.current,
      sessionDuration || 1,
      errorsRef.current
    );

    if (onComplete) {
      onComplete({
        wpm: finalStats.wpm,
        rawWpm: finalStats.rawWpm,
        accuracy: finalStats.accuracy,
        duration: sessionDuration,
        errors: errorsRef.current,
        keypresses: rawKeypressesRef.current,
        secondLogs
      });
    }
  }, [typedWords, structure.flatWords, timeLeft, elapsedTime, timeLimit, mode, secondLogs, onComplete]);

  // Keep refs of values needed in the interval to avoid restarting it on every state change
  const typedWordsRef = useRef(typedWords);
  const finishSessionRef = useRef(finishSession);
  const flatWordsRef = useRef(structure.flatWords);

  useEffect(() => {
    typedWordsRef.current = typedWords;
  }, [typedWords]);

  useEffect(() => {
    flatWordsRef.current = structure.flatWords;
  }, [structure.flatWords]);

  useEffect(() => {
    finishSessionRef.current = finishSession;
  }, [finishSession]);

  useEffect(() => {
    elapsedTimeRef.current = elapsedTime;
  }, [elapsedTime]);

  useEffect(() => {
    timeLeftRef.current = timeLeft;
  }, [timeLeft]);

  // Real-time second logs for live stats plotting
  useEffect(() => {
    if (isRunning) {
      timerRef.current = setInterval(() => {
        const newElapsed = elapsedTimeRef.current + 1;
        const isTimed = mode === 'time' && timeLimit > 0;
        const newTimeLeft = isTimed ? Math.max(0, timeLeftRef.current - 1) : 0;

        setElapsedTime(newElapsed);
        
        let currentCorrect = 0;
        typedWordsRef.current.forEach((typedWord, wIdx) => {
          const targetWord = flatWordsRef.current[wIdx] || '';
          for (let cIdx = 0; cIdx < typedWord.length; cIdx++) {
            if (cIdx < targetWord.length && typedWord[cIdx] === targetWord[cIdx]) {
              currentCorrect++;
            }
          }
        });
        
        const currentStats = calculateStats(
          currentCorrect,
          rawKeypressesRef.current,
          newElapsed,
          errorsRef.current
        );

        setSecondLogs((logs) => [
          ...logs,
          {
            second: newElapsed,
            wpm: currentStats.wpm,
            rawWpm: currentStats.rawWpm,
            errors: errorsRef.current
          }
        ]);

        if (isTimed) {
          setTimeLeft(newTimeLeft);
          if (newTimeLeft <= 0) {
            clearInterval(timerRef.current);
            finishSessionRef.current();
          }
        }
      }, 1000);
    }

    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [isRunning, mode, timeLimit]);

  // Move to the next word or complete session
  const advanceToNextWord = (currentTypedWord) => {
    const newTypedWords = [...typedWords];
    newTypedWords[currentWordIndex] = currentTypedWord;
    
    // Check if we are at the very last word
    if (currentWordIndex === structure.flatWords.length - 1) {
      setTypedWords(newTypedWords);
      setInputVal('');
      finishSession();
    } else {
      newTypedWords.push('');
      setTypedWords(newTypedWords);
      setCurrentWordIndex((idx) => idx + 1);
      setInputVal('');
    }
  };

  // Handle typing input
  const handleInputChange = (e) => {
    if (isCompleted) return;

    const value = e.target.value;
    
    // Start session on first keypress
    if (!isRunning && !isCompleted) {
      setIsRunning(true);
      startTimeRef.current = Date.now();
    }

    soundFX.playKeyClick();

    setKeypressCount((prev) => {
      const next = prev + 1;
      rawKeypressesRef.current = next;
      return next;
    });

    const targetWord = structure.flatWords[currentWordIndex] || '';
    const currentTypedLength = value.length;

    // Check if new keypress is a typo
    if (currentTypedLength > inputVal.length) {
      const typedChar = value[currentTypedLength - 1];
      const targetChar = targetWord[currentTypedLength - 1];
      
      if (typedChar !== targetChar) {
        setErrorCount((prev) => {
          const next = prev + 1;
          errorsRef.current = next;
          return next;
        });
      }
    }

    // Spacebar triggers moving to next word
    if (value.endsWith(' ')) {
      // Don't space if current typed is empty
      if (value.trim() === '') {
        return;
      }
      advanceToNextWord(value.trim());
    } else {
      // Normal typing inside current word
      const newTypedWords = [...typedWords];
      newTypedWords[currentWordIndex] = value;
      setTypedWords(newTypedWords);
      setInputVal(value);

      // In untimed / book mode, check if we finished the very last character of the last word
      const isLastWord = currentWordIndex === structure.flatWords.length - 1;
      const isWordFinished = value === targetWord;
      const isTimedMode = mode === 'time' && timeLimit > 0;
      if (isLastWord && isWordFinished && !isTimedMode) {
        finishSession();
      }
    }
  };

  // Handle special keystrokes (like Backspace to previous word or Enter to complete paragraph)
  const handleKeyDown = (e) => {
    if (isCompleted) return;

    // Enter key: naturally completes the current word and advances paragraph if at paragraph end
    if (e.key === 'Enter') {
      e.preventDefault();
      if (inputVal.trim().length > 0) {
        soundFX.playKeyClick();
        advanceToNextWord(inputVal.trim());
      }
      return;
    }

    // Backspace at empty input moves to previous word
    if (e.key === 'Backspace' && inputVal === '' && currentWordIndex > 0) {
      e.preventDefault();
      soundFX.playKeyClick();
      const prevWordVal = typedWords[currentWordIndex - 1];
      const newTypedWords = [...typedWords];
      newTypedWords.pop();
      
      setTypedWords(newTypedWords);
      setCurrentWordIndex((idx) => idx - 1);
      setInputVal(prevWordVal);
    }
  };

  // Real-time metrics
  let totalCorrectChars = 0;
  typedWords.forEach((typedWord, wIdx) => {
    const targetWord = structure.flatWords[wIdx] || '';
    for (let cIdx = 0; cIdx < typedWord.length; cIdx++) {
      if (cIdx < targetWord.length && typedWord[cIdx] === targetWord[cIdx]) {
        totalCorrectChars++;
      }
    }
  });

  const isTimedMode = mode === 'time' && timeLimit > 0;
  const activeDuration = isTimedMode ? timeLimit - timeLeft : (elapsedTime || 1);
  const currentLiveStats = calculateStats(
    totalCorrectChars,
    keypressCount,
    activeDuration || 1,
    errorCount
  );

  return {
    targetWords: structure.flatWords,
    paragraphs: structure.paragraphs,
    wordMeta: structure.wordMeta,
    typedWords,
    currentWordIndex,
    inputVal,
    isRunning,
    isCompleted,
    timeLeft,
    elapsedTime,
    keypressCount,
    errorCount,
    wpm: currentLiveStats.wpm,
    rawWpm: currentLiveStats.rawWpm,
    accuracy: currentLiveStats.accuracy,
    secondLogs,
    handleInputChange,
    handleKeyDown,
    resetEngine
  };
}
