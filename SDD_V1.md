# 軟體設計文件 (SDD) V1.0 - 實作版：AI 偉特塔羅靈感導航系統

## 1. 系統架構
本系統採用前後端分離架構，透過 HTTP 與 SSE (Server-Sent Events) 進行通訊。

*   **前端**：React 19 + TypeScript + Vite
    *   **3D 引擎**：React Three Fiber (@react-three/fiber)
    *   **動畫庫**：Framer Motion (UI 轉場)
    *   **通訊**：EventSource (SSE 串流)
*   **後端**：NestJS 11
    *   **核心模組**：`TarotModule` (洗牌邏輯), `AIModule` (解讀引擎)
    *   **技術棧**：RxJS (用於處理模擬串流)

## 2. 資料模型 (藍圖)
目前 MVP 階段使用 `sessions` 記憶體物件管理狀態，Prisma/PostgreSQL 模型已設計完成作為後續擴充使用：
*   `UserSession`: 管理用戶對話狀態。
*   `DivinationRecord`: 存儲每一次占卜的結果與報告。
*   `DrawnCard`: 紀錄抽出的卡牌 ID 與位置。

## 3. 模組設計細節

### 3.1 模擬 AI 解讀服務 (`AIInterpretationService`)
*   **輸入**：`question`, `cards[]`
*   **邏輯**：從內建的 78 張牌義資料庫中提取內容，並透過 `Observable` 與 `interval` 模擬逐字傳輸效果。
*   **輸出**：每 30-35ms 傳送一個字元的資料串流。

### 3.2 3D 卡牌元件 (`TarotCard`)
*   **渲染**：使用 `RoundedBox` 建立圓角卡牌，並手動定義 6 個面的材質。
*   **文字優化**：使用 `Text` 元件搭配 `outline` (白色描邊) 與 `color` (深褐色)，解決 3D 空間下的辨認度問題。
*   **物理感**：透過 `THREE.MathUtils.lerp` 實現 Y 軸抬升與旋轉的平滑動畫。

## 4. API 規格實作
*   `POST /api/v1/divination/start`: 初始化占卜，回傳 `recordId` 與牌陣。
*   `GET /api/v1/divination/stream/:recordId`: 建立 SSE 連線，獲取初始報告。
*   `POST /api/v1/divination/follow-up`: 提交追問問題。
*   `GET /api/v1/divination/stream-follow-up/:recordId/:followUpId`: 獲取追問的回應串流。

## 5. 響應式佈局邏輯
使用 `window.innerWidth` 動態偵測手機與桌機模式：
*   **Desktop**: `PerspectiveCamera` FOV 45, 相機高度 4, 報告位於右側。
*   **Mobile**: `PerspectiveCamera` FOV 55, 相機高度 6, 報告改為 `bottom: 0`, 寬度 100%。
