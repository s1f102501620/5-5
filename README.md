# 5×5 ブロック落とし

左（縦棒 V・正方形 S）と右（横棒 H・正方形 S）が交互にブロックを落とす非不偏ゲーム。
ルールと必勝戦略は [mui-1729/block-drop-research](https://github.com/mui-1729/block-drop-research) に基づく。

- `index.html` … ゲーム画面（ブラウザで開くだけで遊べる）。CPU対戦・2人対戦・CPU同士の観戦・ヒント表示つき。
- `engine.js` … 落下・消去・連鎖の処理と、全局面を読み切る完全読みソルバー。

空盤面の結論（エンジンで再確認済み）：r = 0 は右必勝、r ≥ 1 は左必勝。

```bash
node -e "const E=require('./engine.js');for(let r=0;r<5;r++)console.log(r,E.wins(0,r,'L'),E.wins(0,r,'R'))"
```
