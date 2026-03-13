import { Injectable } from '@nestjs/common';

export enum SpreadType {
  TIME_FLOW = 'TIME_FLOW',
  HEXAGRAM = 'HEXAGRAM',
  V_HORSE_SHOE = 'V_HORSE_SHOE',
}

export interface DrawnCardResult {
  cardId: number;
  position: number;
  isReversed: boolean;
}

const SPREAD_CONFIG: Record<SpreadType, { count: number }> = {
  [SpreadType.TIME_FLOW]: { count: 3 },
  [SpreadType.HEXAGRAM]: { count: 7 },
  [SpreadType.V_HORSE_SHOE]: { count: 7 },
};

@Injectable()
export class TarotService {
  /**
   * 根據牌陣類型隨機抽取卡牌
   * @param spreadType 牌陣枚舉
   * @returns 包含卡牌 ID、位置、正逆位的陣列
   */
  drawCards(spreadType: SpreadType): DrawnCardResult[] {
    const config = SPREAD_CONFIG[spreadType];
    if (!config) {
      throw new Error(`Unsupported spread type: ${spreadType}`);
    }

    const cardCount = config.count;
    // 建立 78 張牌的牌組 (1-78)
    const deck = Array.from({ length: 78 }, (_, i) => i + 1);
    
    // 執行洗牌
    const shuffled = this.fisherYatesShuffle(deck);
    
    // 根據牌陣需求取出對應數量的牌
    return shuffled.slice(0, cardCount).map((cardId, index) => ({
      cardId,
      position: index,
      isReversed: Math.random() > 0.5, // 50% 機率正逆位
    }));
  }

  /**
   * 實作 Fisher-Yates 洗牌演算法以確保公平的隨機性
   */
  private fisherYatesShuffle(array: number[]): number[] {
    const result = [...array];
    for (let i = result.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [result[i], result[j]] = [result[j], result[i]];
    }
    return result;
  }
}
