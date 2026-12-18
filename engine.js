// 5x5 ブロック落とし ゲームエンジン（UI からも Node からも使える）
(function (root) {
  const W = 5, H = 5;
  const bit = (r, c) => 1 << (r * W + c);
  const filled = (b, r, c) => (b >>> (r * W + c)) & 1;

  // ピース定義：cells = [dr, dc]（dr は下端からの相対行）
  const PIECES = {
    V: { w: 1, h: 3, cells: [[0, 0], [1, 0], [2, 0]] },
    H: { w: 3, h: 1, cells: [[0, 0], [0, 1], [0, 2]] },
    S: { w: 2, h: 2, cells: [[0, 0], [0, 1], [1, 0], [1, 1]] },
  };
  const PLAYER_PIECES = { L: ['V', 'S'], R: ['H', 'S'] };

  function colTop(b, c) { // その列で最も高い埋まりマスの 1 つ上
    for (let r = H - 1; r >= 0; r--) if (filled(b, r, c)) return r + 1;
    return 0;
  }

  // 落下位置（下端の行）を返す。盤外なら -1
  function dropRow(b, type, col) {
    const p = PIECES[type];
    if (col < 0 || col + p.w > W) return -1;
    let base = 0;
    for (let dc = 0; dc < p.w; dc++) base = Math.max(base, colTop(b, col + dc));
    if (base + p.h > H) return -1;
    return base;
  }

  function pieceMask(type, col, row) {
    let m = 0;
    for (const [dr, dc] of PIECES[type].cells) m |= bit(row + dr, col + dc);
    return m;
  }

  // 4 マス以上連続した箇所のマスク
  function lineMask(b) {
    let m = 0;
    for (let r = 0; r < H; r++) {
      for (let c = 0; c < W; ) {
        if (!filled(b, r, c)) { c++; continue; }
        let e = c; while (e < W && filled(b, r, e)) e++;
        if (e - c >= 4) for (let k = c; k < e; k++) m |= bit(r, k);
        c = e;
      }
    }
    for (let c = 0; c < W; c++) {
      for (let r = 0; r < H; ) {
        if (!filled(b, r, c)) { r++; continue; }
        let e = r; while (e < H && filled(b, e, c)) e++;
        if (e - r >= 4) for (let k = r; k < e; k++) m |= bit(k, c);
        r = e;
      }
    }
    return m;
  }

  function compact(b) { // 各列を下へ詰める
    let nb = 0;
    for (let c = 0; c < W; c++) {
      let w = 0;
      for (let r = 0; r < H; r++) if (filled(b, r, c)) { nb |= bit(w, c); w++; }
    }
    return nb;
  }

  // 着手を適用。steps はアニメーション用の途中経過
  function applyMove(b, rem, type, col) {
    const row = dropRow(b, type, col);
    if (row < 0) return null;
    const placed = pieceMask(type, col, row);
    let nb = b | placed;
    const steps = [{ kind: 'place', board: nb, placed }];
    let r = rem;
    while (r > 0) {
      const lm = lineMask(nb);
      if (!lm) break;
      steps.push({ kind: 'clear', board: nb, cleared: lm });
      nb = compact(nb & ~lm);
      r--;
      steps.push({ kind: 'fall', board: nb });
    }
    return { board: nb, rem: r, steps, row };
  }

  function legalMoves(b, player) {
    const out = [];
    for (const t of PLAYER_PIECES[player])
      for (let c = 0; c + PIECES[t].w <= W; c++)
        if (dropRow(b, t, c) >= 0) out.push({ type: t, col: c });
    return out;
  }

  // 完全読み（通常プレイ）。手番 player が勝てるなら true
  const memo = new Map();
  function wins(b, rem, player) {
    const key = (b * 64 + Math.min(rem, 63)) * 2 + (player === 'L' ? 0 : 1);
    const hit = memo.get(key);
    if (hit !== undefined) return hit;
    const opp = player === 'L' ? 'R' : 'L';
    let res = false;
    for (const m of legalMoves(b, player)) {
      const n = applyMove(b, rem, m.type, m.col);
      if (!wins(n.board, n.rem, opp)) { res = true; break; }
    }
    memo.set(key, res);
    return res;
  }

  // 各合法手の評価（true = その手で勝ち確定）
  function evaluateMoves(b, rem, player) {
    const opp = player === 'L' ? 'R' : 'L';
    return legalMoves(b, player).map(m => {
      const n = applyMove(b, rem, m.type, m.col);
      return { ...m, winning: !wins(n.board, n.rem, opp) };
    });
  }

  const api = { W, H, PIECES, PLAYER_PIECES, filled, dropRow, pieceMask, applyMove, legalMoves, wins, evaluateMoves, memo };
  if (typeof module !== 'undefined') module.exports = api; else root.BlockDrop = api;
})(this);
