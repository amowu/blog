---
title: '蓋軟體工廠之前，先整理好花園'
description: '大家都想蓋軟體工廠，讓 AI 自動寫程式、自動合併。但 AI 會照抄 codebase 裡的壞習慣，花園裡有雜草，工廠只會讓它長得更快。這篇整理 Grok Bot 團隊 Lauren Tan 的演講：怎麼先把 codebase 整理好，再放心交給 AI。'
pubDate: 'Dec 31 2026'
heroImage: './cover.png'
heroImageAlt: '封面圖：幾個機器人站在標示 Software Factory 的看板前，把一張任務卡從 Building 移到 Proving，看板另有 Planned、Needs You、Merged 欄位'
categories: [Tech]
tags: [AI, Coding Agent, Software Engineering, Lint, Testing]
---

這篇整理自我在公司內部的一場短分享，主題是 Lauren Tan（[@poteto](https://x.com/poteto)，俗稱土豆姐）在 AI Engineer Code Summit 的演講《[All Code Is Slop (Except Mine)](https://youtu.be/O_zcc6Xl12g)》。Lauren 在 SpaceXSI（原 xAI）擔任首席工程師，主要負責 Grok Bot 團隊的工程，演講談的是團隊怎麼大量使用 coding agent，又不讓程式碼變成一團垃圾（slop）。

<figure class="video-embed my-6">
  <div class="video-embed__frame">
    <iframe src="https://www.youtube-nocookie.com/embed/O_zcc6Xl12g" title="All Code Is Slop (Except Mine) — Lauren Tan, SpaceXSI" style="border: 0" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share" referrerpolicy="strict-origin-when-cross-origin" allowfullscreen loading="lazy"></iframe>
  </div>
</figure>

## 一個月 11,000 個 PR

先看數字。Grok Bot 團隊在 2026 年 10 月：

- 合併了 10,926 個 PR，其中約 3,000 個來自 Lauren 一個人
- 有 227 人至少貢獻了一個 PR
- 被 revert 的比例穩定在 0.5% 左右
- 大約每天發布一個穩定版

看到這種數字，第一個反應通常是：產量這麼高，品質不會失控嗎？

Lauren 的回答是，關鍵在於**信任**。不是盲目相信 agent，而是投資 agent 的工作環境，讓你有理由相信它會做對。這件事花了 Lauren 六個月。

## 時間該花在哪裡：poteto 金字塔

Lauren 畫了一個倒金字塔，越寬的地方越值得投資，越往下成本越高：

![投影片「how do i trust my agents more?」：倒金字塔由上而下是 codebase、static analysis、verification、prose、human review，左側箭頭標示越往下成本越高](./poteto-pyramid.png)

| 層級            | 內容                                                                  | 角色                             |
| --------------- | --------------------------------------------------------------------- | -------------------------------- |
| Codebase        | API 設計、架構、重構                                                  | 讓正確的做法成為預設             |
| Static analysis | Lint、型別、編譯器、測試、CI                                          | 擋下錯誤的做法                   |
| Verification    | 執行期驗證（runtime verification）、形式化驗證（formal verification） | 找 bug，確認 agent 有理解意圖    |
| Prose           | 規則檔、skills、`AGENTS.md`                                           | 處理需要判斷力、寫不成檢查的部分 |
| Human review    | 人工審查                                                              | 最後一層，也最貴                 |

這和很多人的直覺相反。agent 做錯事的時候，最順手的反應是在 `AGENTS.md` 多加一行「不要這樣做」。但大家都有經驗，agent 可能遵守，也可能不遵守；寫成程式碼的檢查，才能讓每次的結果都一樣。

所以整場演講可以濃縮成一條原則：**每次糾正 agent，都先想想能不能把這次糾正變成一個確定性的檢查，或者用更好的設計讓這個錯誤根本不會發生。**

## Codebase 是最大的 prompt

為什麼 codebase 排在最上面？因為 agent 的產出取決於輸入，而 codebase 正是最大的輸入之一。

Lauren 把 codebase 比喻成花園。裡面如果有權宜之計（workarounds）、反模式（anti-patterns）、deprecated code，下一個 agent 看到了，會以為那就是這裡的慣例，然後照抄。每抄一次，下一次被抄的機率就更高，像雜草一樣蔓延。

![投影片「each copy makes the next copy more likely」：一株雜草從 one workaround 一路複製，最後長成 the pattern](./copy-spreads.png)

技術債一直都在，差別是擴散的速度。以前同事一天送來三個 PR，現在可能是三百個。

### 實例：一個 setTimeout 變成 183 個計時器

演講裡有個來自 Cursor 的例子。agent 為了修一個畫面閃爍，加了一行 `setTimeout()`，還附上註解說明為什麼這樣做沒問題。

![投影片「quick fixes considered harmful」：9 月 9 日一個修閃爍的 setTimeout，10 月 3 日被複製進共用模組，10 月 17 日已有 183 個計時器](./quick-fixes-timers.png)

不到六週，計時器變成 183 個。大量計時器不斷建立又銷毀，會觸發頻繁的垃圾回收（GC），畫面就開始卡頓。

Agent 知道有更根本的解法，但它的理由是「那會是比較大的改動」。

## 把護欄寫進程式碼

Grok Bot 團隊做了一個叫 Dune 的 client 框架，可以想成 Electron 版的 Next.js。Lauren 說它在技術上沒什麼特別，有意思的是裡面的限制。

### 需要拿捏的東西，直接禁用

以 React 的 `useEffect` 為例，它有它的用途，但很容易誤用，例如拿來同步其實 render 時就能算出來的 state，或是處理該放在 event handler 的邏輯。Lauren 的觀察是：凡是需要細膩拿捏才用得好的東西，交給 agent 往往就會變成 slop。

所以團隊直接在產品程式碼裡禁用 `useEffect`，真的需要時，只能在 Dune 內部的部分 API 裡使用。這一整類問題就此消失，code review 也不必再看。

禁用 React 的核心 API 聽起來很極端，但 React 官方文件本來就把 effect 稱為「[逃生口](https://react.dev/learn/escape-hatches)」。重點不是 `useEffect` 不能用，而是把它收進少數人維護的 API 裡，不讓產品程式碼直接碰。如果你的專案沒有這樣的框架，不必照抄，可以先用 lint 規則擋掉最常見的誤用即可。

### 用目錄結構表達邊界

另一個常見問題和 Electron 的架構有關。Electron 應用分成 main process（負責視窗、系統功能）和 renderer（負責畫面），agent 常把 main process 的程式碼 import 到 renderer，造成畫面卡頓。Dune 的做法是分成 `electron-renderer/` 和 `electron-main/` 兩個頂層目錄，互相 import 會被相依圖分析和 lint 規則擋下，連型別都不行，共用的型別要放在 `shared/`。

![投影片「directory structure is a form of context」：electron-renderer 與 electron-main 之間禁止互相 import，連型別都不行，只能透過 shared 共用](./directory-structure.png)

Web 專案也有類似的邊界，例如 Next.js 的 server 和 client：agent 可能把只該在 server 執行的程式碼 import 到 client component。Next.js 的 [`server-only`](https://nextjs.org/docs/app/getting-started/server-and-client-components#preventing-environment-poisoning) 就是同樣的思路，一越界，build 就直接失敗。

這些限制都不難做，但每多一條硬規則，review 時就少一件要注意的事。

### 禁止 99% 的註解

這是整場演講最讓人意外的一點：Grok Bot 禁用了 99% 的程式碼註解。投影片上的數字是從 7 月底的 65,824 則降到 1,227 則。

理由有三個：

1. 註解很容易過時。
2. 註解給了 agent 一個**逃生口**：正確的做法太難，就寫一段話解釋為什麼不做。前面的 `setTimeout` 就是這樣來的。
3. 註解沒有強制力：雖然「提醒下一個 agent 不要這樣做」立意良好，但無法保證。

取而代之的是 lint 規則，並附上清楚的錯誤訊息，引導 agent 去修根本原因。概念大概像這樣：

```js
// eslint.config.js
export default [
  {
    files: ['src/features/**/*.{ts,tsx}'],
    rules: {
      'no-restricted-globals': [
        'error',
        {
          name: 'setTimeout',
          message:
            '不要用 setTimeout 掩蓋畫面閃爍或時序問題，請找出 state 為什麼在錯的時間更新，從源頭修正。真的需要計時（例如 debounce），請用 shared/timers 提供的函式。',
        },
      ],
    },
  },
];
```

重點在 `message`：它不只說「不行」，還要說「該怎麼做」。同一句話寫在 `AGENTS.md` 是建議，寫在這裡，沒改好就過不了 CI。

## 把 token 花在驗證上

護欄擋得住已知的錯誤，擋不住「程式碼合規，但功能是壞的」。這就是驗證層的工作。

Grok Bot 團隊的 code review 重心，已經從讀 diff 轉向看**驗證產物**：影片、截圖、圖表、狀態機圖，以及後面會介紹到的形式化驗證。

| 做法                                     | 工具                                                 | 用途                                               |
| ---------------------------------------- | ---------------------------------------------------- | -------------------------------------------------- |
| 執行期驗證                               | Chrome DevTools Protocol、自訂 CLI                   | 讓 agent 自己把程式跑起來、自己除錯                |
| 形式化驗證                               | TLA+、Lean                                           | 檢查跨裝置通知等流程；證明虛擬化列表不會閃爍或抖動 |
| UI 屬性測試（UI property-based testing） | [Bombadil](https://github.com/antithesishq/bombadil) | 自動探索 UI，抓出人沒想到的邊界情況                |

### 執行期驗證：讓 agent 自己打開瀏覽器

前端工程師應該都遇過：型別過了、單元測試全綠，打開瀏覽器才發現按鈕被另一層元素蓋住，根本點不到。常用的 jsdom 測試環境不會計算版面，這種問題測不出來。

執行期驗證聽起來很學術，但 Lauren 說這只是花俏的講法，意思就是把我們平常做的事交給 agent：打開頁面、點一點、看 console 和 network，再截圖確認。用 Chrome DevTools 或 Playwright MCP 就能開始。

不過「打開了，有畫面」不算證據。Lauren 公開的[虛構範例](https://github.com/poteto/verification-skill-example)要求得很具體：

- 像使用者一樣點擊、打字，不能直接呼叫內部函式
- 成功、取消、錯誤、空資料，受影響的狀態都要走過
- 不能只看畫面，還要確認 DOM、network，或重新整理後資料還在不在

那 agent 怎麼知道有哪些功能要測？靠的是 **feature map**：一份從使用者角度寫的功能地圖，類似網站的 sitemap。每個功能檔案回答四個問題：有什麼功能（例如登入、左側欄、檔案瀏覽器各一份）、使用者怎麼走到那裡、怎麼用工具操作它，以及哪些地方容易踩雷。

以左側欄為例，[範例](https://github.com/poteto/verification-skill-example/blob/main/.cursor/skills/verify-atlas/references/features/left-rail.md)大概長這樣（節錄翻譯）：

```md title="left-rail.md"
# 左側欄

## 有哪些功能

- sidebar-toggle：顯示或隱藏左側欄
- sidebar-resize：拖曳邊緣調整寬度，寬度會記住
- filter-and-search：用文字和狀態篩選對話列表

## 使用者怎麼走到這裡

登入後就會看到，按 Cmd/Ctrl+B 切換顯示。

## 怎麼操作它

- 根元素：`[data-component="left-rail"]`
- 篩選：在搜尋框輸入文字，再檢查列表剩下哪些

## 容易踩雷的地方

- 視窗太窄時會縮成只有圖示，檢查文字前要先看目前的狀態。
- 新手檢查清單不一定會出現，沒看到不代表是 bug。
```

有了它，你說「左邊側欄那個東西」，agent 也不用猜你在指什麼。

### 形式化驗證：檢查每一種順序

執行期驗證只能確認走過的路徑。但前端有一種 bug 特別難抓：操作都一樣，只是**事情發生的順序**不同。

最經典的是搜尋框。使用者先輸入 `a`，再輸入 `ab`，送出兩個請求。如果 `ab` 的結果先回來，`a` 的才到，畫面就會停在 `a` 的結果，輸入框卻寫著 `ab`。

兩個請求只有 3 種可能的順序，三個有 15 種，四個就有 105 種，不可能靠手寫測試一一列出。

[TLA+](https://lamport.azurewebsites.net/tla/tla.html) 是一種用來描述系統行為的規格語言，AWS 就用它檢查過 S3、DynamoDB 的設計。它不是拿來寫產品程式碼的，而是讓你描述系統有哪些狀態和動作，再寫下一條**永遠要成立的規則**，例如「請求都回來後，畫面上的結果一定對應輸入框的字」。搭配的檢查工具 TLC 會在你設定的範圍內走遍所有順序，只要有一種違反規則，就告訴你是哪幾步造成的。

Grok Bot 用 TLA+ 檢查跨裝置的通知流程，正是這類順序問題。

[Lean](https://lean-lang.org/) 則是可以寫數學證明的程式語言，由電腦檢查證明是否成立。Grok Bot 團隊自己寫了一套虛擬化（virtualization）函式庫，也就是像 virtualized list 那樣，只渲染畫面上看得到的內容，並用 Lean 證明它不會閃爍或抖動。

搜尋框這種小問題，用 `AbortController` 或 TanStack Query 處理就好，不需要動用 TLA+。它適合狀態多、又錯不起的流程，例如多裝置同步、離線編輯、付款。而且它檢查的是你用 TLA+ 寫的那份描述，不是程式碼本身。描述寫錯，或是和程式碼對不上，檢查通過了還是可能有 bug。Lauren 也說團隊還在實驗，雖然已經找到不少 bug，但它不是萬靈丹。

### 驗證要花多少 token

Lauren 引用 Cindy Sridharan 的[貼文](https://x.com/poteto/status/2118533678167126314)：每天有 70% 的 token 花在驗證程式碼改動，只有 20–30% 用來寫出這些改動。Lauren 自己的用量也是大部分在驗證。

這些 token 都花在哪些驗證上？Cindy 列了一張表，從上線前的單元測試、形式化驗證，到上線後的監控、A/B 測試都有：

![投影片重繪 Cindy Sridharan 的貼文與圖表：左側貼文說這些做法是將近十年的夢想，現在已是信任 agent 程式碼的必要條件；右側依上線前、部署、發布、發布後四個階段列出各種測試與驗證方法](./verification-techniques.png)

Lauren 說，仔細看會發現，裡面沒有一項是新技術，都是早就存在的軟體工程方法，只是以前寫起來、維護起來太貴。現在 agent 把成本降下來，這些以前不划算的驗證，就變得值得做了。

## 不要自動化一個壞掉的迴圈

最後才是大家最想做的部分：軟體工廠。

Grok Bot 每次發布新版本，都會自動開一批 agent，像真實使用者一樣操作整個應用程式來找 bug，開 PR 修正，然後**自動合併**。

但順序很重要。如果內層的開發迴圈只會產出 slop，自動化只會更快產出更多 slop，再燒更多 token 去收拾。

![投影片「don't automate a bad loop」：低信任迴圈是 agent 寫出 slop、由人類驗證；高信任迴圈是 agent 寫出好程式碼、由 agent 驗證](./bad-loop.png)

左邊是多數人卡住的地方：agent 寫，人來驗，人就成了瓶頸。要走到右邊，得先把金字塔上面幾層補好。

## 這些數字該怎麼看

雖然我認同這場演講的方向，但有幾件事值得留意。

**回滾率低，不等於 bug 少。** 有問題的 PR 不一定會被 revert，也可能是再開一個 PR 修掉。0.5% 是好訊號，但不能直接當成品質指標。

**效能不是每一項都變好。** Lauren 說啟動、打字、開啟和切換對話都比剛推出時快，投影片的比較基準是五月，大致支持這個說法，例如冷啟動從 2,304 ms 降到 1,395 ms。但同一張投影片也誠實列出了退步的項目：

![投影片「velocity without compromise」：啟動、打字、切換對話多數變快，但冷開長對話、調整視窗大小、記憶體、閒置 CPU 與啟動時載入的 JS+CSS 變差](./velocity-metrics.png)

啟動時載入的 JS 和 CSS 從 2.0 MB 增加到 7.7 MB，閒置 CPU 從 0.40% 變成 0.80%，調整視窗大小從 3.0 ms 變成 6.9 ms。

**環境很特殊。** 這是一個 2026 年 8 月才推出的新產品，團隊本身就在做 agent 工具。有多年歷史的 codebase、不同的 token 預算，都很難直接套用同樣的規模。

所以能帶走的不是「11,000」這個數字，而是背後的做法。

## 可以怎麼開始

不需要一開始就蓋軟體工廠，也不需要 TLA+ 或 Lean。照 Lauren 的建議，從小處開始：

1. **下次糾正 agent 時先停一下**，問自己：這能不能寫成 lint 規則、型別，或是更難用錯的 API？真的不行，再寫進 `AGENTS.md`。
2. **先擋新增，再清舊帳。** 用 lint 規則阻止反模式繼續增加，接著把既有的清掉，不留壞榜樣給下一個 agent 抄。
3. **Lint 的錯誤訊息寫給 agent 看**，不只說不行，還要說明該怎麼修。
4. **讓 agent 能自己跑起來看**，並要求附上截圖或影片當證據。
5. **以上都穩了，再談自動化。**

演講一開始的標題是「所有程式碼都是垃圾，除了我的」，但到了最後一張投影片，Lauren 悄悄把 mine 改成了 yours：

![演講最後一張投影片：all code is slop (except yours)](./except-yours.png)

所有程式碼都是垃圾，除了**你的**。差別不在誰寫的，而在寫的時候，環境允不允許它變成垃圾。Lauren 說，垃圾也能變成黃金（turn slop into gold）。先把花園整理好，你的 code 也可以是黃金。

## 參考資料

- Lauren Tan《[All Code Is Slop (Except Mine)](https://youtu.be/O_zcc6Xl12g)》：本文的主要來源，投影片截圖皆出自這支影片（[官方逐字稿](https://ai.engineer/talks/O_zcc6Xl12g-all-code-is-slop-except-mine)）
- [pstack](https://github.com/cursor/plugins/tree/main/pstack)：Lauren 的 Cursor plugin，包含演講提到的 `/no-comments`、`/create-verification-skill`、`/create-formal-verification-skill` 和 `/statechart`
- [verification-skill-example](https://github.com/poteto/verification-skill-example)：驗證 skill 與 feature map 的範例
- [Bombadil](https://github.com/antithesishq/bombadil)：網頁與終端機 UI 的屬性測試工具
