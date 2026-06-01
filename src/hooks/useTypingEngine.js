import { useState, useEffect, useRef, useCallback } from 'react';
import { calculateStats } from '../utils/statsCalculator';

export function useTypingEngine({
  targetText,
  mode,
  timeLimit,
  wordLimit,
  onComplete
}) {
  const [inputVal, setInputVal] = useState('');
  const [typedWords, setTypedWords] = useState(['']);
  const [currentWordIndex, setCurrentWordIndex] = useState(0);
  
  // Telemetry & Timing States
  const [isRunning, setIsRunning] = useState(false);
  const [isCompleted, setIsCompleted] = useState(false);
  const [elapsedTime, setElapsedTime] = useState(0);
  const [timeLeft, setTimeLeft] = useState(timeLimit);
  const [keypressCount, setKeypressCount] = useState(0);
  const [errorCount, setErrorCount] = useState(0);
  const [secondLogs, setSecondLogs] = useState([]); // Array of { second, wpm, rawWpm }
  
  // Refs
  const targetWords = useRef(targetText.split(/\s+/));
  const timerRef = useRef(null);
  const startTimeRef = useRef(null);
  const rawKeypressesRef = useRef(0);
  const errorsRef = useRef(0);
  const correctCharsRef = useRef(0);
  const elapsedTimeRef = useRef(0);
  const timeLeftRef = useRef(timeLimit);
  
  // Re-sync target words when targetText changes
  useEffect(() => {
    targetWords.current = targetText.split(/\s+/).filter(w => w.length > 0);
    resetEngine();
  }, [targetText]);

  // Adjust time left when timeLimit changes
  useEffect(() => {
    if (mode === 'time') {
      setTimeLeft(timeLimit);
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
    setTimeLeft(mode === 'time' ? timeLimit : 0);
    setKeypressCount(0);
    setErrorCount(0);
    setSecondLogs([]);
    
    rawKeypressesRef.current = 0;
    errorsRef.current = 0;
    correctCharsRef.current = 0;
    elapsedTimeRef.current = 0;
    timeLeftRef.current = mode === 'time' ? timeLimit : 0;
  }, [mode, timeLimit]);

  // Ends the typing session and packages statistics
  const finishSession = useCallback(() => {
    if (timerRef.current) clearInterval(timerRef.current);
    setIsRunning(false);
    setIsCompleted(true);
    
    // Count exact correct characters across all typed words
    let totalCorrectChars = 0;
    typedWords.forEach((typedWord, wIdx) => {
      const targetWord = targetWords.current[wIdx] || '';
      for (let cIdx = 0; cIdx < typedWord.length; cIdx++) {
        if (cIdx < targetWord.length && typedWord[cIdx] === targetWord[cIdx]) {
          totalCorrectChars++;
        }
      }
    });

    const sessionDuration = mode === 'time' ? timeLimit - timeLeft : elapsedTime;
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
  }, [typedWords, timeLeft, elapsedTime, timeLimit, mode, secondLogs, onComplete]);

  // Keep refs of values needed in the interval to avoid restarting it on every state change
  const typedWordsRef = useRef(typedWords);
  const finishSessionRef = useRef(finishSession);

  // Keep the refs updated
  useEffect(() => {
    typedWordsRef.current = typedWords;
  }, [typedWords]);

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
        // Calculate new values
        const newElapsed = elapsedTimeRef.current + 1;
        const newTimeLeft = mode === 'time' ? Math.max(0, timeLeftRef.current - 1) : 0;

        // 1. Update elapsedTime state
        setElapsedTime(newElapsed);
        
        // Compute correct characters so far
        let currentCorrect = 0;
        typedWordsRef.current.forEach((typedWord, wIdx) => {
          const targetWord = targetWords.current[wIdx] || '';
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

        // 2. Update second logs
        setSecondLogs((logs) => [
          ...logs,
          {
            second: newElapsed,
            wpm: currentStats.wpm,
            rawWpm: currentStats.rawWpm,
            errors: errorsRef.current
          }
        ]);

        // 3. Update timeLeft state & end session if time is up
        if (mode === 'time') {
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
  }, [isRunning, mode]);

  // Handle typing input
  const handleInputChange = (e) => {
    if (isCompleted) return;

    const value = e.target.value;
    
    // Start session on first keypress
    if (!isRunning && !isCompleted) {
      setIsRunning(true);
      startTimeRef.current = Date.now();
    }

    setKeypressCount((prev) => {
      const next = prev + 1;
      rawKeypressesRef.current = next;
      return next;
    });

    // Check if new keypress is a typo
    const targetWord = targetWords.current[currentWordIndex] || '';
    const currentTypedLength = value.length;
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
      
      const newTypedWords = [...typedWords];
      newTypedWords[currentWordIndex] = value.trim();
      
      // If we are at the last word, finish session on space!
      if (currentWordIndex === targetWords.current.length - 1) {
        setTypedWords(newTypedWords);
        setInputVal('');
        finishSession();
      } else {
        newTypedWords.push('');
        setTypedWords(newTypedWords);
        setCurrentWordIndex((idx) => idx + 1);
        setInputVal('');
      }
    } else {
      // Normal typing inside current word
      const newTypedWords = [...typedWords];
      newTypedWords[currentWordIndex] = value;
      setTypedWords(newTypedWords);
      setInputVal(value);

      // In Word/Book/Custom mode, check if we finished the very last character of the last word
      const isLastWord = currentWordIndex === targetWords.current.length - 1;
      const isWordFinished = value === targetWord;
      if (isLastWord && isWordFinished && (mode !== 'time')) {
        finishSession();
      }
    }
  };

  // Handle special keystrokes (like Backspace to previous word)
  const handleKeyDown = (e) => {
    if (isCompleted) return;

    if (e.key === 'Backspace' && inputVal === '' && currentWordIndex > 0) {
      e.preventDefault();
      // Step back to previous word
      const prevWordVal = typedWords[currentWordIndex - 1];
      const newTypedWords = [...typedWords];
      newTypedWords.pop(); // Remove the empty active word
      
      setTypedWords(newTypedWords);
      setCurrentWordIndex((idx) => idx - 1);
      setInputVal(prevWordVal);
    }
  };

  // Real-time metrics
  let totalCorrectChars = 0;
  typedWords.forEach((typedWord, wIdx) => {
    const targetWord = targetWords.current[wIdx] || '';
    for (let cIdx = 0; cIdx < typedWord.length; cIdx++) {
      if (cIdx < targetWord.length && typedWord[cIdx] === targetWord[cIdx]) {
        totalCorrectChars++;
      }
    }
  });

  const activeDuration = mode === 'time' ? timeLimit - timeLeft : elapsedTime;
  const currentLiveStats = calculateStats(
    totalCorrectChars,
    keypressCount,
    activeDuration || 1,
    errorCount
  );

  return {
    targetWords: targetWords.current,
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
