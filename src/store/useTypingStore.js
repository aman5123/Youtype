import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import { defaultBooks, chunkTextIntoPages, normalizeBookText } from '../utils/defaultBooks'
import { soundFX } from '../utils/soundEffects'

export const useTypingStore = create(
  persist(
    (set, get) => ({
      // Theme Configuration ('carbon' | 'glassmorphism' | 'nord' | 'cyberpunk' | 'matrix' | 'sepia' | 'midnight')
      theme: 'carbon',
      setTheme: (theme) => {
        set({ theme });
        if (typeof document !== 'undefined') {
          document.body.setAttribute('data-theme', theme);
        }
      },

      // Typography & Readability
      fontFamily: 'serif', // 'serif' | 'sans' | 'mono'
      setFontFamily: (fontFamily) => set({ fontFamily }),

      fontSize: 'lg', // 'sm' | 'base' | 'lg' | 'xl'
      setFontSize: (fontSize) => set({ fontSize }),

      lineHeight: 'relaxed', // 'normal' | 'relaxed' | 'loose'
      setLineHeight: (lineHeight) => set({ lineHeight }),

      // Zen / Focus Mode Settings
      zenMode: false,
      toggleZenMode: () => set((state) => ({ zenMode: !state.zenMode })),
      setZenMode: (zenMode) => set({ zenMode }),

      showLiveWpm: true,
      setShowLiveWpm: (showLiveWpm) => set({ showLiveWpm }),

      showLiveAccuracy: true,
      setShowLiveAccuracy: (showLiveAccuracy) => set({ showLiveAccuracy }),

      showTimer: true,
      setShowTimer: (showTimer) => set({ showTimer }),

      // Sound Effects
      soundEnabled: true,
      setSoundEnabled: (soundEnabled) => {
        soundFX.setEnabled(soundEnabled);
        set({ soundEnabled });
      },
      soundVolume: 0.35,
      setSoundVolume: (soundVolume) => {
        soundFX.setVolume(soundVolume);
        set({ soundVolume });
      },

      // Typing Mode Configurations
      mode: 'book', // 'time' | 'words' | 'book' | 'custom'
      setMode: (mode) => set({ mode }),
      
      timeLimit: 0, // 0 = Untimed / Free Practice; 15 | 30 | 60 | 120
      setTimeLimit: (timeLimit) => set({ timeLimit }),
      
      wordLimit: 50, // 10 | 25 | 50 | 100
      setWordLimit: (wordLimit) => set({ wordLimit }),

      // Book Typing / Reading Mode State
      books: defaultBooks.map(book => {
        const fullText = book.chapters.map(c => c.content).join("\n\n");
        return {
          id: book.id,
          title: book.title,
          author: book.author || 'Unknown',
          rawContent: fullText,
          chunkMode: 'paragraphs',
          pages: chunkTextIntoPages(fullText, 'paragraphs'),
          currentPage: 0
        };
      }),
      currentBookId: 'letter-mcgeorge',
      
      setCurrentBook: (id) => set({ currentBookId: id }),
      
      addBook: (title, author, content, chunkMode = 'paragraphs') => {
        const id = `book-${Date.now()}`;
        const cleanContent = normalizeBookText(content);
        const pages = chunkTextIntoPages(cleanContent, chunkMode);
        const newBook = {
          id,
          title,
          author: author || 'Self Upload',
          rawContent: cleanContent,
          chunkMode,
          pages,
          currentPage: 0
        };
        
        set((state) => ({
          books: [newBook, ...state.books],
          currentBookId: id,
          mode: 'book'
        }));
      },

      rechunkBook: (bookId, chunkMode) => {
        set((state) => {
          const book = state.books.find(b => b.id === bookId);
          if (!book) return {};
          const content = book.rawContent || (book.pages ? book.pages.join('\n\n') : '');
          const newPages = chunkTextIntoPages(content, chunkMode);
          return {
            books: state.books.map(b => 
              b.id === bookId 
                ? { ...b, chunkMode, pages: newPages, currentPage: 0 }
                : b
            )
          };
        });
      },
      
      updateBookProgress: (bookId, pageIndex) => {
        set((state) => ({
          books: state.books.map((book) => 
            book.id === bookId 
              ? { ...book, currentPage: Math.min(book.pages.length - 1, Math.max(0, pageIndex)) }
              : book
          )
        }));
      },
      
      deleteBook: (bookId) => {
        set((state) => {
          const remainingBooks = state.books.filter((b) => b.id !== bookId);
          const nextBookId = remainingBooks.length > 0 ? remainingBooks[0].id : '';
          return {
            books: remainingBooks,
            currentBookId: nextBookId
          };
        });
      },

      // Custom Collections
      customCollections: [
        {
          id: 'js-dev',
          title: 'JavaScript Development',
          words: 'const let function async await promise react return import class export default'
        },
        {
          id: 'html-css',
          title: 'HTML & CSS Essentials',
          words: 'div flex grid class styles transition animation hover margin padding background color font border radius outline shadow'
        }
      ],
      selectedCollectionId: 'js-dev',
      
      setSelectedCollection: (id) => set({ selectedCollectionId: id }),
      
      addCustomCollection: (title, words) => {
        const id = `col-${Date.now()}`;
        const newCol = {
          id,
          title,
          words: words.toLowerCase().replace(/[^a-z0-9\s]/g, '').trim()
        };
        
        set((state) => ({
          customCollections: [newCol, ...state.customCollections],
          selectedCollectionId: id,
          mode: 'custom'
        }));
      },
      
      deleteCollection: (id) => {
        set((state) => {
          const remainingCols = state.customCollections.filter((c) => c.id !== id);
          const nextColId = remainingCols.length > 0 ? remainingCols[0].id : '';
          return {
            customCollections: remainingCols,
            selectedCollectionId: nextColId
          };
        });
      },

      // Stats Dashboard and Session History
      statsHistory: [],
      addSessionToHistory: (session) => {
        const newSession = {
          id: `session-${Date.now()}`,
          timestamp: Date.now(),
          ...session
        };
        set((state) => ({
          statsHistory: [newSession, ...state.statsHistory].slice(0, 100) // Keep last 100 sessions
        }));
      },
      
      clearHistory: () => set({ statsHistory: [] }),
    }),
    {
      name: 'youtype-storage-v2', // version bump for clean schema
      partialize: (state) => ({
        theme: state.theme,
        fontFamily: state.fontFamily,
        fontSize: state.fontSize,
        lineHeight: state.lineHeight,
        zenMode: state.zenMode,
        showLiveWpm: state.showLiveWpm,
        showLiveAccuracy: state.showLiveAccuracy,
        showTimer: state.showTimer,
        soundEnabled: state.soundEnabled,
        soundVolume: state.soundVolume,
        mode: state.mode,
        timeLimit: state.timeLimit,
        wordLimit: state.wordLimit,
        books: state.books,
        currentBookId: state.currentBookId,
        customCollections: state.customCollections,
        selectedCollectionId: state.selectedCollectionId,
        statsHistory: state.statsHistory,
      }),
    }
  )
)
