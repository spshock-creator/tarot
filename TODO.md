# AI 偉特塔羅靈感導航系統 (Project Tarot Insight) 開發任務清單 (TODO.md)

## 階段 1: 基礎架構 (基礎搭建)
- [x] 1-1 初始化 NestJS 與 React (apps/api, apps/web) @PRD @SDD
- [x] 1-2 設定 Prisma 模型 (schema.prisma) @SDD
- [x] 1-3 實作 TarotEngine 隨機洗牌邏輯 (api/tarot) @SDD
- [x] 1-4 建立共用型別 (libs/shared-types) @SDD

## 階段 2: 3D 視覺開發 (沉浸式體驗)
- [x] 2-1 在 React Three Fiber 中建立卡牌模型 @PRD @SDD
- [x] 2-2 實作洗牌動畫與翻牌物理效果 @PRD @SDD
- [x] 2-3 整合 Framer Motion 進行 UI 轉場 @PRD @SDD

## 階段 3: AI 整合與串流 (核心解牌)
- [x] 3-1 設計塔羅專用的 System Prompt @PRD @SDD
- [x] 3-2 實作模擬 AI 引擎與後端 API (api/ai) @SDD
- [x] 3-3 前端實作 Typist 效果接收 AI 數據 @PRD @SDD

## 階段 4: 智慧追問與最佳化 (延展性與細節)
- [x] 4-1 實作智慧追問對話系統 @SDD
- [x] 4-2 完善分享圖卡生成功能 (Canvas API) @PRD @SDD
- [x] 4-3 進行行動端效能調優與相容性測試 @PRD
