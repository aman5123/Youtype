import React, { useRef, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useTypingStore } from '../store/useTypingStore';
import { 
  BookOpen, 
  Upload, 
  Trash2, 
  BookMarked,
  Sparkles,
  Info,
  ChevronRight,
  RefreshCw,
  FileText
} from 'lucide-react';

export default function BookReader({ onSelectBook }) {
  const { 
    books, 
    currentBookId, 
    setCurrentBook, 
    addBook, 
    deleteBook, 
    updateBookProgress,
    setMode
  } = useTypingStore();

  const fileInputRef = useRef(null);
  const [dragActive, setDragActive] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');
  const [isUploading, setIsUploading] = useState(false);

  // File Upload Handlers
  const handleDrag = (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === "dragenter" || e.type === "dragover") {
      setDragActive(true);
    } else if (e.type === "dragleave") {
      setDragActive(false);
    }
  };

  const handleDrop = async (e) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);

    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      processFile(e.dataTransfer.files[0]);
    }
  };

  const handleFileChange = (e) => {
    if (e.target.files && e.target.files[0]) {
      processFile(e.target.files[0]);
    }
  };

  const processFile = (file) => {
    if (file.type !== "text/plain" && !file.name.endsWith('.txt')) {
      setErrorMessage("Only standard text (.txt) files are supported.");
      return;
    }

    setErrorMessage('');
    setIsUploading(true);

    const reader = new FileReader();
    reader.onload = (e) => {
      const text = e.target.result;
      if (text.trim().length < 50) {
        setErrorMessage("File text is too short! Please upload a larger document.");
        setIsUploading(false);
        return;
      }

      // Infer clean book title from filename
      const title = file.name.replace(/\.[^/.]+$/, "").replace(/[-_]/g, " ");
      addBook(title, "Self Upload", text);
      setIsUploading(false);
    };
    reader.onerror = () => {
      setErrorMessage("Failed to read file.");
      setIsUploading(false);
    };
    reader.readAsText(file);
  };

  return (
    <div className="w-full max-w-4xl mx-auto py-4 px-4 grid grid-cols-1 md:grid-cols-3 gap-8">
      
      {/* Sidebar: Book uploader panel */}
      <div className="flex flex-col gap-6 md:col-span-1">
        <div className="glass-panel p-5 flex flex-col gap-4">
          <div>
            <h3 className="text-md font-bold text-[var(--text-color)] flex items-center gap-2">
              <Upload size={16} className="text-[var(--main-color)]" />
              Upload Book / Text
            </h3>
            <p className="text-xs text-[var(--sub-color)] mt-1">
              Practicing with your own course materials or books increases recall and typing flow.
            </p>
          </div>

          {/* Drag & Drop Area */}
          <div
            onDragEnter={handleDrag}
            onDragOver={handleDrag}
            onDragLeave={handleDrag}
            onDrop={handleDrop}
            onClick={() => fileInputRef.current?.click()}
            className={`border-2 border-dashed rounded-2xl p-6 text-center cursor-pointer transition-all ${
              dragActive 
                ? 'border-[var(--main-color)] bg-[rgba(226,183,20,0.04)]' 
                : 'border-[var(--glass-border)] hover:border-[var(--sub-color)] bg-[rgba(0,0,0,0.1)]'
            }`}
          >
            <input
              ref={fileInputRef}
              type="file"
              accept=".txt"
              onChange={handleFileChange}
              className="hidden"
            />
            {isUploading ? (
              <div className="flex flex-col items-center gap-2">
                <RefreshCw className="animate-spin text-[var(--main-color)]" size={24} />
                <span className="text-xs text-[var(--text-color)] font-medium">Processing book nodes...</span>
              </div>
            ) : (
              <div className="flex flex-col items-center gap-2">
                <FileText size={24} className="text-[var(--sub-color)]" />
                <span className="text-xs font-semibold text-[var(--text-color)]">Choose a text file</span>
                <span className="text-[10px] text-[var(--sub-color)]">or drag & drop .txt here</span>
              </div>
            )}
          </div>

          <AnimatePresence>
            {errorMessage && (
              <motion.div 
                initial={{ opacity: 0, y: -5 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
                className="p-2.5 rounded-lg bg-[rgba(202,71,84,0.15)] text-[var(--error-color)] text-xs font-semibold"
              >
                {errorMessage}
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* Tip panel */}
        <div className="glass-panel p-5 text-xs text-[var(--sub-color)] flex flex-col gap-3">
          <div className="flex items-center gap-2 text-[var(--text-color)] font-semibold">
            <Info size={14} className="text-[var(--main-color)]" />
            Book Reader Tips
          </div>
          <p>• Files are chunked into readable 85-word chapters so you never lose focus.</p>
          <p>• Your progress is cached instantly on finishing a page; close the tab and return anytime!</p>
          <p>• Pressing Space on the very last word of a page automatically saves progress and advances to the next chapter.</p>
        </div>
      </div>

      {/* Main Panel: Books Listing */}
      <div className="flex flex-col gap-4 md:col-span-2">
        <div className="flex items-center justify-between">
          <h3 className="text-lg font-bold text-[var(--text-color)] flex items-center gap-2">
            <BookOpen size={18} className="text-[var(--main-color)]" />
            Books Library
          </h3>
          <span className="text-xs font-mono text-[var(--sub-color)] bg-[rgba(255,255,255,0.02)] border border-[var(--glass-border)] px-3 py-1 rounded-full">
            {books.length} Books Available
          </span>
        </div>

        <div className="flex flex-col gap-3 max-h-[500px] overflow-y-auto pr-2">
          {books.map((book) => {
            const isActive = book.id === currentBookId;
            const progress = book.pages.length > 0 
              ? Math.round((book.currentPage / book.pages.length) * 100)
              : 0;

            return (
              <motion.div
                key={book.id}
                layoutId={`book-card-${book.id}`}
                className={`glass-panel p-5 flex flex-col gap-4 border transition-all ${
                  isActive 
                    ? 'border-[var(--main-color)] bg-[rgba(226,183,20,0.02)]' 
                    : 'border-[var(--glass-border)] hover:bg-[rgba(255,255,255,0.01)]'
                }`}
              >
                <div className="flex items-start justify-between gap-4">
                  <div className="flex items-start gap-3">
                    <div className={`p-2 rounded-xl mt-1 ${
                      isActive ? 'bg-[var(--main-color)] text-[var(--bg-color)]' : 'bg-[rgba(255,255,255,0.03)] text-[var(--sub-color)]'
                    }`}>
                      <BookMarked size={20} />
                    </div>
                    <div>
                      <h4 className="font-bold text-[var(--text-color)] text-md leading-snug">{book.title}</h4>
                      <p className="text-xs text-[var(--sub-color)] font-medium">by {book.author}</p>
                    </div>
                  </div>

                  <div className="flex items-center gap-2">
                    {/* Delete Custom Books */}
                    {book.id.startsWith('book-') && (
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          deleteBook(book.id);
                        }}
                        className="p-2 text-[var(--sub-color)] hover:text-[var(--error-color)] hover:bg-[rgba(202,71,84,0.08)] rounded-lg transition-all cursor-pointer"
                        title="Delete custom book"
                      >
                        <Trash2 size={15} />
                      </button>
                    )}
                  </div>
                </div>

                {/* Progress bar and metrics */}
                <div className="flex flex-col gap-2">
                  <div className="flex items-center justify-between text-xs font-mono text-[var(--sub-color)]">
                    <span>Progress: {progress}%</span>
                    <span>Page {book.currentPage + 1} of {book.pages.length}</span>
                  </div>
                  <div className="w-full h-1.5 bg-[rgba(255,255,255,0.03)] border border-[var(--glass-border)] rounded-full overflow-hidden">
                    <motion.div 
                      initial={{ width: 0 }}
                      animate={{ width: `${progress}%` }}
                      transition={{ duration: 0.8, ease: "easeOut" }}
                      className="h-full bg-[var(--main-color)] rounded-full"
                    />
                  </div>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-4 pt-2 border-t border-[rgba(255,255,255,0.03)]">
                  {/* Bookmark resets */}
                  <div className="flex items-center gap-1.5">
                    {book.currentPage > 0 && (
                      <button
                        onClick={() => updateBookProgress(book.id, 0)}
                        className="text-[10px] text-[var(--sub-color)] hover:text-[var(--text-color)] flex items-center gap-1 transition-all cursor-pointer font-mono border border-[var(--glass-border)] px-2 py-1 rounded"
                      >
                        <RefreshCw size={10} /> Reset Progress
                      </button>
                    )}
                  </div>

                  <button
                    onClick={() => {
                      setCurrentBook(book.id);
                      setMode('book');
                      onSelectBook(); // Redirect back to practice playground
                    }}
                    className={`flex items-center gap-1 text-xs font-semibold py-1.5 px-4 rounded-xl cursor-pointer transition-all ${
                      isActive 
                        ? 'bg-[var(--main-color)] text-[var(--bg-color)] shadow-md' 
                        : 'border border-[var(--glass-border)] text-[var(--text-color)] hover:bg-[rgba(255,255,255,0.04)]'
                    }`}
                  >
                    {isActive ? 'Continue Typing' : 'Select Book'}
                    <ChevronRight size={13} />
                  </button>
                </div>
              </motion.div>
            );
          })}
        </div>
      </div>

    </div>
  );
}
