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
  FileText,
  Sliders,
  Eye,
  CheckCircle2,
  X
} from 'lucide-react';

export default function BookReader({ onSelectBook }) {
  const { 
    books, 
    currentBookId, 
    setCurrentBook, 
    addBook, 
    deleteBook, 
    updateBookProgress,
    rechunkBook,
    setMode,
    fontFamily
  } = useTypingStore();

  const fileInputRef = useRef(null);
  const [dragActive, setDragActive] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');
  const [isUploading, setIsUploading] = useState(false);

  // Upload dialog state
  const [pendingUpload, setPendingUpload] = useState(null); // { title, author, content, chunkMode }
  const [selectedChunkMode, setSelectedChunkMode] = useState('paragraphs');

  // Reader preview modal state
  const [previewBook, setPreviewBook] = useState(null);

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
      setErrorMessage("Please upload a plain text (.txt) file.");
      return;
    }

    setErrorMessage('');
    setIsUploading(true);

    const reader = new FileReader();
    reader.onload = (e) => {
      const text = e.target.result;
      if (!text || text.trim().length < 20) {
        setErrorMessage("File text is too short. Please upload a document with more content.");
        setIsUploading(false);
        return;
      }

      const inferredTitle = file.name.replace(/\.[^/.]+$/, "").replace(/[-_]/g, " ");
      setPendingUpload({
        title: inferredTitle,
        author: 'Uploaded Document',
        content: text
      });
      setIsUploading(false);
    };
    reader.onerror = () => {
      setErrorMessage("Failed to read file.");
      setIsUploading(false);
    };
    reader.readAsText(file);
  };

  const handleConfirmUpload = () => {
    if (!pendingUpload) return;
    addBook(pendingUpload.title, pendingUpload.author, pendingUpload.content, selectedChunkMode);
    setPendingUpload(null);
    onSelectBook(); // Redirect directly to typing practice
  };

  const fontModeClass = 
    fontFamily === 'serif' ? 'font-mode-serif' :
    fontFamily === 'sans' ? 'font-mode-sans' : 'font-mode-mono';

  return (
    <div className="w-full max-w-5xl mx-auto py-4 px-2 sm:px-4 grid grid-cols-1 md:grid-cols-3 gap-8">
      
      {/* Sidebar: Book uploader panel */}
      <div className="flex flex-col gap-6 md:col-span-1">
        <div className="glass-panel p-5 flex flex-col gap-4">
          <div>
            <h3 className="text-md font-bold text-[var(--text-color)] flex items-center gap-2">
              <Upload size={16} className="text-[var(--main-color)]" />
              Upload Book / Text
            </h3>
            <p className="text-xs text-[var(--sub-color)] mt-1">
              Upload your own books, letters, speeches, or notes. Original formatting and paragraphs are preserved.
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
                ? 'border-[var(--main-color)] bg-[rgba(226,183,20,0.06)]' 
                : 'border-[var(--glass-border)] hover:border-[var(--sub-color)] bg-[rgba(0,0,0,0.12)]'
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
                <span className="text-xs text-[var(--text-color)] font-medium">Processing text structure...</span>
              </div>
            ) : (
              <div className="flex flex-col items-center gap-2">
                <FileText size={28} className="text-[var(--main-color)] opacity-80" />
                <span className="text-xs font-semibold text-[var(--text-color)]">Choose a text file (.txt)</span>
                <span className="text-[10px] text-[var(--sub-color)]">Drag & drop your file here</span>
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

        {/* Tips panel */}
        <div className="glass-panel p-5 text-xs text-[var(--sub-color)] flex flex-col gap-3">
          <div className="flex items-center gap-2 text-[var(--text-color)] font-semibold">
            <Info size={14} className="text-[var(--main-color)]" />
            Book Practice Features
          </div>
          <p>• <strong>Preserved Spacing:</strong> All blank lines and paragraph breaks are preserved exactly as written.</p>
          <p>• <strong>Paragraph Transitions:</strong> Press <kbd className="font-mono bg-[rgba(255,255,255,0.05)] px-1 rounded">Enter</kbd> or <kbd className="font-mono bg-[rgba(255,255,255,0.05)] px-1 rounded">Space</kbd> at the end of a paragraph to flow into the next.</p>
          <p>• <strong>No Word Limit Option:</strong> Select "Continuous Full Text" to read & type without any chapter pagination cuts.</p>
        </div>
      </div>

      {/* Main Panel: Books Library */}
      <div className="flex flex-col gap-4 md:col-span-2">
        <div className="flex items-center justify-between">
          <h3 className="text-lg font-bold text-[var(--text-color)] flex items-center gap-2">
            <BookOpen size={18} className="text-[var(--main-color)]" />
            Library & Uploaded Works
          </h3>
          <span className="text-xs font-mono text-[var(--sub-color)] bg-[rgba(255,255,255,0.02)] border border-[var(--glass-border)] px-3 py-1 rounded-full">
            {books.length} Works Available
          </span>
        </div>

        <div className="flex flex-col gap-3.5 max-h-[580px] overflow-y-auto pr-2">
          {books.map((book) => {
            const isActive = book.id === currentBookId;
            const progress = book.pages.length > 0 
              ? Math.round((book.currentPage / book.pages.length) * 100)
              : 0;

            const totalWords = book.rawContent 
              ? book.rawContent.split(/\s+/).filter(Boolean).length
              : (book.pages ? book.pages.join(' ').split(/\s+/).filter(Boolean).length : 0);

            return (
              <motion.div
                key={book.id}
                layoutId={`book-card-${book.id}`}
                className={`glass-panel p-5 flex flex-col gap-4 border transition-all ${
                  isActive 
                    ? 'border-[var(--main-color)] bg-[rgba(226,183,20,0.03)]' 
                    : 'border-[var(--glass-border)] hover:bg-[rgba(255,255,255,0.015)]'
                }`}
              >
                <div className="flex items-start justify-between gap-4">
                  <div className="flex items-start gap-3">
                    <div className={`p-2.5 rounded-xl mt-0.5 ${
                      isActive ? 'bg-[var(--main-color)] text-[var(--bg-color)]' : 'bg-[rgba(255,255,255,0.04)] text-[var(--sub-color)]'
                    }`}>
                      <BookMarked size={20} />
                    </div>
                    <div>
                      <h4 className="font-bold text-[var(--text-color)] text-base leading-snug">{book.title}</h4>
                      <p className="text-xs text-[var(--sub-color)] font-medium">by {book.author}</p>
                      <div className="flex items-center gap-2 mt-1 text-[10px] font-mono text-[var(--sub-color)]">
                        <span className="bg-[rgba(255,255,255,0.03)] px-2 py-0.5 rounded border border-[var(--glass-border)]">
                          {totalWords} words
                        </span>
                        <span className="bg-[rgba(255,255,255,0.03)] px-2 py-0.5 rounded border border-[var(--glass-border)]">
                          {book.pages.length} {book.pages.length === 1 ? 'page' : 'pages'}
                        </span>
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center gap-1.5">
                    {/* Read / Preview Book */}
                    <button
                      onClick={() => setPreviewBook(book)}
                      className="p-2 text-[var(--sub-color)] hover:text-[var(--text-color)] hover:bg-[rgba(255,255,255,0.05)] rounded-lg transition-all cursor-pointer"
                      title="Read Book Preview"
                    >
                      <Eye size={16} />
                    </button>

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
                        <Trash2 size={16} />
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

                <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-[rgba(255,255,255,0.03)]">
                  {/* Pagination mode switcher & resets */}
                  <div className="flex items-center gap-2">
                    {book.currentPage > 0 && (
                      <button
                        onClick={() => updateBookProgress(book.id, 0)}
                        className="text-[10px] text-[var(--sub-color)] hover:text-[var(--text-color)] flex items-center gap-1 transition-all cursor-pointer font-mono border border-[var(--glass-border)] px-2 py-1 rounded"
                      >
                        <RefreshCw size={10} /> Reset
                      </button>
                    )}

                    {/* Rechunking selector */}
                    <div className="flex items-center gap-1 text-[10px] font-mono text-[var(--sub-color)]">
                      <span>Paging:</span>
                      <select
                        value={book.chunkMode || 'paragraphs'}
                        onChange={(e) => rechunkBook(book.id, e.target.value)}
                        className="bg-[rgba(0,0,0,0.2)] border border-[var(--glass-border)] rounded px-1.5 py-0.5 text-[var(--text-color)] text-[10px] outline-none cursor-pointer"
                      >
                        <option value="paragraphs">Paragraphs</option>
                        <option value="continuous">Full Text (Continuous)</option>
                        <option value="page-150">150 Words/Page</option>
                        <option value="page-300">300 Words/Page</option>
                        <option value="page-500">500 Words/Page</option>
                      </select>
                    </div>
                  </div>

                  <button
                    onClick={() => {
                      setCurrentBook(book.id);
                      setMode('book');
                      onSelectBook();
                    }}
                    className={`flex items-center gap-1.5 text-xs font-semibold py-1.5 px-4 rounded-xl cursor-pointer transition-all ${
                      isActive 
                        ? 'bg-[var(--main-color)] text-[var(--bg-color)] shadow-md font-bold' 
                        : 'border border-[var(--glass-border)] text-[var(--text-color)] hover:bg-[rgba(255,255,255,0.04)]'
                    }`}
                  >
                    {isActive ? 'Continue Typing' : 'Select Book'}
                    <ChevronRight size={14} />
                  </button>
                </div>
              </motion.div>
            );
          })}
        </div>
      </div>

      {/* Upload Configuration Dialog Modal */}
      <AnimatePresence>
        {pendingUpload && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-md">
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="glass-panel w-full max-w-lg p-6 flex flex-col gap-5 border border-[var(--glass-border)] bg-[var(--card-bg)] shadow-2xl"
            >
              <div className="flex items-center justify-between pb-3 border-b border-[var(--glass-border)]">
                <div className="flex items-center gap-2">
                  <BookOpen size={18} className="text-[var(--main-color)]" />
                  <h3 className="text-base font-bold text-[var(--text-color)]">Configure Uploaded Book</h3>
                </div>
                <button
                  onClick={() => setPendingUpload(null)}
                  className="text-[var(--sub-color)] hover:text-[var(--text-color)] cursor-pointer"
                >
                  <X size={18} />
                </button>
              </div>

              {/* Title & Author Fields */}
              <div className="flex flex-col gap-3">
                <div>
                  <label className="text-xs font-semibold text-[var(--text-color)] block mb-1">Book Title</label>
                  <input
                    type="text"
                    value={pendingUpload.title}
                    onChange={(e) => setPendingUpload({ ...pendingUpload, title: e.target.value })}
                    className="w-full bg-[rgba(0,0,0,0.2)] border border-[var(--glass-border)] rounded-xl px-3 py-2 text-sm text-[var(--text-color)] outline-none focus:border-[var(--main-color)]"
                  />
                </div>
                <div>
                  <label className="text-xs font-semibold text-[var(--text-color)] block mb-1">Author / Source</label>
                  <input
                    type="text"
                    value={pendingUpload.author}
                    onChange={(e) => setPendingUpload({ ...pendingUpload, author: e.target.value })}
                    className="w-full bg-[rgba(0,0,0,0.2)] border border-[var(--glass-border)] rounded-xl px-3 py-2 text-sm text-[var(--text-color)] outline-none focus:border-[var(--main-color)]"
                  />
                </div>
              </div>

              {/* Paging / Chunking Options */}
              <div className="flex flex-col gap-2">
                <label className="text-xs font-semibold text-[var(--text-color)] flex items-center gap-1.5">
                  <Sliders size={14} className="text-[var(--main-color)]" />
                  Choose How to Read & Type
                </label>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  {[
                    { id: 'paragraphs', title: 'Natural Paragraphs', desc: '1-2 cohesive paragraphs per page' },
                    { id: 'continuous', title: 'Full Text (No Limit)', desc: 'Continuous single page, zero word limits' },
                    { id: 'page-150', title: 'Comfortable (150w)', desc: 'Bite-sized practice chunks' },
                    { id: 'page-300', title: 'Book Chapter (300w)', desc: 'Standard literary page' }
                  ].map((opt) => (
                    <div
                      key={opt.id}
                      onClick={() => setSelectedChunkMode(opt.id)}
                      className={`p-3 rounded-xl border cursor-pointer transition-all ${
                        selectedChunkMode === opt.id
                          ? 'border-[var(--main-color)] bg-[rgba(226,183,20,0.08)]'
                          : 'border-[var(--glass-border)] hover:bg-[rgba(255,255,255,0.02)]'
                      }`}
                    >
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-bold text-[var(--text-color)]">{opt.title}</span>
                        {selectedChunkMode === opt.id && (
                          <CheckCircle2 size={14} className="text-[var(--main-color)]" />
                        )}
                      </div>
                      <span className="text-[10px] text-[var(--sub-color)] block mt-0.5">{opt.desc}</span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Text Preview snippet */}
              <div className="p-3 rounded-xl bg-[rgba(0,0,0,0.15)] border border-[var(--glass-border)] text-xs text-[var(--sub-color)] font-mono max-h-24 overflow-y-auto whitespace-pre-wrap">
                {pendingUpload.content.slice(0, 300)}...
              </div>

              {/* Actions */}
              <div className="flex items-center justify-end gap-3 pt-2 border-t border-[var(--glass-border)]">
                <button
                  onClick={() => setPendingUpload(null)}
                  className="px-4 py-2 rounded-xl text-xs font-semibold text-[var(--sub-color)] hover:text-[var(--text-color)] cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  onClick={handleConfirmUpload}
                  className="px-6 py-2.5 rounded-xl bg-[var(--main-color)] text-[var(--bg-color)] text-xs font-bold shadow-md hover:shadow-lg transition-all cursor-pointer"
                >
                  Add to Library & Start
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Reader Preview Modal */}
      <AnimatePresence>
        {previewBook && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md">
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="glass-panel w-full max-w-3xl max-h-[85vh] p-6 sm:p-8 flex flex-col gap-4 border border-[var(--glass-border)] bg-[var(--card-bg)] shadow-2xl"
            >
              <div className="flex items-center justify-between pb-4 border-b border-[var(--glass-border)]">
                <div>
                  <h3 className="text-xl font-bold text-[var(--text-color)]">{previewBook.title}</h3>
                  <p className="text-xs text-[var(--sub-color)] font-medium">by {previewBook.author}</p>
                </div>
                <button
                  onClick={() => setPreviewBook(null)}
                  className="p-2 rounded-xl text-[var(--sub-color)] hover:text-[var(--text-color)] cursor-pointer"
                >
                  <X size={20} />
                </button>
              </div>

              {/* Reader Body with full preserved formatting */}
              <div className={`flex-1 overflow-y-auto pr-4 py-2 text-base leading-relaxed text-[var(--text-color)] whitespace-pre-wrap ${fontModeClass}`}>
                {previewBook.rawContent || (previewBook.pages ? previewBook.pages.join('\n\n') : '')}
              </div>

              <div className="flex items-center justify-between pt-3 border-t border-[var(--glass-border)]">
                <span className="text-xs text-[var(--sub-color)] font-mono">
                  {previewBook.pages.length} Pages • Ready to type
                </span>
                <button
                  onClick={() => {
                    setCurrentBook(previewBook.id);
                    setMode('book');
                    setPreviewBook(null);
                    onSelectBook();
                  }}
                  className="px-6 py-2.5 rounded-xl bg-[var(--main-color)] text-[var(--bg-color)] font-bold text-xs shadow-md hover:shadow-lg transition-all cursor-pointer flex items-center gap-1.5"
                >
                  <BookOpen size={14} />
                  Practice This Book
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

    </div>
  );
}
