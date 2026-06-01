import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useTypingStore } from '../store/useTypingStore';

import { 
  Sparkles, 
  Plus, 
  Trash2, 
  Keyboard,
  Info,
  Play
} from 'lucide-react';

export default function CustomPractice({ onSelectCollection }) {
  const { 
    customCollections, 
    selectedCollectionId, 
    setSelectedCollection, 
    addCustomCollection, 
    deleteCollection,
    setMode
  } = useTypingStore();

  const [title, setTitle] = useState('');
  const [words, setWords] = useState('');
  const [error, setError] = useState('');

  const handleSubmit = (e) => {
    e.preventDefault();
    setError('');

    if (!title.trim()) {
      setError('Please provide a collection title.');
      return;
    }
    if (!words.trim()) {
      setError('Please provide some practice words.');
      return;
    }

    // Clean word lists
    const cleanWords = words
      .toLowerCase()
      .replace(/[^a-z0-9\s]/g, '')
      .replace(/\s+/g, ' ')
      .trim();

    if (cleanWords.split(' ').length < 3) {
      setError('Please enter at least 3 words to practice.');
      return;
    }

    addCustomCollection(title.trim(), cleanWords);
    setTitle('');
    setWords('');
  };

  return (
    <div className="w-full max-w-4xl mx-auto py-4 px-4 grid grid-cols-1 md:grid-cols-3 gap-8">
      
      {/* Builder panel: Add custom list */}
      <div className="flex flex-col gap-6 md:col-span-1">
        <form onSubmit={handleSubmit} className="glass-panel p-5 flex flex-col gap-4">
          <div>
            <h3 className="text-md font-bold text-[var(--text-color)] flex items-center gap-2">
              <Plus size={16} className="text-[var(--main-color)]" />
              Create Collection
            </h3>
            <p className="text-xs text-[var(--sub-color)] mt-1">
              Add custom word matrices or specialized terms to train muscle memory on specific keyboard targets.
            </p>
          </div>

          <div className="flex flex-col gap-1">
            <label className="text-xs font-semibold text-[var(--text-color)]">Collection Title</label>
            <input
              type="text"
              placeholder="e.g. SAT Vocabulary"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="bg-[rgba(0,0,0,0.15)] border border-[var(--glass-border)] rounded-xl px-3.5 py-2 text-sm text-[var(--text-color)] focus:border-[var(--main-color)] outline-none transition-all"
            />
          </div>

          <div className="flex flex-col gap-1">
            <label className="text-xs font-semibold text-[var(--text-color)]">Practice Words</label>
            <textarea
              placeholder="Enter words separated by spaces. Punctuation will be stripped automatically."
              value={words}
              onChange={(e) => setWords(e.target.value)}
              rows={4}
              className="bg-[rgba(0,0,0,0.15)] border border-[var(--glass-border)] rounded-xl px-3.5 py-2 text-xs text-[var(--text-color)] focus:border-[var(--main-color)] outline-none transition-all resize-none"
            />
          </div>

          <AnimatePresence>
            {error && (
              <motion.div 
                initial={{ opacity: 0, y: -5 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
                className="p-2.5 rounded-lg bg-[rgba(202,71,84,0.12)] text-[var(--error-color)] text-xs font-semibold"
              >
                {error}
              </motion.div>
            )}
          </AnimatePresence>

          <button
            type="submit"
            className="w-full py-2.5 bg-[var(--main-color)] text-[var(--bg-color)] font-bold rounded-xl text-sm transition-all transform hover:-translate-y-0.5 shadow-md cursor-pointer hover:shadow-lg"
          >
            Save Collection
          </button>
        </form>

        {/* Info panel */}
        <div className="glass-panel p-5 text-xs text-[var(--sub-color)] flex flex-col gap-3">
          <div className="flex items-center gap-2 text-[var(--text-color)] font-semibold">
            <Info size={14} className="text-[var(--main-color)]" />
            Target Vocabulary Training
          </div>
          <p>• Programmers can paste in common function names, variables, or language signatures.</p>
          <p>• Language learners can practice custom verbs or common sentence fragments.</p>
          <p>• Speedrunners can input lists of keys that feel slow on heatmaps to improve speed consistency.</p>
        </div>
      </div>

      {/* List panel: Show custom collections */}
      <div className="flex flex-col gap-4 md:col-span-2">
        <div className="flex items-center justify-between">
          <h3 className="text-lg font-bold text-[var(--text-color)] flex items-center gap-2">
            <Sparkles size={18} className="text-[var(--main-color)]" />
            Custom Word Collections
          </h3>
          <span className="text-xs font-mono text-[var(--sub-color)] bg-[rgba(255,255,255,0.02)] border border-[var(--glass-border)] px-3 py-1 rounded-full">
            {customCollections.length} Lists Ready
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 max-h-[500px] overflow-y-auto pr-2">
          {customCollections.map((col) => {
            const isActive = col.id === selectedCollectionId;
            const wordCount = col.words.split(' ').length;

            return (
              <div
                key={col.id}
                className={`glass-panel p-5 flex flex-col gap-4 border transition-all justify-between ${
                  isActive 
                    ? 'border-[var(--main-color)] bg-[rgba(226,183,20,0.02)]' 
                    : 'border-[var(--glass-border)] hover:bg-[rgba(255,255,255,0.01)]'
                }`}
              >
                <div>
                  <div className="flex items-start justify-between gap-4">
                    <h4 className="font-bold text-[var(--text-color)] text-md truncate pr-4">{col.title}</h4>
                    {/* Delete button (don't allow deleting base template lists if preferred, but allow all custom ones) */}
                    {col.id.startsWith('col-') && (
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          deleteCollection(col.id);
                        }}
                        className="text-[var(--sub-color)] hover:text-[var(--error-color)] p-1 rounded-md hover:bg-[rgba(202,71,84,0.08)] transition-all cursor-pointer"
                        title="Delete collection"
                      >
                        <Trash2 size={14} />
                      </button>
                    )}
                  </div>
                  <span className="text-[10px] font-mono text-[var(--sub-color)] bg-[rgba(255,255,255,0.03)] px-2 py-0.5 rounded border border-[var(--glass-border)] mt-1.5 inline-block">
                    {wordCount} words
                  </span>
                  
                  {/* Word previews */}
                  <p className="text-xs text-[var(--sub-color)] font-mono line-clamp-3 mt-3 bg-[rgba(0,0,0,0.1)] p-2 rounded-lg border border-[var(--glass-border)]">
                    {col.words}
                  </p>
                </div>

                <div className="flex justify-end pt-2 border-t border-[rgba(255,255,255,0.03)]">
                  <button
                    onClick={() => {
                      setSelectedCollection(col.id);
                      setMode('custom');
                      onSelectCollection();
                    }}
                    className={`flex items-center gap-1.5 text-xs font-semibold py-1.5 px-4 rounded-xl cursor-pointer transition-all ${
                      isActive 
                        ? 'bg-[var(--main-color)] text-[var(--bg-color)] shadow-md' 
                        : 'border border-[var(--glass-border)] text-[var(--text-color)] hover:bg-[rgba(255,255,255,0.04)]'
                    }`}
                  >
                    <Play size={12} fill={isActive ? "var(--bg-color)" : "none"} />
                    Practice List
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </div>

    </div>
  );
}
