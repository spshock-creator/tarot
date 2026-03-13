export enum SpreadType {
  TIME_FLOW = 'TIME_FLOW',
  HEXAGRAM = 'HEXAGRAM',
  V_HORSE_SHOE = 'V_HORSE_SHOE',
}

export interface SpreadConfig {
  count: number;
  name: string;
}

export const SPREAD_CONFIG: Record<SpreadType, SpreadConfig> = {
  [SpreadType.TIME_FLOW]: { count: 3, name: '時間之流' },
  [SpreadType.HEXAGRAM]: { count: 7, name: '六芒星' },
  [SpreadType.V_HORSE_SHOE]: { count: 7, name: 'V字型馬蹄鐵' },
};

export interface DrawnCardResult {
  cardId: number;
  position: number;
  isReversed: boolean;
}
