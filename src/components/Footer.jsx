import React from 'react';
import { Keyboard, Shield, HelpCircle, Heart } from 'lucide-react';
import { useTypingStore } from '../store/useTypingStore';

export default function Footer() {
  const { theme } = useTypingStore();

  return (
    <footer className="w-full py-8 mt-auto px-4 text-center text-xs text-[var(--sub-color)] border-t border-[var(--glass-border)] bg-[rgba(10,10,10,0.1)]">
      <div className="max-w-6xl mx-auto flex flex-col md:flex-row items-center justify-between gap-4">
        
        {/* Navigation tips */}
        <div className="flex items-center gap-4 flex-wrap justify-center font-mono">
          <div className="flex items-center gap-1.5">
            <kbd className="px-1.5 py-0.5 rounded bg-[rgba(255,255,255,0.03)] border border-[var(--glass-border)] text-[8px]">Tab</kbd>
            <span>restart test</span>
          </div>
          <div className="flex items-center gap-1.5">
            <kbd className="px-1.5 py-0.5 rounded bg-[rgba(255,255,255,0.03)] border border-[var(--glass-border)] text-[8px]">Space</kbd>
            <span>submit word / advance chapter</span>
          </div>
          <div className="flex items-center gap-1.5">
            <kbd className="px-1.5 py-0.5 rounded bg-[rgba(255,255,255,0.03)] border border-[var(--glass-border)] text-[8px]">Backspace</kbd>
            <span>character correction</span>
          </div>
        </div>

        {/* Brand credit */}
        <div className="flex items-center gap-1">
          <span>built with</span>
          <Heart size={10} className="text-[var(--main-color)] fill-[var(--main-color)] animate-pulse" />
          <span>for keyboard enthusiasts by</span>
          <a 
            href="#" 
            className="text-[var(--text-color)] font-semibold hover:text-[var(--main-color)] transition-all font-mono"
          >
            Senior Frontend Engineer
          </a>
        </div>

        {/* System parameters display */}
        <div className="flex items-center gap-4 text-[10px] uppercase tracking-wider font-semibold">
          <div className="flex items-center gap-1">
            <Shield size={12} className="text-[var(--main-color)]" />
            <span>Secure Sandboxed Sandbox</span>
          </div>
          <div className="border-l border-[var(--glass-border)] pl-4">
            <span>Theme: {theme}</span>
          </div>
        </div>

      </div>
    </footer>
  );
}
