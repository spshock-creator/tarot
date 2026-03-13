# AI 偉特塔羅靈感導航系統 (Project Tarot Insight) 軟體設計文件 (SDD)

## 文件資訊
| 項目 | 內容 |
|------|------|
| 文件版本 | 1.0 |
| 建立日期 | 2023-10-27 |
| 對應 PRD 版本 | 1.0 |
| 文件狀態 | 已核准 |

---

## 1. 簡介

### 1.1 文件目的
本文件旨在將「AI 偉特塔羅靈感導航系統」的產品需求轉化為具體的技術實作規格。本文件詳細定義了系統架構、資料模型、模組介面及 API 規格，為開發團隊（前端、後端、AI 工程師）提供統一的實作準則，並可作為 AI Coding Agent 自動化開發的基礎指令集。

### 1.2 專案概述
- **專案目標**：結合 GPT-4 的深度語意理解與 Three.js 的 3D 擬真視覺，打造一個沉浸式的數位塔羅占卜平台。
- **核心功能摘要**：擬真 3D 抽牌、AI 自動化解牌、智慧追問系統、儀式感導引流程。
- **預期使用者**：對生活感到迷惘、尋求心理指引但不懂塔羅理論的普羅大眾。

### 1.3 系統範圍
- **系統邊界**：本系統為一個響應式 Web 應用程式，包含前端展示層、後端邏輯層、AI 整合層與持久化資料層。
- **包含的功能**：3D 洗牌抽牌動畫、正逆位判斷邏輯、AI 報告生成、Session 級別的對話記憶。
- **不包含的功能**：第三方支付（MVP 階段）、永久性會員帳號（MVP 僅使用 Session）、真人占卜師連線。

### 1.4 術語與縮寫
| 術語 | 定義 |
|------|------|
| RWS | Rider-Waite-Smith，偉特塔羅牌標準架構。 |
| Spread | 牌陣，如「時間之流」三張牌陣。 |
| Upright/Reversed | 正位與逆位，卡牌在抽牌時的方向。 |
| LLM | 大語言模型，此專案特指 GPT-4 Turbo。 |
| Context Memory | 上下文記憶，指 AI 能記住前一次占卜內容的能力。 |

---

## 2. 技術架構

### 2.1 技術選型總覽
| 層級 | 技術選擇 | 版本 | 選用理由 |
|------|----------|------|----------|
| 程式語言 | TypeScript | 5.x | 強型別確保大型專案的可維護性與減少運行錯誤。 |
| 前端框架 | React.js | 18.x | 組件化開發，生態系豐富。 |
| 後端框架 | NestJS | 10.x | 企業級 Node.js 框架，提供清晰的架構與依賴注入。 |
| 資料庫 | PostgreSQL | 15.x | 強大的關聯運算，適合處理牌陣與對話關聯。 |
| ORM | Prisma | 5.x | 極佳的開發者體驗，與 TypeScript 高度整合。 |
| 3D 引擎 | Three.js / React Three Fiber | - | 實現超擬真卡牌材質、翻轉與物理動畫。 |
| 動畫庫 | Framer Motion | 10.x | 處理 UI 介面的平滑過度與微交互。 |
| AI 整合 | OpenAI SDK | - | 串接 GPT-4 Turbo 進行解牌。 |
| 快取 | Redis | 7.x | 存儲 Session 與 AI 對話 Context。 |

### 2.2 系統架構圖

```
┌─────────────────────────────────────────────────────────────┐
│                    用戶端 (Responsive Web)                    │
│  ┌──────────────┐  ┌──────────────┐  ┌───────────────────┐  │
│  │ React UI 層  │  │ Framer Motion│  │ Three.js 3D 畫布  │  │
│  └──────────────┘  └──────────────┘  └───────────────────┘  │
└──────────────────────────────┬──────────────────────────────┘
                               │ HTTPS / WebSocket (Stream)
                               ▼
┌─────────────────────────────────────────────────────────────┐
│                    API 網關 / 後端服務 (NestJS)              │
│  ┌────────────┐  ┌──────────────┐  ┌──────────────┐         │
│  │ Auth Guard │  │ Tarot Engine │  │ AI Orchestrator│         │
│  └────────────┘  └──────────────┘  └──────────────┘         │
└──────┬───────────────────────┬──────────────────────┬───────┘
       │                       │                      │
       ▼                       ▼                      ▼
┌──────────────┐       ┌──────────────┐       ┌──────────────┐
│  PostgreSQL  │       │    Redis     │       │ OpenAI GPT-4 │
│ (永久資料)    │       │ (Session/Cache)│      │ (推理引擎)    │
└──────────────┘       └──────────────┘       └──────────────┘
```

### 2.3 目錄結構
```
project-tarot-insight/
├── apps/
│   ├── web/ (Frontend - React)
│   │   ├── src/
│   │   │   ├── components/ (3D Card, UI Elements)
│   │   │   ├── hooks/ (useTarot, useAI)
│   │   │   ├── store/ (Zustand/Redux)
│   │   │   └── canvas/ (Three.js components)
│   └── api/ (Backend - NestJS)
│       ├── src/
│       │   ├── tarot/ (Deck logic, Spreads)
│       │   ├── ai/ (Prompt engineering, GPT stream)
│       │   ├── session/ (Management)
│       │   └── common/ (Filters, Interceptors)
├── libs/ (Shared Types, Constants)
├── prisma/ (Schema & Migrations)
└── docker-compose.yml
```

---

## 3. 資料設計

### 3.1 資料庫選型
- **選用資料庫**：PostgreSQL
- **選用理由**：塔羅占卜涉及複雜的「牌陣-位置-卡牌」關聯，PostgreSQL 的 JSONB 支援與關聯完整性有利於存儲多樣化的牌陣配置。
- **連線方式**：透過 Prisma Client 進行連線池管理。

### 3.2 實體關係圖 (ER Diagram)

```
[UserSession] 1 ──── * [DivinationRecord]
    │
    └── 1 ──── * [ChatMessage]

[DivinationRecord] 1 ──── * [DrawnCard]
    │
    └── 1 ──── 1 [AIInterpretation]

[CardMaster] 1 ──── * [DrawnCard]
```

### 3.3 資料表設計

**Table: `CardMaster` (靜態卡牌資料)**
| 欄位名稱 | 資料型態 | 允許 NULL | 說明 |
|----------|----------|-----------|------|
| id | Int | NO | PK, 1-78 |
| name_zh | String | NO | 牌名 (例: 愚者) |
| arcana | String | NO | 大秘儀/小秘儀 |
| suit | String | YES | 權杖/聖杯/寶劍/錢幣 |
| img_url | String | NO | S3 高解析度圖資路徑 |

**Table: `DivinationRecord` (占卜紀錄)**
| 欄位名稱 | 資料型態 | 允許 NULL | 說明 |
|----------|----------|-----------|------|
| id | UUID | NO | PK |
| session_id | String | NO | 連結用戶 Session |
| question | Text | NO | 用戶輸入的問題 |
| spread_type | Enum | NO | TIME_FLOW, HEXAGRAM, etc. |
| created_at | DateTime | NO | 占卜時間 |

**Table: `DrawnCard` (抽出的牌實例)**
| 欄位名稱 | 資料型態 | 允許 NULL | 說明 |
|----------|----------|-----------|------|
| id | UUID | NO | PK |
| record_id | UUID | NO | 關聯之占卜紀錄 |
| card_id | Int | NO | 關聯之卡牌主表 |
| position | Int | NO | 牌陣中的序號/位置 |
| is_reversed | Boolean | NO | 是否為逆位 |

### 3.4 資料關聯
- `DrawnCard` 透過 `record_id` 強烈關聯至 `DivinationRecord`，若刪除紀錄則連帶刪除抽牌結果。
- `AIInterpretation` 以 JSONB 格式存儲於 `DivinationRecord` 中，以減少 Join 操作。

---

## 4. 模組設計

### 4.1 模組總覽
| 模組名稱 | 檔案路徑 | 職責 | 依賴模組 |
|----------|----------|------|----------|
| TarotEngine | `api/tarot/` | 處理隨機洗牌、牌陣選擇、正逆位計算 | None |
| AIOrchestrator| `api/ai/` | Prompt 組裝、呼叫 LLM、流式回傳處理 | TarotEngine |
| RitualService | `api/session/` | 管理占卜前的儀式狀態 (冥想、呼吸) | None |
| RenderEngine | `web/canvas/` | 負責 3D 卡牌渲染、物理翻牌效果 | React |

### 4.2 TarotEngine (`tarot.service.ts`)

**職責：** 核心占卜邏輯，確保隨機性與神祕學邏輯正確。

**類別定義：**
```typescript
class TarotService {
  /** 
   * 根據牌陣類型隨機抽取卡牌
   * @param spreadType 牌陣枚舉
   * @returns 包含卡牌 ID、位置、正逆位的陣列
   */
  drawCards(spreadType: SpreadType): DrawnCardResult[] {
    const cardCount = SPREAD_CONFIG[spreadType].count;
    const deck = Array.from({ length: 78 }, (_, i) => i + 1);
    const shuffled = this.fisherYatesShuffle(deck);
    
    return shuffled.slice(0, cardCount).map((cardId, index) => ({
      cardId,
      position: index,
      isReversed: Math.random() > 0.5
    }));
  }

  private fisherYatesShuffle(array: number[]): number[] {
    // 實作洗牌演算法
  }
}
```

### 4.3 AIOrchestrator (`ai-interpretation.service.ts`)

**職責：** 將牌面數據轉化為人類可讀的溫暖報告。

**核心流程：**
1. 接收 `question` 與 `DrawnCards[]`。
2. 根據 `spreadType` 檢索對應的 Prompt Template。
3. 注入系統指令（如：「你是一位溫柔且專業的塔羅占卜師...」）。
4. 呼叫 OpenAI `chat.completions.create`。
5. 使用 Server-Sent Events (SSE) 將內容串流至前端。

---

## 5. 介面設計

### 5.1 使用者介面 (UI) 設計

**頁面清單：**
| 頁面名稱 | 路徑 | 功能說明 | 主要元件 |
|----------|------|----------|----------|
| 登陸/分類頁 | `/` | 選擇問卜領域、輸入問題 | CategoryGrid, QuestionInput |
| 儀式/洗牌頁 | `/ritual` | 3D 洗牌、冥想引導 | ThreeCanvas, BreathGuide |
| 解牌結果頁 | `/result` | 展示 3D 牌陣、AI 逐字生成報告 | CardDisplay, FloatingReport |

**頁面詳細設計：[解牌結果頁]**
- **互動行為**: 
  1. 頁面加載後，卡牌逐一翻開，觸發 3D 旋轉動畫。
  2. 動畫結束，右側淡入 AI 報告文字串流。
  3. 用戶點擊單張牌，Three.js 相機視角平滑移動（Tween.js）至該牌正面。
  4. 底部顯示「智慧追問」輸入框。

### 5.2 API 設計

**`POST /api/v1/divination/start`**
- **功能**: 初始化一次占卜，存儲問題並回傳抽牌結果。
- **請求格式**: `{ "question": "字串", "category": "LOVE" }`
- **回應格式**: 
  ```json
  {
    "recordId": "uuid",
    "spreadType": "TIME_FLOW",
    "cards": [
      { "id": 12, "pos": 0, "rev": false },
      { "id": 5, "pos": 1, "rev": true }
    ]
  }
  ```

**`GET /api/v1/divination/stream/{recordId}`**
- **功能**: 開啟 SSE 連線，獲取 AI 解牌報告。
- **回應格式**: `data: { "text": "在過去的位置...", "done": false }`

---

## 6. 安全設計

### 6.1 認證機制
- **MVP 方案**: 使用無狀態的短效 Session ID。用戶進入網頁時生成 `device_fingerprint` 結合 UUID 存入 Redis，有效期 24 小時。

### 6.2 資料安全
- **敏感資料處理**: 雖不收集實名資訊，但用戶問題可能包含私密資訊。後端需實作 `InputSanitizer` 過濾 HTML 標籤與 XSS。
- **OpenAI API Key**: 必須儲存於環境變數中，嚴禁洩露至前端。所有 AI 請求必須經由後端 Proxy。

---

## 7. 錯誤處理與日誌

### 7.1 錯誤處理策略
| 錯誤類型 | 處理方式 | 用戶提示 |
|----------|----------|----------|
| AI API 超時 | 重試機制 (3次) | 「占卜師正在沉思，請稍候...」 |
| 3D 初始化失敗 | 降級為 2D 圖片靜態展示 | 「您的設備不支援 3D，已切換至標準模式」 |
| 參數驗證錯誤 | 回傳 400 | 「請更詳細地描述您的問題」 |

---

## 8. 測試策略

### 8.1 測試範圍
- **單元測試**: TarotEngine 的隨機分布測試（確保 78 張牌出現機率均等）。
- **整合測試**: API 到 OpenAI 的 Mock 測試。
- **效能測試**: 模擬 100 位用戶同時請求 SSE 解牌。

---

## 9. 部署與運維

### 9.1 環境變數配置
- `DATABASE_URL`: Prisma 連線字串。
- `OPENAI_API_KEY`: GPT-4 金鑰。
- `REDIS_URL`: 用於 Session 與對話快取。
- `CDN_BASE_URL`: 存放 3D 模型與高解析度卡牌圖片的位址。

---

## 10. 實作路徑 (Implementation Roadmap)

### 階段 1: 基礎架構 (Week 1)
- [ ] 初始化 NestJS 與 React 專案。
- [ ] 設定 Prisma 模式並推播至 PostgreSQL。
- [ ] 實作 `TarotEngine` 隨機洗牌邏輯。

### 階段 2: 3D 視覺開發 (Week 2)
- [ ] 在 React Three Fiber 中建立卡牌模型。
- [ ] 實作洗牌動畫與翻牌物理效果。
- [ ] 整合 Framer Motion 進行 UI 轉場。

### 階段 3: AI 整合與串流 (Week 3)
- [ ] 設計塔羅專用的 System Prompt。
- [ ] 實作後端 SSE 串流介面。
- [ ] 前端實作 Typist 效果接收 AI 數據。

### 階段 4: 智慧追問與最佳化 (Week 4)
- [ ] 實作 Redis 緩存管理 Context。
- [ ] 完善分享圖卡生成功能 (Canvas API)。
- [ ] 進行行動端效能調優與相容性測試。

---

**[文件結尾]**