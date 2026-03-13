import React, { Suspense, useState, useEffect } from 'react';
import { Canvas } from '@react-three/fiber';
import { OrbitControls, PerspectiveCamera, Environment, ContactShadows, Float, Html } from '@react-three/drei';
import { AnimatePresence } from 'framer-motion';
import TarotCard from './TarotCard';
import InterpretationReport from '../InterpretationReport';

interface CardData {
  id: number;
  name: string;
  pos: number;
  rev: boolean;
}

// 完整 78 張偉特塔羅牌對照表 (同步後端)
const FULL_TAROT_NAMES: Record<number, string> = {
  1: '愚者', 2: '魔術師', 3: '女祭司', 4: '女皇', 5: '皇帝', 6: '教皇', 7: '戀人', 8: '戰車', 9: '力量', 10: '隱士', 11: '命運之輪', 12: '正義', 13: '倒吊人', 14: '死神', 15: '節制', 16: '惡魔', 17: '高塔', 18: '星星', 19: '月亮', 20: '太陽', 21: '審判', 22: '世界',
  23: '權杖一', 24: '權杖二', 25: '權杖三', 26: '權杖四', 27: '權杖五', 28: '權杖六', 29: '權杖七', 30: '權杖八', 31: '權杖九', 32: '權杖十', 33: '權杖侍者', 34: '權杖騎士', 35: '權杖皇后', 36: '權杖國王',
  37: '聖杯一', 38: '聖杯二', 39: '聖杯三', 40: '聖杯四', 41: '聖杯五', 42: '聖杯六', 43: '聖杯七', 44: '聖杯八', 45: '聖杯九', 46: '聖杯十', 47: '聖杯侍者', 48: '聖杯騎士', 49: '聖杯皇后', 50: '聖杯國王',
  51: '寶劍一', 52: '寶劍二', 53: '寶劍三', 54: '寶劍四', 55: '寶劍五', 56: '寶劍六', 57: '寶劍七', 58: '寶劍八', 59: '寶劍九', 60: '寶劍十', 61: '寶劍侍者', 62: '寶劍騎士', 63: '寶劍皇后', 64: '寶劍國王',
  65: '錢幣一', 66: '錢幣二', 67: '錢幣三', 68: '錢幣四', 69: '錢幣五', 70: '錢幣六', 71: '錢幣七', 72: '錢幣八', 73: '錢幣九', 74: '錢幣十', 75: '錢幣侍者', 76: '錢幣騎士', 77: '錢幣皇后', 78: '錢幣國王'
};

const TarotScene: React.FC<{ category?: string }> = ({ category = 'GENERAL' }) => {
  const [recordId, setRecordId] = useState<string | null>(null);
  const [cards, setCards] = useState<CardData[]>([]);
  const [flippedCards, setFlippedCards] = useState<Record<number, boolean>>({});
  const [dealtCards, setDealtCards] = useState<Record<number, boolean>>({});
  const [isShuffling, setIsShuffling] = useState(true);
  const [showReport, setShowReport] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isMobile, setIsMobile] = useState(window.innerWidth < 768);

  useEffect(() => {
    const handleResize = () => setIsMobile(window.innerWidth < 768);
    window.addEventListener('resize', handleResize);
    
    const initDivination = async () => {
      try {
        const res = await fetch('http://localhost:3002/api/v1/divination/start', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ question: '目前的整體指引', category })
        });

        if (!res.ok) throw new Error(`連線失敗 (${res.status})`);
        
        const data = await res.json();
        if (!data.cards) throw new Error('API 資料異常');

        setRecordId(data.recordId);
        
        // 使用正確的 1-78 ID 進行映射，不再使用餘數
        const mappedCards = data.cards.map((c: any) => ({
          id: c.cardId,
          pos: c.position,
          rev: c.isReversed,
          name: FULL_TAROT_NAMES[c.cardId] || `未知卡牌(${c.cardId})`
        }));
        
        setCards(mappedCards);

        mappedCards.forEach((c: any, index: number) => {
          setTimeout(() => {
            setDealtCards(prev => ({ ...prev, [c.id]: true }));
            if (index === mappedCards.length - 1) setIsShuffling(false);
          }, index * 400 + 800);
        });
      } catch (err: any) {
        setError(err.message || '後端伺服器連線異常 (Port 3002)');
        setIsShuffling(false);
      }
    };

    initDivination();
    return () => window.removeEventListener('resize', handleResize);
  }, [category]);

  const toggleFlip = (id: number) => {
    setFlippedCards(prev => ({ ...prev, [id]: !prev[id] }));
    if (!showReport) setTimeout(() => setShowReport(true), 600);
  };

  const getPosByIndex = (index: number): [number, number, number] => {
    const gap = isMobile ? 2.2 : 3.2;
    const yOffset = isMobile ? 1.5 : 0;
    return [[-gap, yOffset, 0], [0, yOffset, 0], [gap, yOffset, 0]][index] as [number, number, number];
  };

  return (
    <div style={{ width: '100vw', height: '100vh', background: '#000', position: 'relative', overflow: 'hidden' }}>
      <Canvas shadows dpr={isMobile ? 1 : [1, 2]}>
        <Suspense fallback={<Html center><div style={{ color: '#d4af37' }}>引導星辰中...</div></Html>}>
          <PerspectiveCamera makeDefault position={[0, isMobile ? 6 : 4, 10]} fov={isMobile ? 55 : 45} />
          <ambientLight intensity={0.6} />
          <spotLight position={[10, 15, 10]} angle={0.3} penumbra={1} intensity={2} castShadow={!isMobile} />
          <pointLight position={[-5, 5, 5]} color="#ffffff" intensity={1} />
          <Environment preset="night" />

          {error ? (
            <Html center>
              <div style={{ color: '#ff4d4d', textAlign: 'center', background: 'rgba(0,0,0,0.9)', padding: '25px', borderRadius: '20px', border: '1px solid #ff4d4d', width: '280px' }}>
                <h3 style={{ margin: '0 0 10px 0' }}>⚠️ 儀式中斷</h3>
                <p style={{ fontSize: '0.9rem', marginBottom: '20px' }}>{error}</p>
                <button onClick={() => window.location.reload()} style={{ background: '#ff4d4d', color: 'white', border: 'none', padding: '10px 20px', borderRadius: '30px', cursor: 'pointer' }}>重新啟動</button>
              </div>
            </Html>
          ) : (
            <group position={[0, isMobile ? 1 : 0, 0]}>
              {cards.map((card, index) => (
                <Float key={`${card.id}-${index}`} speed={dealtCards[card.id] ? 2 : 0} rotationIntensity={0.2} floatIntensity={0.5}>
                  <TarotCard 
                    cardId={card.id}
                    name={card.name}
                    isFlipped={!!flippedCards[card.id]}
                    isReversed={card.rev}
                    targetPosition={getPosByIndex(index)}
                    isDealt={!!dealtCards[card.id]}
                    onClick={() => toggleFlip(card.id)}
                  />
                </Float>
              ))}
            </group>
          )}

          <ContactShadows position={[0, -2.5, 0]} opacity={0.4} scale={20} blur={2.5} far={4.5} />
          <OrbitControls enablePan={false} minDistance={5} maxDistance={20} maxPolarAngle={Math.PI / 2.1} enabled={!isShuffling && !error} />
        </Suspense>
      </Canvas>
      
      <AnimatePresence>
        {showReport && recordId && (
          <InterpretationReport recordId={recordId} key={`report-${recordId}`} />
        )}
      </AnimatePresence>

      {!error && !showReport && (
        <div style={{
          position: 'absolute',
          bottom: '10%',
          left: '50%',
          transform: 'translateX(-50%)',
          color: '#d4af37',
          textAlign: 'center',
          width: '90%',
          pointerEvents: 'none',
          opacity: isShuffling ? 0.5 : 1,
          transition: 'opacity 1s ease'
        }}>
          <div style={{ fontWeight: 'bold', fontSize: isMobile ? '1.2rem' : '1.5rem', letterSpacing: '2px' }}>
            {isShuffling ? "星辰正在為您排列..." : "AI 塔羅靈魂導航"}
          </div>
          <div style={{ fontSize: '0.9rem', opacity: 0.8, marginTop: '8px' }}>
            {isShuffling ? "請保持呼吸的平穩" : "點擊卡牌，揭示命運的解答"}
          </div>
        </div>
      )}
    </div>
  );
};

export default TarotScene;
