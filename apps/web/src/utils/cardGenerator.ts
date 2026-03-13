export interface ShareData {
  question: string;
  cards: Array<{ name: string; isReversed: boolean }>;
  summary: string;
}

export const generateShareCard = async (data: ShareData): Promise<string> => {
  const canvas = document.createElement('canvas');
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('Could not get canvas context');

  // 設定畫布大小 (適合社交媒體分享)
  canvas.width = 1080;
  canvas.height = 1350;

  // 1. 繪製羊皮紙背景
  // 建立徑向漸層模擬紙張中心亮、邊緣暗的效果
  const bgGradient = ctx.createRadialGradient(
    canvas.width / 2, canvas.height / 2, 0,
    canvas.width / 2, canvas.height / 2, canvas.width
  );
  bgGradient.addColorStop(0, '#fdf5e6'); // 舊蕾絲色
  bgGradient.addColorStop(1, '#e0c090'); // 羊皮紙深色
  ctx.fillStyle = bgGradient;
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  // 模擬紙張紋理 (隨機雜點)
  ctx.fillStyle = 'rgba(139, 69, 19, 0.05)';
  for (let i = 0; i < 5000; i++) {
    ctx.fillRect(Math.random() * canvas.width, Math.random() * canvas.height, 2, 2);
  }

  // 2. 繪製金色邊框
  ctx.strokeStyle = '#d4af37';
  ctx.lineWidth = 15;
  ctx.strokeRect(40, 40, canvas.width - 80, canvas.height - 80);
  
  ctx.lineWidth = 3;
  ctx.strokeRect(65, 65, canvas.width - 130, canvas.height - 130);

  // 3. 繪製標題與問題
  ctx.fillStyle = '#2c3e50';
  ctx.textAlign = 'center';
  
  ctx.font = 'bold 60px serif';
  ctx.fillText('AI 塔羅靈魂導航', canvas.width / 2, 180);
  
  ctx.font = 'italic 36px serif';
  ctx.fillText(`問卜：「${data.question}」`, canvas.width / 2, 260);

  // 4. 繪製卡牌資訊
  ctx.font = 'bold 44px serif';
  data.cards.forEach((card, index) => {
    const y = 450 + index * 120;
    const posLabel = index === 0 ? '【過去】' : index === 1 ? '【現在】' : '【未來】';
    ctx.fillStyle = '#8b4513';
    ctx.fillText(`${posLabel} ${card.name} (${card.isReversed ? '逆位' : '正位'})`, canvas.width / 2, y);
  });

  // 5. 繪製 AI 解讀摘要 (自動換行)
  ctx.fillStyle = '#333';
  ctx.font = '32px serif';
  const summaryText = data.summary.slice(0, 150) + '...'; // 截取摘要
  wrapText(ctx, summaryText, canvas.width / 2, 850, 800, 50);

  // 6. 繪製底部裝飾
  ctx.fillStyle = '#d4af37';
  ctx.font = '28px serif';
  ctx.fillText('✧ 願星辰指引您的道路 ✧', canvas.width / 2, 1250);

  return canvas.toDataURL('image/png');
};

// 文字換行工具
function wrapText(ctx: CanvasRenderingContext2D, text: string, x: number, y: number, maxWidth: number, lineHeight: number) {
  const words = text.split('');
  let line = '';
  let currentY = y;

  for (let n = 0; n < words.length; n++) {
    const testLine = line + words[n];
    const metrics = ctx.measureText(testLine);
    const testWidth = metrics.width;
    if (testWidth > maxWidth && n > 0) {
      ctx.fillText(line, x, currentY);
      line = words[n];
      currentY += lineHeight;
    } else {
      line = testLine;
    }
  }
  ctx.fillText(line, x, currentY);
}
