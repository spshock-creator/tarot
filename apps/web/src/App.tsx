import React, { useState } from 'react';
import { AnimatePresence } from 'framer-motion';
import CategorySelection from './components/CategorySelection';
import TarotScene from './components/canvas/TarotScene';
import './App.css';

type AppView = 'HOME' | 'DIVINATION';

function App() {
  const [view, setView] = useState<AppView>('HOME');
  const [category, setCategory] = useState<string | null>(null);

  const handleSelectCategory = (id: string) => {
    console.log('Category Selected:', id);
    setCategory(id);
    setView('DIVINATION');
  };

  const handleBackToHome = () => {
    setView('HOME');
    setCategory(null);
  };

  return (
    <div className="App" style={{ background: '#000', width: '100vw', height: '100vh', overflow: 'hidden' }}>
      <AnimatePresence mode="wait">
        {view === 'HOME' ? (
          <CategorySelection key="home" onSelect={handleSelectCategory} />
        ) : (
          <div key="divination-container" style={{ position: 'relative', width: '100%', height: '100%' }}>
            <TarotScene category={category || 'GENERAL'} key={`divination-${category}`} />
            
            {/* 返回按鈕 (MVP 導航) */}
            <button
              onClick={handleBackToHome}
              style={{
                position: 'absolute',
                top: '30px',
                left: '30px',
                background: 'rgba(255,255,255,0.1)',
                border: '1px solid rgba(212, 175, 55, 0.3)',
                color: '#d4af37',
                padding: '10px 20px',
                borderRadius: '30px',
                cursor: 'pointer',
                backdropFilter: 'blur(5px)',
                zIndex: 100,
                fontSize: '0.9rem',
                transition: 'all 0.3s ease'
              }}
            >
              ← 重啟引導
            </button>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}

export default App;
