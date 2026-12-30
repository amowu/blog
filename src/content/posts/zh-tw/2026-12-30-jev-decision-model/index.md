---
title: 'Jev：一個不會聊天、只做判斷的模型'
description: '自動化流程裡有很多步驟其實只是在做判斷，卻交給會寫文章的大模型來跑。這篇整理 TypeSafe 的決策模型 Jev：三種題型、怎麼拆流程、「校準」是什麼意思，以及獨立評測對它的質疑。'
pubDate: 'Dec 30 2026'
categories: [Tech]
tags: [AI, Jev, LLM, Automation]
draft: true
---

這篇整理自我在公司內部的一場短分享，主題是 Jev：一個完全不會跟你聊天的模型。

分享的內容主要來自 YAHA 學堂的影片《[別再讓頂級 LLM 跑判斷題！換上 Jev](https://youtu.be/sX6n9lL_9F8)》，開場的西洋棋比喻和幾個例子都出自這支影片。寫成文章時，我另外對照了官方文件和幾份獨立評測，補上影片發布之後的變化。

先說明：我還沒有在自己的專案裡實際跑過 Jev，所以這篇是整理，不是實測心得。價格、版本等資訊的查閱日期是 2026-12-30。

<figure class="video-embed my-6">
  <div class="video-embed__frame">
    <iframe src="https://www.youtube-nocookie.com/embed/sX6n9lL_9F8" title="YAHA 學堂：Jev 決策模型教學" style="border: 0" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share" referrerpolicy="strict-origin-when-cross-origin" allowfullscreen loading="lazy"></iframe>
  </div>
</figure>

## 最聰明的那個，輸在想太久

影片用一盤快棋開場：最聰明的模型盤面明明占優勢，最後卻輸了，因為時間用完，超時判負。

這個比喻不是在比哪個模型更強，而是在說：**你的自動化流程，可能正在發生一模一樣的事。**

以「自動處理客服訊息」為例，流程大概長這樣：

```mermaid
flowchart TB
  A["收到訊息"] --> B(["判斷：是不是垃圾訊息？"])
  B --> C(["判斷：要不要回？"])
  C --> D(["判斷：轉哪個部門？"])
  D --> E(["判斷：優先級多高？"])
  E --> F["寫回覆"]
  F --> G["送出"]
```

七個步驟裡，有四個只是在做判斷，答案就是一個選項而已。真正需要「寫東西」的只有一步。

但如果每一步都交給大模型，它會一個字一個字生成：「根據客單內容來看，這位使用者遇到的問題主要涉及…」你等的是一整段話，付的是一整段話的錢，要的卻只是「帳務」兩個字。更麻煩的是，在沒有限制輸出格式的情況下，它還可能給你一個**你根本沒提供的選項**。

## Jev 是什麼

[Jev](https://typesafe.ai/blog/introducing-system-one-models-and-jev) 是 TypeSafe 在 2026 年 9 月 15 日發表的模型。創辦人 Diogo Almeida 來自 OpenAI，參與過後來成為 ChatGPT 基礎的研究。TypeSafe 低調開發了兩年，做出來的卻是一個不會聊天的模型。

你給它一份資料、一個問題、一組選項，它回傳每個選項的機率。

可以這樣想：**大模型寫申論題，Jev 寫選擇題。**

|          | 一般大模型         | Jev                               |
| -------- | ------------------ | --------------------------------- |
| 輸出     | 逐字生成的文字     | 選項、分數、機率                  |
| 回應時間 | 數秒到數分鐘       | 官方說法是 70–500 毫秒            |
| 計費     | 輸入、輸出都計費   | 每百萬輸入 token $0.042，輸出免費 |
| 適合     | 回信、摘要、提方案 | 分類、篩選、評分                  |

看到「輸出免費」先別太興奮，這不代表 Jev 可以免費幫你寫幾萬字的文章，它根本不會寫文章。它的輸出只有選項、分數和機率，本來就沒幾個字。

```alert
type: info
style: soft
class: text-base text-base-content
description: 官網首頁還有一組很吸睛的數字：快 193.6 倍、便宜 444.6 倍。但官方自己也在發表文裡註明，這屬於實際效益中偏高的那一端，不適合直接拿來估算自己的專案。
```

## 三種題型

Jev 處理文字判斷主要靠三種題型：

| 題型   | API 名稱 | 回答的問題   | 例子                     |
| ------ | -------- | ------------ | ------------------------ |
| 是非題 | `noul`   | 是不是？     | 這則留言是不是廣告？     |
| 單選題 | `choice` | 哪一個？     | 這張客單轉哪個部門？     |
| 評分題 | `score`  | 到什麼程度？ | 這個潛在客戶多值得跟進？ |

```alert
type: info
style: soft
class: text-base text-base-content
description: 還有第四種 `box`，用來在圖片上框出位置。圖片輸入和 `box` 目前預設關閉，要另外加 header 才能用。
```

### 是非題：拿到機率，自己設門檻

是非題回傳 0 到 1 的數字，代表「是」的機率。問題寫在 `instructions`，怎樣算「是」、怎樣算「不是」則可以用文字寫在 `criteria`：

```python
Noul(
    instructions="這則留言是不是廣告？",
    criteria=NoulCriteria(
        true="含外部連結、誇張折扣，或要求加好友",
        false="一般的提問、討論或心得",
    ),
)
```

拿到機率之後，再由程式設門檻：超過 0.9 自動拒絕，其餘轉給真人。

門檻沒有標準答案。官方建議從 0.7（是）和 0.3（否）開始，再看判斷錯誤的代價有多高來調整。

### 單選題：留一個「其他」

單選題的每個選項都可以配一句說明，幫助模型分辨。下面改寫自[官方文件的範例](https://docs.typesafe.ai/primitives/choice)：

```python
from typesafe_sdk import Choice, TypeSafeClient

with TypeSafeClient() as client:
    response = client.system_one(
        state="我被扣了兩次錢，要怎麼退？",
        questions={
            "department": Choice(
                instructions="這張工單應該由哪個團隊處理？",
                criteria={
                    "billing": "扣款、發票、付款問題",
                    "technical": "功能異常、錯誤訊息",
                    "account": "登入、權限、個人資料",
                    "other": "以上皆不符合",
                },
            ),
        },
    )

answer = response.answers["department"]
print(answer.choice, answer.probabilities)
```

答案一定落在你給的選項裡，所以不會冒出選項以外的東西。但反過來說，**就算沒有一個選項適合，它還是會選一個**。所以選項可能涵蓋不全時，記得加上「其他」或「無法判斷」。

### 評分題：先把尺定義好

評分題要先描述每一級代表什麼。以篩選潛在客戶為例：

- 0 分：沒有預算的學生
- 1 分：小團隊
- 2 分：有明確需求和時程的公司
- 3 分：預算充足的大企業

分數可以落在兩級之間，程式再依分數決定動作，例如 ≥ 2.5 就立刻通知行銷主管，當天回覆。

### 最容易踩的坑：是非題 ≠ 評分題

假設你用是非題問「這個候選人的 Python 強不強？」，得到 0.5。

這**不是**「程度中等」，而是模型認為「強」和「不強」的機率各半，也就是它拿不準。想知道程度，就要用評分題，把尺定義成「沒經驗、會一點、天天用、非常精通」，讓它在尺上給你一個位置。

## 先拆流程，再選模型

拿到一個需求，比如「客服郵件自動處理」，先別急著想用哪個模型，而是先拆成一個個節點：讀郵件、判斷類型、查訂單、寫回信、寄出。

然後對每個節點問一句：**這一步產出的是一句話，還是一個答案？**

- **一句話**（回信、摘要、方案）：交給大模型
- **一個答案**（是不是、哪一個、幾分）：可以考慮決策模型
- **算得出來的**（查訂單、比日期、加總）：寫程式就好

回頭拆一下自己流程裡的判斷邏輯，大部分都跑不出前面那三種題型。

## 比快和便宜更重要的：校準

很多人對 Jev 的理解只停留在「快」和「便宜」，但我覺得更值得注意的是官方的訓練方法：RLCD（Reinforcement Learning for Calibrated Decisions），為「校準」決策做的強化學習。

為什麼校準重要？假設一個模型有 95% 的情況會做對，聽起來很好，但它不告訴你什麼時候落在那 5% 裡。結果你每一筆都得派人看一眼，自動化就打了折扣。

校準的意思是「說幾成，就差不多幾成」：把所有它說 80% 的答案收集起來，大約真的有 80% 是對的。這描述的是一整批預測，不保證單一答案正確。

如果機率可信，就可以這樣分流：

```mermaid
flowchart TB
  A["Jev 的判斷"] --> B{"機率夠高嗎？"}
  B -->|高| C["自動執行"]
  B -->|中| D["轉給真人確認"]
  B -->|低| E["不執行，走備援流程"]
```

想像一天有 800 筆資料，理想狀況是模型自己處理掉絕大多數，只在少數幾筆舉手說「這幾條我沒把握，你看一眼」。不指望它永遠不出錯，只要它**在要出錯的時候先舉手**。這就是「只能做 demo」和「能放進正式環境」的分界線。

另外，單選題和評分題還會回傳 `confidence`。它是從機率分布算出來的：機率集中在一個選項就高，分散就低。它可以當第二道閘門，但**不等於答對的機率**，兩個數字不要混用。

### 但它真的校準了嗎？

上面說的是官方的主張。Jev 推出之後陸續有人做獨立評測，結果沒有那麼漂亮：

- 一篇[評估檢索相關性的論文](https://arxiv.org/abs/2611.11480)發現 Jev 的原始機率過度自信：它給 0.9 分以上的資料，實際上只有 66% 相關。不過用人工標註資料做簡單的校正之後，過度自信的情況可以改善不少。
- [Anaconda 的評測](https://www.anaconda.com/blog/decision-time)用消費者投訴資料測試，直接問的話，三個問題都輸給「永遠猜最常見的答案」。作者的觀察是：標籤的意思符合一般常識時，Jev 表現不錯；如果取決於你自己的規則，就表現不佳。另外，同一題只調換選項順序，答案幾乎不變，機率卻最多會變動 0.20。

所以我的結論是：校準是對的方向，但**不能直接相信官方說的校準，要用自己的資料驗證**。門檻設 0.9 之前，先確認在你的資料上，0.9 真的代表九成。

## 哪些事不要交給它

「答案不會超出選項」不等於「不會判斷錯」。官方文件有一頁[專門列出 Jev 的弱點](https://docs.typesafe.ai/model-jaggedness)，我覺得比宣傳數字更值得看：

- **數數和計算**：官方直接說它不是計算機，請交給程式。
- **比較日期**：它把日期當成文字來讀，不是有先後順序的數值。
- **需要多步推理的問題**：雙重否定、繞好幾層的問法，準確度都會下降。
- **塞太多資料**：無關的內容越多越不準，先篩選再送進去。
- **惡意內容**：資料裡如果藏了操弄模型的文字，答案可能會被影響。
- **選項順序**：它會偏向排在前面的選項，可以調換順序，檢查答案是否一致。

中文的表現，我在讀過的官方文件裡沒有找到說明，這部分也要自己測。

## 可以怎麼開始

不需要改動現有系統，就能先試試看：

1. 挑一條最常跑的自動化流程，拆成節點，數一數有幾個只是在做判斷。
2. 選一個判斷錯了代價不高的節點，找一批**已經有人工結論**的歷史資料。
3. 讓 Jev 跑一遍，比對答案，也比對機率：它說九成的那些，真的對了九成嗎？
4. 數字過得去，再決定門檻，以及哪些要留給真人。

回到開頭那盤棋。重點不是換一個更聰明的棋手，而是先分清楚：哪幾步需要深思，哪幾步只需要快速做出決定。

## 參考資料

- YAHA 學堂《[別再讓頂級 LLM 跑判斷題！換上 Jev](https://youtu.be/sX6n9lL_9F8)》：本文的主要參考
- TypeSafe《[Introducing System One Models and Jev](https://typesafe.ai/blog/introducing-system-one-models-and-jev)》：官方發表文
- TypeSafe Docs：[Models](https://docs.typesafe.ai/models)、[Noul](https://docs.typesafe.ai/primitives/noul)、[Choice](https://docs.typesafe.ai/primitives/choice)、[Score](https://docs.typesafe.ai/primitives/score)、[Confidence](https://docs.typesafe.ai/confidence)、[Model jaggedness](https://docs.typesafe.ai/model-jaggedness)
- Zhuang et al.《[Beyond Ranking: Are Decision Models Calibrated Relevance Scorers?](https://arxiv.org/abs/2611.11480)》
- Anaconda《[Decision Models: Jev vs. a Fine-Tuned Classifier](https://www.anaconda.com/blog/decision-time)》
