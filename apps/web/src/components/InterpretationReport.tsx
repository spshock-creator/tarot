import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ScrollText, Sparkles, Send, MessageCircle, Share2, ChevronDown } from 'lucide-react';
import { generateShareCard } from '../utils/cardGenerator';

interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  isStreaming?: boolean;
}

interface Props {
  recordId: string;
}

const InterpretationReport: React.FC<Props> = ({ recordId }) => {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [inputText, setInputText] = useState('');
  const [isAiTyping, setIsAiTyping] = useState(false);
  const [isGeneratingImg, setIsGeneratingImg] = useState(false);
  const [isMobile, setIsMobile] = useState(window.innerWidth < 768);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleResize = () => setIsMobile(window.innerWidth < 768);
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  // 初始化首次解讀
  useEffect(() => {
    const initialId = `init_${recordId}`;
    setMessages([{ id: initialId, role: 'assistant', content: '', isStreaming: true }]);
    setIsAiTyping(true);

    const eventSource = new EventSource(`http://localhost:3002/api/v1/divination/stream/${recordId}`);
    eventSource.onmessage = (event) => {
      const data = JSON.parse(event.data);
      if (data.text) {
        setMessages(prev => {
          const last = prev[prev.length - 1];
          if (last && last.id === initialId) {
            return [...prev.slice(0, -1), { ...last, content: last.content + data.text }];
          }
          return prev;
        });
      }
    };
    eventSource.onerror = () => {
      setMessages(prev => prev.map(m => m.id === initialId ? { ...m, isStreaming: false } : m));
      setIsAiTyping(false);
      eventSource.close();
    };
    return () => eventSource.close();
  }, [recordId]);

  const handleFollowUp = async () => {
    if (!inputText.trim() || isAiTyping) return;
    const userMsg = { id: Date.now().toString(), role: 'user', content: inputText } as ChatMessage;
    setMessages(prev => [...prev, userMsg]);
    const currentInput = inputText;
    setInputText('');
    setIsAiTyping(true);

    try {
      const res = await fetch('http://localhost:3002/api/v1/divination/follow-up', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ recordId, question: currentInput })
      });
      const { followUpId } = await res.json();
      const aiMsgId = `ai_${followUpId}`;
      setMessages(prev => [...prev, { id: aiMsgId, role: 'assistant', content: '', isStreaming: true }]);
      const eventSource = new EventSource(`http://localhost:3002/api/v1/divination/stream-follow-up/${recordId}/${followUpId}`);
      eventSource.onmessage = (event) => {
        const data = JSON.parse(event.data);
        if (data.text) {
          setMessages(prev => {
            const last = prev[prev.length - 1];
            if (last && last.id === aiMsgId) return [...prev.slice(0, -1), { ...last, content: last.content + data.text }];
            return prev;
          });
        }
      };
      eventSource.onerror = () => {
        setMessages(prev => prev.map(m => m.id === aiMsgId ? { ...m, isStreaming: false } : m));
        setIsAiTyping(false);
        eventSource.close();
      };
    } catch (err) {
      setIsAiTyping(false);
    }
  };

  const handleShare = async () => {
    if (messages.length === 0 || isGeneratingImg) return;
    setIsGeneratingImg(true);
    try {
      const shareData = {
        question: '目前的整體指引',
        cards: [{ name: '月亮', isReversed: false }, { name: '太陽', isReversed: false }, { name: '星星', isReversed: true }],
        summary: messages[0].content
      };
      const imgData = await generateShareCard(shareData);
      const link = document.createElement('a');
      link.href = imgData;
      link.download = `Tarot_Insight_${Date.now()}.png`;
      link.click();
    } catch (err) {
      console.error(err);
    } finally {
      setIsGeneratingImg(false);
    }
  };

  useEffect(() => {
    if (scrollRef.current) scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
  }, [messages]);

  return (
    <motion.div
      initial={isMobile ? { y: '100%' } : { x: 400, opacity: 0 }}
      animate={isMobile ? { y: 0 } : { x: 0, opacity: 1 }}
      style={{
        position: 'absolute',
        bottom: isMobile ? 0 : '20px',
        right: isMobile ? 0 : '20px',
        width: isMobile ? '100%' : '380px',
        height: isMobile ? '60vh' : 'calc(100vh - 40px)',
        background: 'rgba(0, 0, 0, 0.85)',
        backdropFilter: 'blur(20px)',
        borderRadius: isMobile ? '24px 24px 0 0' : '24px',
        border: '1px solid rgba(212, 175, 55, 0.3)',
        display: 'flex',
        flexDirection: 'column',
        zIndex: 1000,
        boxShadow: '0 -10px 40px rgba(0,0,0,0.5)'
      }}
    >
      <div style={{ padding: '15px 20px', borderBottom: '1px solid rgba(212, 175, 55, 0.2)', display: 'flex', alignItems: 'center', gap: '12px', color: '#d4af37' }}>
        {isMobile && <ChevronDown size={24} style={{ opacity: 0.5 }} />}
        <ScrollText size={20} />
        <span style={{ fontWeight: 'bold', flex: 1, fontSize: isMobile ? '0.9rem' : '1rem' }}>星辰解讀報告</span>
        <button onClick={handleShare} disabled={isAiTyping || messages.length === 0} style={{ background: 'none', border: 'none', color: '#d4af37', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '5px', fontSize: '0.8rem' }}>
          <Share2 size={18} />
          {!isMobile && (isGeneratingImg ? '繪製中...' : '分享')}
        </button>
      </div>

      <div ref={scrollRef} style={{ flex: 1, padding: '20px', overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: '15px' }}>
        {messages.map((msg) => (
          <div key={msg.id} style={{
            alignSelf: msg.role === 'user' ? 'flex-end' : 'flex-start',
            maxWidth: '90%',
            background: msg.role === 'user' ? 'rgba(212, 175, 55, 0.15)' : 'transparent',
            padding: msg.role === 'user' ? '10px 14px' : '0',
            borderRadius: '12px',
            border: msg.role === 'user' ? '1px solid rgba(212, 175, 55, 0.3)' : 'none',
            color: msg.role === 'user' ? '#fff' : 'rgba(255, 255, 255, 0.9)',
            fontSize: isMobile ? '0.9rem' : '0.95rem',
            lineHeight: '1.6'
          }}>
            {msg.role === 'assistant' && (
              <div style={{ display: 'flex', gap: '6px', marginBottom: '5px', color: '#d4af37', fontSize: '0.75rem', opacity: 0.8 }}>
                <MessageCircle size={12} /> 塔羅占卜師
              </div>
            )}
            {msg.content}
            {msg.isStreaming && <motion.span animate={{ opacity: [1, 0] }} transition={{ duration: 0.8, repeat: Infinity }} style={{ display: 'inline-block', width: '6px', height: '14px', background: '#d4af37', marginLeft: '4px' }} />}
          </div>
        ))}
      </div>

      <div style={{ padding: '15px 20px', borderTop: '1px solid rgba(212, 175, 55, 0.1)', background: 'rgba(255, 255, 255, 0.03)' }}>
        <div style={{ display: 'flex', gap: '10px', background: 'rgba(0,0,0,0.3)', padding: '10px 15px', borderRadius: '20px', border: '1px solid rgba(212, 175, 55, 0.2)' }}>
          <input
            type="text"
            value={inputText}
            onChange={(e) => setInputText(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && handleFollowUp()}
            placeholder={isAiTyping ? "思考中..." : "向星辰追問..."}
            disabled={isAiTyping}
            style={{ flex: 1, background: 'none', border: 'none', color: 'white', outline: 'none', fontSize: '0.9rem' }}
          />
          <button onClick={handleFollowUp} disabled={isAiTyping || !inputText.trim()} style={{ background: 'none', border: 'none', color: '#d4af37' }}>
            <Send size={18} />
          </button>
        </div>
      </div>
    </motion.div>
  );
};

export default InterpretationReport;
