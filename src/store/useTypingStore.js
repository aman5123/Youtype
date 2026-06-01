import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import { defaultBooks, chunkTextIntoPages } from '../utils/defaultBooks'

export const useTypingStore = create(
  persist(
    (set, get) => ({
      // Theme Configuration
      theme: 'carbon',
      setTheme: (theme) => {
        set({ theme });
        document.body.setAttribute('data-theme', theme);
      },

      // Typing Mode Configurations
      mode: 'time', // 'time' | 'words' | 'book' | 'custom'
      setMode: (mode) => set({ mode }),
      
      timeLimit: 30, // 15 | 30 | 60 | 120
      setTimeLimit: (timeLimit) => set({ timeLimit }),
      
      wordLimit: 25, // 10 | 25 | 50 | 100
      setWordLimit: (wordLimit) => set({ wordLimit }),

      // Book Typing / Reading Mode State
      books: defaultBooks.map(book => {
        // Prepare preloaded books by chunking their chapters
        const fullText = book.chapters.map(c => c.content).join("\n\n");
        return {
          id: book.id,
          title: book.title,
          author: book.author || 'Unknown',
          pages: chunkTextIntoPages(fullText),
          currentPage: 0
        };
      }),
      currentBookId: 'alice-wonderland',
      
      setCurrentBook: (id) => set({ currentBookId: id }),
      
      addBook: (title, author, content) => {
        const id = `book-${Date.now()}`;
        const pages = chunkTextIntoPages(content);
        const newBook = {
          id,
          title,
          author: author || 'Self Upload',
          pages,
          currentPage: 0
        };
        
        set((state) => ({
          books: [newBook, ...state.books],
          currentBookId: id,
          mode: 'book'
        }));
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
          words: 'const let function async await promise react return import class'
        },
        {
          id: 'html-css',
          title: 'HTML & CSS Essentials',
          words: 'div flex grid class styles transition animation hover margin padding background color font border radius outline shadow transition filter blur scale translate skew rotate'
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
      name: 'youtype-storage', // localStorage key
      partialize: (state) => ({
        theme: state.theme,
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
