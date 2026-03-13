import { Injectable } from '@nestjs/common';
import { Observable, interval, map, take } from 'rxjs';

// 偉特塔羅牌 78 張全牌義資料庫
const TAROT_DICT: Record<number, { name: string; upright: string; reversed: string }> = {
  // 大秘儀 (1-22)
  1: { name: '愚者', upright: '新的開始、天真、信任、冒險。', reversed: '魯莽、猶豫、錯失機會。' },
  2: { name: '魔術師', upright: '創造力、行動力、意志展現、潛力。', reversed: '計畫受阻、溝通誤導、能力誤用。' },
  3: { name: '女祭司', upright: '直覺、神秘、內在智慧、沉靜。', reversed: '過度理智、秘密洩露、忽略直覺。' },
  4: { name: '女皇', upright: '豐盛、創造、母性、大自然的愛。', reversed: '缺乏安全感、依賴、創造停滯。' },
  5: { name: '皇帝', upright: '權威、結構、領導力、穩定。', reversed: '固執、控制欲過強、紀律渙散。' },
  6: { name: '教皇', upright: '傳統、儀式、靈性指引、教育。', reversed: '教條主義、反叛、打破陳規。' },
  7: { name: '戀人', upright: '愛情、和諧、價值觀的契合。', reversed: '情感疏離、選擇困難、不平衡。' },
  8: { name: '戰車', upright: '意志、勝利、克服困難、前進。', reversed: '失控、侵略性強、方向錯誤。' },
  9: { name: '力量', upright: '勇氣、耐心、溫柔的力量、韌性。', reversed: '懦弱、自我懷疑、情緒失控。' },
  10: { name: '隱士', upright: '反省、孤獨、尋求真理、引導。', reversed: '孤立、偏執、拒絕交流。' },
  11: { name: '命運之輪', upright: '轉變、循環、命運、好運。', reversed: '倒霉、抗拒改變、不穩定。' },
  12: { name: '正義', upright: '公平、真相、法律、因果。', reversed: '不公、偏見、逃避責任。' },
  13: { name: '倒吊人', upright: '犧牲、等待、新觀點、放手。', reversed: '徒勞、猶豫不決、拒絕成長。' },
  14: { name: '死神', upright: '結束、轉化、重生、大變動。', reversed: '停滯、抗拒結束、恐懼改變。' },
  15: { name: '節制', upright: '平衡、融合、節制、和諧。', reversed: '失衡、過度、缺乏穩定感。' },
  16: { name: '惡魔', upright: '束縛、誘惑、慾望、物質。', reversed: '覺醒、解脫、意識到束縛。' },
  17: { name: '高塔', upright: '驟變、崩潰、揭曉真相。', reversed: '延後崩潰、害怕改變、避免災難。' },
  18: { name: '星星', upright: '希望、平靜、靈感、療癒。', reversed: '失望、悲觀、靈感枯竭。' },
  19: { name: '月亮', upright: '不安、幻覺、直覺、潛意識。', reversed: '消除恐懼、真相大白、情緒平復。' },
  20: { name: '太陽', upright: '成功、活力、清晰、快樂。', reversed: '挫折、虛假、熱情消退。' },
  21: { name: '審判', upright: '覺醒、召喚、評估、重生。', reversed: '自我懷疑、逃避、錯誤判斷。' },
  22: { name: '世界', upright: '圓滿、達成、成功、旅程終點。', reversed: '尚未完成、缺乏閉合、目標受阻。' },
  
  // 權杖組 (23-36)
  23: { name: '權杖一', upright: '行動與熱情。', reversed: '啟動困難。' }, 24: { name: '權杖二', upright: '規劃與遠見。', reversed: '猶豫不決。' },
  25: { name: '權杖三', upright: '拓展與合作。', reversed: '計畫受阻。' }, 26: { name: '權杖四', upright: '穩定與慶祝。', reversed: '基礎不穩。' },
  27: { name: '權杖五', upright: '競爭與混亂。', reversed: '平息紛爭。' }, 28: { name: '權杖六', upright: '勝利與認可。', reversed: '自負失落。' },
  29: { name: '權杖七', upright: '防禦與立場。', reversed: '倍感壓力。' }, 30: { name: '權杖八', upright: '迅速與訊息。', reversed: '進度緩慢。' },
  31: { name: '權杖九', upright: '韌性與防禦。', reversed: '疲憊消沉。' }, 32: { name: '權杖十', upright: '壓力與重擔。', reversed: '卸下重擔。' },
  33: { name: '權杖侍者', upright: '熱情點子。', reversed: '缺乏動力。' }, 34: { name: '權杖騎士', upright: '冒險衝勁。', reversed: '魯莽行事。' },
  35: { name: '權杖皇后', upright: '自信社交。', reversed: '暴躁自負。' }, 36: { name: '權杖國王', upright: '領導遠見。', reversed: '獨裁專制。' },

  // 聖杯組 (37-50)
  37: { name: '聖杯一', upright: '愛的新開端。', reversed: '情感乾涸。' }, 38: { name: '聖杯二', upright: '和諧吸引。', reversed: '情感衝突。' },
  39: { name: '聖杯三', upright: '慶祝社交。', reversed: '流言蜚語。' }, 40: { name: '聖杯四', upright: '退縮倦怠。', reversed: '重新投入。' },
  41: { name: '聖杯五', upright: '悲傷失落。', reversed: '接受現實。' }, 42: { name: '聖杯六', upright: '懷舊童真。', reversed: '沉溺過去。' },
  43: { name: '聖杯七', upright: '幻想選擇。', reversed: '看清現實。' }, 44: { name: '聖杯八', upright: '離去尋求。', reversed: '不敢放手。' },
  45: { name: '聖杯九', upright: '願望達成。', reversed: '自滿虛榮。' }, 46: { name: '聖杯十', upright: '家庭圓滿。', reversed: '失和衝突。' },
  47: { name: '聖杯侍者', upright: '浪漫訊息。', reversed: '情緒脆弱。' }, 48: { name: '聖杯騎士', upright: '邀約夢想。', reversed: '虛情假意。' },
  49: { name: '聖杯皇后', upright: '溫柔直覺。', reversed: '過度敏感。' }, 50: { name: '聖杯國王', upright: '掌控寬容。', reversed: '冷酷操控。' },

  // 寶劍組 (51-64)
  51: { name: '寶劍一', upright: '理智突破。', reversed: '思考混亂。' }, 52: { name: '寶劍二', upright: '僵局平衡。', reversed: '打破僵局。' },
  53: { name: '寶劍三', upright: '心碎悲傷。', reversed: '療癒釋懷。' }, 54: { name: '寶劍四', upright: '休息恢復。', reversed: '焦慮不安。' },
  55: { name: '寶劍五', upright: '失敗衝突。', reversed: '和解放下。' }, 56: { name: '寶劍六', upright: '過渡離開。', reversed: '卡在原地。' },
  57: { name: '寶劍七', upright: '策略隱瞞。', reversed: '坦誠面對。' }, 58: { name: '寶劍八', upright: '束縛被困。', reversed: '尋找出路。' },
  59: { name: '寶劍九', upright: '焦慮噩夢。', reversed: '接受指引。' }, 60: { name: '寶劍十', upright: '崩潰結束。', reversed: '復甦開始。' },
  61: { name: '寶劍侍者', upright: '警覺好奇。', reversed: '言詞傷人。' }, 62: { name: '寶劍騎士', upright: '果敢衝鋒。', reversed: '失去方向。' },
  63: { name: '寶劍皇后', upright: '正直理智。', reversed: '冷漠嚴苛。' }, 64: { name: '寶劍國王', upright: '權威真理。', reversed: '殘忍偏執。' },

  // 錢幣組 (65-78)
  65: { name: '錢幣一', upright: '財富機會。', reversed: '錯失良機。' }, 66: { name: '錢幣二', upright: '適應多工。', reversed: '忙亂失衡。' },
  67: { name: '錢幣三', upright: '團隊合作。', reversed: '動力不足。' }, 68: { name: '錢幣四', upright: '保守穩定。', reversed: '揮霍無度。' },
  69: { name: '錢幣五', upright: '困境孤立。', reversed: '好轉幫助。' }, 70: { name: '錢幣六', upright: '慈善分享。', reversed: '不公自私。' },
  71: { name: '錢幣七', upright: '耐心規劃。', reversed: '焦慮缺乏。' }, 72: { name: '錢幣八', upright: '勤奮磨練。', reversed: '完美主義。' },
  73: { name: '錢幣九', upright: '豐收獨立。', reversed: '依賴孤獨。' }, 74: { name: '錢幣十', upright: '遺產圓滿。', reversed: '家庭矛盾。' },
  75: { name: '錢幣侍者', upright: '學習穩定。', reversed: '缺乏耐心。' }, 76: { name: '錢幣騎士', upright: '穩健可靠。', reversed: '僵化缺乏。' },
  77: { name: '錢幣皇后', upright: '慷慨滋養。', reversed: '拜金忽視。' }, 78: { name: '錢幣國王', upright: '成就財富。', reversed: '貪婪失控。' }
};

@Injectable()
export class AIInterpretationService {
  /**
   * 專業級解牌報告 (生活化建議)
   */
  generateMockStream(question: string, cards: any[]): Observable<string> {
    const cardInfos = cards.map(c => {
      const base = TAROT_DICT[c.cardId] || { name: `卡牌${c.cardId}`, upright: '潛在能量。', reversed: '待解阻礙。' };
      return {
        ...base,
        isReversed: c.isReversed,
        meaning: c.isReversed ? base.reversed : base.upright
      };
    });

    const past = cardInfos[0];
    const present = cardInfos[1];
    const future = cardInfos[2];

    let report = `🌟 命運星圖已展開...\n\n`;
    report += `【牌陣主題總覽】\n這是一段關於「從過往累積轉向未來突破」的過程。目前你正站在「${present.name}」的十字路口，這不僅是挑戰，更是整合過去經驗的關鍵時機。\n\n`;
    report += `【牌義深度解析】\n`;
    report += `● 過去 (${past.name})：那時你處於「${past.meaning}」的狀態，這為現在打下了根基。\n`;
    report += `● 現在 (${present.name})：反映出你當下正經歷「${present.meaning}」，這需要你正視內心。\n`;
    report += `● 未來 (${future.name})：預示了只要穩定現狀，將會走向「${future.meaning}」的發展。\n\n`;

    report += `【綜合指引與建議】\n`;
    report += `說真的，看這組牌就像是在說你最近的心路歷程。之前你在「${past.name}」的影響下做了很多努力，雖然有過「${past.meaning.slice(0, -1)}」，但那些經驗現在都成了養分。`;
    report += `\n\n現在的「${present.name}」代表你目前最卡關的地方是「${present.meaning.slice(0, -1)}」。這不是要讓你焦慮，而是提醒你，是時候停下來想一想，是不是有些舊習慣該放下了？`;
    report += `\n\n「${future.name}」給了你一個很棒的預告：如果你願意在現在做出小小改變，未來就會朝著「${future.meaning.slice(0, -1)}」邁進。`;
    report += `\n\n建議：不要急著一次解決所有問題。試著把心裡擔心的事寫下來，當你把「${present.name}」的課題理順了，未來的「${future.name}」自然水到渠成。加油！✨`;

    return this.createStream(report);
  }

  /**
   * 模擬追問回應
   */
  generateFollowUpStream(question: string, history: any[]): Observable<string> {
    const response = `關於追問：「${question}」，這反映了您內心深處的渴望。建議您採取更為主動的姿態，目前的能量支持您做出正向改變。`;
    return this.createStream(response);
  }

  private createStream(text: string): Observable<string> {
    return interval(30).pipe(
      take(text.length),
      map(index => text[index])
    );
  }
}
