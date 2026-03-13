import React from 'react';
import { motion } from 'framer-motion';
import { Heart, Briefcase, Sparkles } from 'lucide-react';

interface Category {
  id: string;
  name: string;
  icon: React.ReactNode;
  color: string;
  description: string;
}

const categories: Category[] = [
  { id: 'LOVE', name: '感情問卜', icon: <Heart size={32} />, color: '#ff758c', description: '探索關係與緣分的指引' },
  { id: 'CAREER', name: '事業發展', icon: <Briefcase size={32} />, color: '#4facfe', description: '洞察職場機遇與未來的抉擇' },
  { id: 'LUCK', name: '綜合運勢', icon: <Sparkles size={32} />, color: '#f9d423', description: '掌握每日能量與好運的流動' },
];

interface Props {
  onSelect: (id: string) => void;
}

const CategorySelection: React.FC<Props> = ({ onSelect }) => {
  return (
    <motion.div 
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0, y: -20 }}
      style={{
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        minHeight: '100vh',
        width: '100%',
        background: '#0a0a0a',
        color: 'white',
        padding: '20px',
        boxSizing: 'border-box',
        overflowY: 'auto'
      }}
    >
      <motion.h1
        initial={{ y: -30, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        style={{
          fontSize: 'clamp(1.8rem, 5vw, 2.5rem)',
          marginBottom: '10px',
          textAlign: 'center',
          color: '#d4af37',
          fontWeight: 'bold'
        }}
      >
        AI 塔羅靈魂導航
      </motion.h1>
      
      <motion.p
        style={{ marginBottom: '40px', fontSize: '1rem', opacity: 0.7, textAlign: 'center' }}
      >
        請靜下心，選擇您想要探索的領域
      </motion.p>

      <div style={{ 
        display: 'grid', 
        gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))',
        gap: '20px', 
        width: '100%',
        maxWidth: '1000px'
      }}>
        {categories.map((cat, index) => (
          <motion.div
            key={cat.id}
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            onClick={() => onSelect(cat.id)}
            style={{
              padding: '25px',
              background: 'rgba(255, 255, 255, 0.05)',
              borderRadius: '20px',
              border: '1px solid rgba(212, 175, 55, 0.2)',
              cursor: 'pointer',
              textAlign: 'center',
              backdropFilter: 'blur(10px)',
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center'
            }}
          >
            <div style={{ marginBottom: '15px', color: cat.color }}>{cat.icon}</div>
            <h3 style={{ fontSize: '1.3rem', marginBottom: '8px' }}>{cat.name}</h3>
            <p style={{ fontSize: '0.85rem', color: 'rgba(255,255,255,0.5)' }}>{cat.description}</p>
          </motion.div>
        ))}
      </div>
    </motion.div>
  );
};

export default CategorySelection;
