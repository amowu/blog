---
title: 'Figma 也在做 spec-driven：設計端如何把 context 交給 AI'
description: 'Figma 在 Config India 2026 發表的 Specs、Guidelines、Code source 與 MCP，剛好對應程式碼端的 spec-driven 開發。用一個真實的價格方案案例，實測有沒有 Spec 對 AI 實作結果的差別。'
pubDate: 'Dec 16 2026'
heroImage: './cover.png'
heroImageAlt: 'Config India 2026 封面圖：Figma 標誌、Config India 2026 字樣與印度門'
categories: [Tech]
tags: [Figma, AI, Spec-Driven Development, MCP]
draft: true
---

這篇整理自我 2026-12-07 在公司內部的分享，主題是 Figma 在 Config India 2026 發表的新功能。

我不打算逐項介紹功能，而是想用一個觀點把它們串起來：**Figma 也在做 spec-driven**。程式碼端已經有人在寫 spec 把 context 交給 AI，這篇要看的是設計端怎麼做同一件事，以及實際用起來的效果。

文中每個功能都會標上證據等級：

- **實測**：我親自操作過，有產出
- **概念**：依官方文件說明，我沒有實際套用
- **未開放**：closed beta 或 preview，目前拿不到

## AI 對設計還是用猜的

先補一下脈絡。之前我在公司分享過 OpenSpec（主要參考《[SDD 規格驅動開發](https://kaochenlong.com/sdd-spec-driven-development)》這篇文章），結論是：AI 寫完程式說「我做完了」，但常常不是我們要的。問題不在模型不夠強，而是從頭到尾沒有人定義過什麼叫「完成」。

所以我們在程式碼端寫 spec：用 OpenSpec 在 `openspec/specs/` 寫行為規格，用 `DESIGN.md` 寫設計系統的規則。AI 開工前先讀這些，猜測的空間就小很多。spec 也把「為什麼這樣決定」留在 repo 裡，而不是某個人的腦袋裡。

但設計端呢？

現在 AI 已經可以透過 Figma MCP 直接讀設計稿，這很方便。但設計稿畫的是「長什麼樣子」，不會寫「為什麼這樣設計」，也不會寫「這個數字從哪裡來」。這些 context 散在 Figma 畫布上的註記、PRD、試算表，還有設計師和 PM 的腦袋裡。**AI 讀不到的地方，就只能猜。**

Config India 這次的發表，有一半就是在處理這件事。

## Config India 2026 的 7 項發表

官方一共發表 7 項。官方頁面沒有分組，下表的分組是我為了這篇的主軸整理的。狀態依官方《[What's new from Config India 2026](https://help.figma.com/hc/en-us/articles/43663368947863-What-s-new-from-Config-India-2026)》，查閱日期 2026-11-30。

| 分組      | 功能                       | 狀態          | 一句話                                                   |
| ------------------- | -------------------------- | ------------- | -------------------------------------------------------- |
| Build on the canvas | Code layers                | open beta     | 在畫布上放一個真的在跑的程式碼原型                       |
|                     | Payload in Figma           | available now | 給 Make 與 Code layers 的開源後端（資料庫、登入、CMS）   |
| Context for AI      | Figma Specs                | open beta     | 畫布上的文件編輯器，寫需求給人和 AI 讀                   |
|                     | Guidelines                 | open beta     | 掛在 design library 上的規則檔，AI 用 library 時自動讀   |
|                     | Code source                | closed beta   | 把 GitHub repo 或 npm 套件接到 design library            |
|                     | Figma MCP server           | available now | 外部 agent 讀寫 Figma：Spec、Code layer |
| Governance          | Centralized design systems | preview       | 把設計、程式碼 library 與 guidelines 整合成一個系統      |

這篇的重點在「Context for AI」這一組。Centralized design systems 由於還在 preview 階段，所以這篇不會聊。

## 程式碼端 ↔ Figma 端

把「Context for AI」這一組跟程式碼端放在一起看，會發現它們剛好一一對應：

<div class="my-8">
  <div class="grid grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)] items-center gap-x-3 gap-y-3 sm:gap-x-6">
    <div class="text-sm font-bold text-sky-500">程式碼端（我們已經有的）</div>
    <div></div>
    <div class="text-sm font-bold text-fuchsia-500">Figma 端（Config India 2026）</div>
    <div class="rounded-lg border-l-4 border-sky-500 bg-sky-500/10 px-3 py-2 sm:px-4"><code class="text-xs break-all sm:text-sm">openspec/specs/</code><div class="text-sm opacity-70">行為規格</div></div>
    <div class="text-3xl leading-none text-violet-400" aria-label="對應">⟷</div>
    <div class="flex items-center self-stretch rounded-lg border-l-4 border-fuchsia-500 bg-fuchsia-500/10 px-3 py-2 font-bold sm:px-4">Figma Specs</div>
    <div class="rounded-lg border-l-4 border-sky-500 bg-sky-500/10 px-3 py-2 sm:px-4"><code class="text-xs break-all sm:text-sm">DESIGN.md</code><div class="text-sm opacity-70">設計系統規則</div></div>
    <div class="text-3xl leading-none text-violet-400" aria-label="對應">⟷</div>
    <div class="flex items-center self-stretch rounded-lg border-l-4 border-fuchsia-500 bg-fuchsia-500/10 px-3 py-2 font-bold sm:px-4">Guidelines</div>
    <div class="rounded-lg border-l-4 border-sky-500 bg-sky-500/10 px-3 py-2 sm:px-4"><code class="text-xs break-all sm:text-sm">src/components</code><div class="text-sm opacity-70">真正的元件</div></div>
    <div class="text-3xl leading-none text-violet-400" aria-label="對應">⟷</div>
    <div class="flex items-center self-stretch rounded-lg border-l-4 border-fuchsia-500 bg-fuchsia-500/10 px-3 py-2 font-bold sm:px-4">Code source</div>
  </div>
  <div class="mt-4 rounded-lg border-2 border-dashed border-violet-400 bg-gradient-to-r from-sky-500/15 to-fuchsia-500/15 px-4 py-2 text-center">
    <b>MCP</b><br />兩端的橋：讓 Claude Code 這類的 agent 兩邊都讀得到、也寫得進去
  </div>
</div>

這就是我說「Figma 也在做 spec-driven」的意思：它在設計端補上了跟程式碼端同一套的 context。接下來用一個真實案例，看看這些東西實際上能不能幫上忙。

## 案例：Hahow for Campus 新版「價格方案」

案例是 Hahow for Campus landing page 新版的「價格方案」區塊。

這個區塊看起來很單純：

- 上面三個 tab，依「同時使用人數」切換 30／60／90 人
- 每個 tab 三張方案卡：六選二、六選四、全領域
- 最下面一顆「立即諮詢」按鈕，連到外部表單

![Hahow for Campus landing page 新版價格方案的設計稿，預設顯示同時使用人數 30 人的三張方案卡](./case-mockup-xl-tab30.png)

### 需求散在五個地方

<div class="my-8">
  <div class="flex justify-center">
    <div class="rounded-lg border-2 border-violet-400 bg-violet-500/10 px-5 py-2 font-bold">AI</div>
  </div>
  <div class="mx-auto h-6 w-0 border-l-2 border-violet-400"></div>
  <div class="grid gap-4 sm:grid-cols-5">
    <div class="border-t-4 border-emerald-500 pt-2 sm:col-span-2">
      <div class="mb-2 text-center text-sm font-bold text-emerald-500">▼ 讀得到（Figma MCP）</div>
      <div class="grid grid-cols-2 gap-2 text-sm">
        <div class="rounded-lg bg-emerald-500/10 p-3 ring-1 ring-emerald-500/40">
          <div class="text-base font-bold">Figma frames</div>
          <div class="mt-2">長相、預設 tab 的價格</div>
          <div class="text-error mt-2">價格有錯</div>
        </div>
        <div class="rounded-lg bg-emerald-500/10 p-3 ring-1 ring-emerald-500/40">
          <div class="text-base font-bold">畫布註記</div>
          <div class="mt-2">「預設 tab 選在 30」</div>
          <div class="mt-2">「點擊另開連結到表單」</div>
        </div>
      </div>
    </div>
    <div class="border-base-content/30 border-t-4 border-dashed pt-2 sm:col-span-3">
      <div class="text-base-content/50 mb-2 text-center text-sm font-bold">✕ 讀不到</div>
      <div class="grid grid-cols-3 gap-2 text-sm">
        <div class="bg-base-content/5 text-base-content/70 ring-base-content/15 rounded-lg p-3 ring-1">
          <div class="text-base font-bold">Notion PRD</div>
          <div class="mt-2">完整價格表</div>
          <div class="mt-2">要連到哪個表單</div>
        </div>
        <div class="bg-base-content/5 text-base-content/70 ring-base-content/15 rounded-lg p-3 ring-1">
          <div class="text-base font-bold">Google Sheet</div>
          <div class="mt-2">其他區塊的「查看所有課程」連結</div>
        </div>
        <div class="bg-base-content/5 text-base-content/70 ring-base-content/15 rounded-lg p-3 ring-1">
          <div class="text-base font-bold">Google Drive</div>
          <div class="mt-2">課程封面、合作夥伴 logo</div>
        </div>
      </div>
    </div>
  </div>
</div>

注意畫布註記那一格：它寫了「連到表單」，但沒寫是哪一份表單。意圖寫了，資料沒寫，這種情況很常見。價格表和連結都只在 PRD 裡。

### 設計稿和 PRD 不一致

這個案例還有一個問題：設計稿和 PRD 的價格不一致。

| 人數 | PRD                | 設計稿                                              |
| ---- | -------------------------- | -------------------------------------------------------------------------- |
| 30   | 36,000 / 68,400 / 97,200   | <span class="text-error font-bold">68,400 / 129,960 / 184,680（錯）</span> |
| 60   | 68,400 / 129,960 / 184,680 | 68,400 / 129,960 / 184,680                                                 |
| 90   | 97,200 / 184,680 / 262,440 | <span class="text-error font-bold">68,400 / 129,960 / 184,680（錯）</span> |

三個數字依序是六選二／六選四／全領域的總價（NT$）。

設計稿上有兩個地方畫了價格：

- **整頁 mockup** 只畫了預設的 30 人 tab，價格是對的。
- **「價格方案 spec」示意區**，是唯一畫出 60 和 90 人 tab 的地方，但三個 tab 都填了 60 人那一列。

所以整份設計稿裡沒有任何一處是 90 人的正確價格，只存在 PRD。

這不是要檢討設計師。非預設的狀態只畫在示意區、示意區又剛好填錯，這是交接流程的缺口。設計稿本來就不是設計來當資料來源的，但工程師和 AI 可能都把它當真實資料來源（SSOT）在讀。

## Figma Specs

**證據等級：實測**

Figma Specs 是畫布上的文件編輯器，可以寫標題、表格、清單、程式碼，也可以嵌入 Figma 的 frame。它可以獨立成一個檔案，也可以嵌在設計稿或 FigJam 裡。目前是 open beta，Starter 方案以上就能用。

對前端工程師來說，它就是 Figma 版的 `openspec/specs/`：寫需求的地方，而且就放在設計稿旁邊，AI 讀設計稿時順便就讀得到。

### 我怎麼做的

我讓 Claude Code 讀 Notion PRD，再透過 Figma MCP 把跟價格方案有關的內容寫進一份 Figma Spec：價格表、說明文字和連結。全程沒有用 Figma 內建的 agent，這跟成本有關，後面會講。

![Figma Specs 實際畫面：Campus landing page 價格方案區塊的 Spec，包含區塊說明文字與 30／60／90 人的價格表](./figma-spec-screenshot.png)

### 有 Spec vs 沒有 Spec

接著我讓 AI 實作兩次，條件完全一樣：

- 同一段提示詞、同一個模型（Claude Opus 5.5）、同一個起點 commit
- 每次都開一個全新的 subagent，避免它知道我讀過 PRD
- 唯一的差別：第二次多附了 Figma Spec

| 項目                   | Spike 1：只有設計稿                     | Spike 2：設計稿 + Spec       |
| ---------------------- | --------------------------------------- | ---------------------------- |
| 30 人價格              | ✅ 發現示意區矛盾，選了整頁 mockup       | ✅ 取自 Spec                  |
| 60 人價格              | ✅ 但是猜的（「剛好是 30 人的 1.9 倍」） | ✅ 取自 Spec                  |
| **90 人價格**          | ❌ 沿用 60 人，留下 TODO                 | ✅ 97,200 / 184,680 / 262,440 |
| **CTA 連結**           | ❌ 站內「申請試用」頁（即將轉址）        | ✅ Google 表單，另開分頁      |
| 預設 tab、徽章、平均價 | ✅                                       | ✅                            |

結果和我原本預期的不太一樣。我以為只看設計稿的 AI 會照抄示意區的錯誤價格，但它沒有：它發現示意區和整頁 mockup 矛盾，選了比較可信的整頁 mockup，30 人是對的。60 人它用「剛好是 30 人的 1.9 倍」猜對了。

但 90 人就猜錯了：它沿用 60 人的價格，留了一個 TODO 說要問 PM。CTA 連結也錯，它連到站內的「申請試用」頁，而 PRD 寫著那一頁即將轉址回首頁。

加上 Spec 之後，這兩項都對了。

所以重點不是 AI 不夠聰明，它其實很謹慎。問題是它需要的資料不在設計稿裡。

### 差別在程式碼裡長這樣

只看設計稿的版本（Spike 1）：

```ts
// TODO: 60、90 人方案的價格尚待 PM 確認，
// 設計稿的 spec 區三個 tab 都填同一組數字，
// 90 人暫沿用 60 人的價格
{ concurrentUsers: 90, accounts: 9000,
  totalPrices: {
    'pick-two': 68400,
    'pick-four': 129960,
    'all-topics': 184680,
  } },
```

它很老實，在註解裡寫了為什麼不確定、要問誰。這其實是好行為，但如果 review 時沒注意到這個 TODO，錯的價格就會上線。

加上 Spec 的版本（Spike 2）：

```ts
{ concurrentUsers: 90, accounts: 9000,
  totalPrices: {
    'pick-two': 97200,
    'pick-four': 184680,
    'all-topics': 262440,
  } },

export const CONSULTATION_FORM_URL =
  'https://docs.google.com/forms/…';
```

90 人的價格對了，也多了一個表單連結的常數。

## Guidelines

**證據等級：概念**

Guidelines 是掛在**已發布的 design library** 上的規則檔，用 Markdown 或 JSON 寫。只要有人叫 AI 用這個 library 做東西，AI 就會自動讀這些規則。目前是 open beta，Professional 方案以上才能用。對我們來說，它就是 Figma 版的 `DESIGN.md`。

> `DESIGN.md` 是把設計系統寫給 coding agent 讀的文件。Google Labs 發布了一套 [DESIGN.md 格式規格](https://github.com/google-labs-code/design.md)，用 YAML front matter 寫設計 token，再用 Markdown 寫設計理由。

由於 Guidelines 要加在已發布的 library 上，而我沒有公司 library 的編輯權限，所以標「概念」。

但我讓 Claude 綜合 `DESIGN.md`、設計稿用到的 library 和 codebase，**起草**了一份價格方案的 guideline，每一條規則都標了來源。節錄如下：

```md
- 價格數字：44 → 64，系統字體，字重 600
  （Figma 原本是 Helvetica Bold，見衝突 #1）
- 只能用 lv0–lv4〔DESIGN.md §6〕
- 576–1199 沒有設計稿。開工前要請
  設計師補稿，不要自己發明版面〔推論〕
```

起草的過程發現兩件事：

1. 這份設計稿用到的 **4 個 library，元件和變數都沒有寫說明**。
2. `DESIGN.md` 和設計稿有 **10 處互相矛盾**，例如 `DESIGN.md` 禁用 700 字重，設計稿卻用 Helvetica Bold。另外，依色碼推算，有三組顏色的對比度不到 WCAG 標準，例如品牌青綠色 `#00ccb4` 的文字放在白底上只有約 2.0:1。這是推算結果，還要請設計師確認。

這對設計師的意義是：Guidelines 不只是給 AI 讀的。寫下來的那一刻，設計系統和實際設計稿之間的落差就會浮現。

想看 Guidelines 實際長什麼樣子、AI 怎麼讀它，可以看 Figma 官方的 demo 影片：

<figure class="video-embed my-6">
  <div class="video-embed__frame">
    <iframe src="https://www.youtube-nocookie.com/embed/MidLjQLejyE" title="Teach Figma's agent your design system | Add guidelines to your Figma library" style="border: 0" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share" referrerpolicy="strict-origin-when-cross-origin" allowfullscreen loading="lazy"></iframe>
  </div>
</figure>

## Code source

**證據等級：未開放**

Code source 讓你把 GitHub repo 或 npm 套件接到 design library。之後有人叫 AI 用這個 library 做東西，AI 拿到的就是真正的程式碼元件，而不是從畫面猜出來的樣子。

對前端工程師來說，這是最直接相關的一項：它的目標是讓 Figma 裡做出來的東西，用的就是我們 `src/components` 裡的 `Button`，而不是 AI 自己刻一個長得很像的。

但它目前是 closed beta，我無法試用，只能照官方說明帶過。後面 Code layers 那一段還會看到，沒有 Code source 時得自己處理哪些事。

## MCP

**證據等級：實測**

透過 MCP，Claude Code 這類外部 agent 可以：

- **讀**：設計稿的 frame、畫布註記、變數、用到的 library、Spec 的內容
- **寫**：建立 Spec 並寫入內容；把本機程式碼上傳成 Code layer；把跑起來的頁面擷取回 Figma（`generate_figma_design` tool）

官方這次也新增了 `html_to_figma`、`generate_image` tools。

我「實測」的方式：用 Claude Code 讀 Notion PRD 寫進 Figma Spec；subagent 讀設計稿和 Spec 寫出程式碼；再把程式碼上傳回 Figma。我全程沒有打開 Figma 內建的 agent。

這點很重要，因為它決定了成本：用 Figma 的 agent 會扣 Figma 的 AI credits，用自己的 agent 透過 MCP 則是另一種計費方式。

## 設計稿就是程式碼之後

### Code layers

**證據等級：實測**

Code layers 是畫布上一個**真的在跑的程式碼原型（PoC）**，目前是 open beta。它可以從選取的 frame 生成、從 GitHub 匯入，或上傳本機的專案；做好之後可以在畫布上直接互動、直接改，也可以拆回一般的設計圖層。

我把 Spike 2 那份 AI 寫的價格方案元件，透過 MCP 上傳成 Code layer。過程不是一鍵完成：

- 原專案（Next.js）的 `Button`、GA 追蹤、theme 都不能直接帶過去，要換成替代品。這就是 Code source 想解決的問題：如果 library 已經接上真正的程式碼，這些就不用自己處理。
- Figma 要求在 `.figma/make/` 底下附上 install、dev、deploy-preview、deploy 四個 lifecycle 腳本和一個 `deploy.json`，它不會幫你產生。

![Code layer 在 Figma 裡執行的畫面：左邊是 Code layer 的 AI 對話面板，右邊是正在執行的價格方案元件，可以實際切換人數 tab 互動](./codelayer-figma-demo.gif)

這對設計師的意義是：設計稿裡可以直接放一個會動的元件，tab 切換、hover 狀態都不用再畫三張圖。前面的案例裡，非預設狀態就是因為「要另外畫」才出錯的。

### 踩坑：本機正常，Figma 預覽跑版

第一次上傳後，本機跑起來一切正常，但 Figma 的預覽跑版了：外層背景、置中、標題樣式都不見了，卡片和 tab 的樣式卻是正常的。

![Figma 裡跑版的 Code layer 預覽：標題「價格方案」沒有樣式、沒有置中，外層背景消失，但 tab 與方案卡的樣式正常](./codelayer-broken-preview.png)

查下來的原因：

1. Figma 預覽跑的是 **production build**，不是 dev server。
2. Vite 在 production build 時，會把小於 4KB 的 asset 內嵌成 data URI。元件用的背景 SVG 剛好夠小，被內嵌成 data URI，內容裡有單引號和分號。
3. 元件的 CSS 寫的是**沒加引號**的 `url(${Background.src})`。data URI 裡的單引號讓這段 CSS 解析失敗，連帶整個外層 wrapper 的樣式都失效。
4. 本機 dev mode 是用檔案路徑提供 SVG，所以看不出問題。

修法是在 Vite 設定裡關掉內嵌，元件不用改：

```ts
// vite.config.ts
export default defineConfig({
  build: {
    assetsInlineLimit: 0,
  },
});
```

這不算 AI 寫錯：原專案的 Next.js 匯入 SVG 拿到的是檔案路徑，問題出在搬到新環境時的差異。不過 `url()` 不加引號本身就比較脆弱。重點是：**本機看起來對，不代表 Figma 預覽看起來對**，Code layer 的執行環境是另一個 build。

### 程式碼回到 Figma

**證據等級：實測**

MCP 還能反方向走：把跑起來的網頁擷取回 Figma，變成可以編輯的設計圖層。整個循環是這樣：

```mermaid
flowchart TB
  A["設計稿<br/>（Figma）"] -->|MCP 讀取| B["程式碼<br/>（AI 寫的元件）"]
  B -->|MCP 上傳| C["Code layer<br/>（會動的原型）"]
  B -->|generate_figma_design| D["可編輯的<br/>設計圖層"]
  D -.->|設計師接著改| A
```

我用 `generate_figma_design` 把同一個元件擷取回 Figma。擷取時的瀏覽器寬度是 882px，所以拿到的是窄版版面：

![用 generate_figma_design 擷取回 Figma 的價格方案：窄版版面三張方案卡直排，左側圖層面板展開成 Section、Tab List、Container 等一般圖層，選取價格文字可以直接編輯字型與尺寸](./mcp-capture-back-to-figma.png)

要注意擷取回來的是一般的圖層，不是設計系統的元件，所以它比較適合當參考，不適合直接取代設計稿。

### Payload in Figma

**證據等級：概念**

Payload 是開源、有型別的後端框架（像 Firebase 那樣的 BaaS），現在可以直接用在 Figma Make 和 Code layers 裡，讓 PoC 有資料庫、檔案儲存、登入和後台（CMS），後端由 Figma 代管。它是真的後端，不是 mock API。

下面這張是 Figma 官方說明文件裡的截圖：左邊是用一段 prompt 請 AI 做一個眼鏡店的預約網站；右邊是 Payload 的 CMS 後台，已經有 Services、Appointment Requests 這些資料表。

![Figma 官方說明文件中的截圖：左邊是用 Payload 當後端的眼鏡店預約網站，右邊是 Payload 的 CMS 後台](./payload-figma-help-cms.png)

圖片來源：Figma Help Center《Add a backend to a functional prototype or web app》

### 交接點在移動

把 Code layers 和 Payload 放在一起看，會發現交接點在移動：

- **以前**：設計師畫稿 → 工程師讀稿 → 工程師刻出程式碼
- **現在**：設計稿裡就可以有會動的元件，甚至有後端

那工程師要做什麼？從這次的案例看，我覺得是從「把稿刻出來」移向「確認 context 對不對」：90 人的價格是從哪來的？預覽環境跟正式環境一不一樣？用的 `Button` 是不是我們真正的那一個？

## 能用什麼、要花多少

### 官方文件怎麼說

| 功能        | 狀態          | 會不會扣 Figma AI credits（依官方文件）                       |
| ----------- | ------------- | ------------------------------------------------------------- |
| Specs       | open beta     | 手寫不扣；**用 Figma agent 會扣**                             |
| Guidelines  | open beta     | prompt 用到有 guidelines 的 library，可能扣比較多             |
| Code layers | open beta     | 會扣；付費方案的免費期**已於 2026-11-04 結束**                |
| Payload     | available now | 會扣                                          |
| MCP         | available now | `generate_image` 會扣；其它寫入畫布的操作 beta 期間免費，之後改用量計費 |
| Code source | closed beta   | 官方未說明                                                    |

所以有兩條路：

- **Path A：Figma 內建 agent**。推理在 Figma 那邊做，扣 Figma 的 AI credits。
- **Path B：自己的 agent 透過 MCP**。例如 Claude Code，推理的成本由 agent 的訂閱支付，Figma 那端主要受 rate limit 限制。

這次的實驗全部走 Path B。

### 實測到的 credits

| 操作（全部透過 MCP）                   | Figma AI credits |
| -------------------------------------- | ---------------- |
| 建立 Spec 並寫入內容                   | 0                |
| 上傳 Code layer（第 1 次）             | 0                |
| 上傳 Code layer（第 2 次，修正跑版後） | 0                |
| 擷取頁面回 Figma                       | 0                |

我的帳號是 Full seat，每月 3,000 credits。做完這些操作之後，餘額還是 3,000：

![Figma 的 AI balance 畫面，顯示 3,000 credits left](./reality-ai-balance.png)

但要強調兩件事：

1. 這只代表**一個帳號、一天的結果**。
2. 官方文件寫了 MCP 寫入畫布在 beta 期間免費，之後會改成用量計費，所以這個結果隨時可能改變。

推理的成本當然還是有，只是付在 Claude 那邊：Spike 2 的 subagent 用了大約 23 萬 tokens、11 分鐘。

## 明天就能做的事

下面五件事，都只用到目前已開放的功能（available now 或 open beta）：

1. **用 MCP 讀整個 section，不要只讀 frame。** 畫布註記也是 context。Spike 1 能拿到「預設 tab 選 30」，就是因為它讀到了畫布上的註記。
2. **拿到設計稿先問兩件事：非預設狀態畫了嗎？資料從哪來？** 這次的案例，這兩個問題都會直接命中。
3. **把 PRD 的關鍵資料寫成 Spec，和設計稿放在一起。** Specs 是 open beta，Starter 方案就能用。
4. **把 `DESIGN.md` 整理成 Guidelines 草稿，交給 library 的擁有者。** 光是整理的過程，就會發現設計系統和設計稿的落差。
5. **Code layer 用 production build 驗證，不要只看本機。**

回到開頭的問題：AI 對設計還是用猜的嗎？這次實測的答案是：它其實很謹慎，猜的只是它拿不到的那一部分。我們要做的，是減少它拿不到的東西。

## 參考資料

- 《[SDD 規格驅動開發](https://kaochenlong.com/sdd-spec-driven-development)》＆《[OpenSpec 讓 SDD 變簡單的三個指令](https://kaochenlong.com/openspec)》：前一場 OpenSpec 分享的主要參考
- Figma Help Center《[What's new from Config India 2026](https://help.figma.com/hc/en-us/articles/43663368947863-What-s-new-from-Config-India-2026)》：本文所有狀態與計費說明以此為準，查閱日期 2026-11-30
- Figma Help Center《[Add a backend to a functional prototype or web app](https://help.figma.com/hc/en-us/articles/32640822050199-Add-a-backend-to-a-functional-prototype-or-web-app)》
