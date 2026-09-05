import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useTypingStore } from './store/useTypingStore';
import Navbar from './components/Navbar';
import TypingEngine from './components/TypingEngine';
import BookReader from './components/BookReader';
import CustomPractice from './components/CustomPractice';
import StatsDashboard from './components/StatsDashboard';
import SettingsModal from './components/SettingsModal';
import Footer from './components/Footer';

export default function App() {
  const [activeTab, setActiveTab] = useState('practice');
  const [activeSession, setActiveSession] = useState(null);
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  
  const { theme, addSessionToHistory } = useTypingStore();

  // Sync theme attribute on mount and change
  useEffect(() => {
    document.body.setAttribute('data-theme', theme);
  }, [theme]);

  // Handle typing session complete
  const handleSessionComplete = (stats) => {
    // Save to global Zustand logs history
    addSessionToHistory(stats);
    
    // Select this session as the active one to display
    setActiveSession(stats);
    
    // Slide to the Telemetry tab automatically
    setActiveTab('stats');
  };

  // Reset current session stats and restart practice
  const handleRestartPractice = () => {
    setActiveSession(null);
    setActiveTab('practice');
  };

  return (
    <div className="min-h-screen flex flex-col bg-color transition-colors duration-300">
      
      {/* Primary Navigation and Control Header */}
      <Navbar 
        activeTab={activeTab} 
        setActiveTab={setActiveTab}
        onOpenSettings={() => setIsSettingsOpen(true)}
      />

      {/* Main Sandbox Window */}
      <main className="flex-grow py-6 max-w-6xl w-full mx-auto px-4 md:px-8">
        <AnimatePresence mode="wait">
          <motion.div
            key={activeTab}
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -15 }}
            transition={{ duration: 0.25, ease: "easeInOut" }}
            className="transition-wrapper"
          >
            {activeTab === 'practice' && (
              <TypingEngine 
                onSessionComplete={handleSessionComplete}
                onOpenSettings={() => setIsSettingsOpen(true)}
              />
            )}

            {activeTab === 'books' && (
              <BookReader onSelectBook={() => setActiveTab('practice')} />
            )}

            {activeTab === 'custom' && (
              <CustomPractice onSelectCollection={() => setActiveTab('practice')} />
            )}

            {activeTab === 'stats' && (
              <StatsDashboard 
                activeSession={activeSession} 
                onRestart={handleRestartPractice} 
              />
            )}
          </motion.div>
        </AnimatePresence>
      </main>

      {/* Settings Modal */}
      <SettingsModal
        isOpen={isSettingsOpen}
        onClose={() => setIsSettingsOpen(false)}
      />

      {/* Telemetric Shortcut & Branding Footer */}
      <Footer />
    </div>
  );
}
