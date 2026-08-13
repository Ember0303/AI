/* ════════════════════════════════════════════════
   拼趣工坊 · 拼图图纸工具
   图片 → 拼图块切割线（凹凸咬合）→ 编号模板图纸
   ════════════════════════════════════════════════ */
const Jigsaw = (() => {

  const state = {
    img: null,
    cols: 4,
    rows: 3,
    numbers: true,
    lineArt: false,
    gap: 3,
    seed: Math.floor(Math.random() * 90000) + 10000,
  };

  /* ---------- 种子随机数 ---------- */
  function mulberry32(a) {
    return function () {
      a |= 0; a = (a + 0x6D2B79F5) | 0;
      let t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  /* 生成每一条内部边的凹凸形状：
     knob = 0 平直边 / 1 凸块 / 2 凹槽。
     同一格与相邻格共享同一条边（key 相同），保证完全咬合。 */
  function buildKnobs() {
    const rand = mulberry32(state.seed);
    const knobs = {};
    for (let r = 0; r < state.rows; r++) {
      for (let c = 0; c < state.cols; c++) {
        const x = rand();
        const knob = x < 0.42 ? 1 : x < 0.84 ? 2 : 0;
        if (c < state.cols - 1) knobs[`v${r}_${c}`] = knob;
        if (r < state.rows - 1) knobs[`h${r}_${c}`] = knob;
      }
    }
    return knobs;
  }

  /* 沿 p1→p2 画一条拼图边。
     用正弦偏移近似经典拼图边的「颈部内收 + 中央凸起」轮廓。 */
  function traceEdge(g, p1, p2, knob) {
    const L = Math.hypot(p2.x - p1.x, p2.y - p1.y);
    if (!L) return;
    const ux = (p2.x - p1.x) / L, uy = (p2.y - p1.y) / L;
    const nx = -uy, ny = ux;
    const s = knob === 0 ? 0 : (knob === 1 ? 1 : -1);
    const neck = 0.06, amp = 0.17;
    const off = (t) => (knob === 0 ? 0 : s * (amp * Math.pow(Math.sin(Math.PI * t), 1.2) - neck));
    const pt = (t) => ({
      x: p1.x + ux * L * t + nx * L * off(t),
      y: p1.y + uy * L * t + ny * L * off(t),
    });

    const N = 14;
    g.moveTo(p1.x, p1.y);
    let prev = pt(0);
    for (let i = 1; i <= N; i++) {
      const p = pt(i / N);
      const mx = (prev.x + p.x) / 2, my = (prev.y + p.y) / 2;
      if (i === N) g.lineTo(p.x, p.y);
      else g.quadraticCurveTo(prev.x, prev.y, mx, my);
      prev = p;
    }
  }

  /* 第 (r,c) 块的完整闭合路径（四条边） */
  function piecePath(g, r, c, cw, ch, knobs) {
    const x0 = c * cw, y0 = r * ch, x1 = x0 + cw, y1 = y0 + ch;
    g.beginPath();
    // 上边（左→右）
    if (r === 0) { g.moveTo(x0, y0); g.lineTo(x1, y0); }
    else traceEdge(g, { x: x0, y: y0 }, { x: x1, y: y0 }, knobs[`h${r - 1}_${c}`]);
    // 右边（上→下）
    if (c === state.cols - 1) g.lineTo(x1, y1);
    else traceEdge(g, { x: x1, y: y0 }, { x: x1, y: y1 }, knobs[`v${r}_${c}`]);
    // 下边（右→左）
    if (r === state.rows - 1) g.lineTo(x0, y1);
    else traceEdge(g, { x: x1, y: y1 }, { x: x0, y: y1 }, knobs[`h${r}_${c}`]);
    // 左边（下→上）
    if (c === 0) g.lineTo(x0, y0);
    else traceEdge(g, { x: x0, y: y1 }, { x: x0, y: y0 }, knobs[`v${r}_${c - 1}`]);
    g.closePath();
  }

  /* ---------- 渲染 ---------- */
  function render() {
    const canvas = $('jigsaw-canvas');
    const { img, cols, rows, lineArt, gap, numbers } = state;
    if (!img) return;

    const scale = Math.min(1, 2200 / Math.max(img.width, img.height));
    const W = Math.round(img.width * scale);
    const H = Math.round(img.height * scale);
    canvas.width = W;
    canvas.height = H;

    const g = canvas.getContext('2d');
    g.fillStyle = '#ffffff';
    g.fillRect(0, 0, W, H);

    const cw = W / cols, ch = H / rows;
    const knobs = buildKnobs();

    if (!lineArt) {
      // 逐块裁剪绘制原图
      for (let r = 0; r < rows; r++) {
        for (let c = 0; c < cols; c++) {
          g.save();
          piecePath(g, r, c, cw, ch, knobs);
          g.clip();
          g.drawImage(img, 0, 0, W, H);
          g.restore();
        }
      }
    }

    // 切割线（块轮廓）
    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        piecePath(g, r, c, cw, ch, knobs);
        if (lineArt) {
          g.fillStyle = '#ffffff';
          g.fill();
          g.strokeStyle = '#1f2937';
          g.lineWidth = 1.8;
          g.stroke();
        } else {
          g.strokeStyle = '#ffffff';
          g.lineWidth = gap;
          g.stroke();
          if (gap > 0) {
            g.strokeStyle = 'rgba(15,17,28,.35)';
            g.lineWidth = Math.max(1, gap * 0.45);
            g.stroke();
          }
        }
      }
    }

    // 编号
    if (numbers) {
      const rad = Math.min(cw, ch) * 0.2;
      g.font = `700 ${Math.round(rad * 1.15)}px "Segoe UI", "Microsoft YaHei", sans-serif`;
      g.textAlign = 'center';
      g.textBaseline = 'middle';
      for (let r = 0; r < rows; r++) {
        for (let c = 0; c < cols; c++) {
          const cx = (c + 0.5) * cw, cy = (r + 0.5) * ch;
          g.beginPath();
          g.arc(cx, cy, rad, 0, Math.PI * 2);
          g.fillStyle = lineArt ? '#ffffff' : 'rgba(15,17,28,.72)';
          g.fill();
          g.strokeStyle = lineArt ? '#1f2937' : 'rgba(255,255,255,.55)';
          g.lineWidth = 1.5;
          g.stroke();
          g.fillStyle = lineArt ? '#1f2937' : '#ffffff';
          g.fillText(String(r * cols + c + 1), cx, cy + 1);
        }
      }
    }

    $('jigsaw-info').textContent =
      `${img.width}×${img.height}px · ${cols}×${rows} = ${cols * rows} 块 · 形状种子 #${state.seed}`;
    $('jigsaw-seed').textContent = `形状种子 #${state.seed}`;
  }

  /* ---------- 初始化 ---------- */
  function init() {
    Tools.jigsaw = createImageLoader({
      zone: 'jigsaw-drop',
      input: 'jigsaw-file',
      thumb: 'jigsaw-thumb',
      onImage: (img) => { state.img = img; render(); },
    });

    $('jigsaw-cols').addEventListener('change', () => { state.cols = +$('jigsaw-cols').value; render(); });
    $('jigsaw-rows').addEventListener('change', () => { state.rows = +$('jigsaw-rows').value; render(); });
    $('jigsaw-num').addEventListener('change', () => { state.numbers = $('jigsaw-num').checked; render(); });
    $('jigsaw-line').addEventListener('change', () => { state.lineArt = $('jigsaw-line').checked; render(); });
    $('jigsaw-gap').addEventListener('input', () => {
      state.gap = +$('jigsaw-gap').value;
      $('jigsaw-gapval').textContent = state.gap + ' px';
      render();
    });
    $('jigsaw-reshape').addEventListener('click', () => {
      state.seed = Math.floor(Math.random() * 90000) + 10000;
      render();
      toast('🎲 已生成新的块形状');
    });
    $('jigsaw-download').addEventListener('click', () => {
      if (!state.img) { toast('⚠️ 请先上传图片'); return; }
      downloadCanvas($('jigsaw-canvas'), `拼图图纸_${state.cols}x${state.rows}_${state.seed}.png`);
    });
  }

  /* 首次切换到拼图标签页时载入示例图 */
  function ensureDemo() {
    if (state.img) return;
    toImage(makeDemoImage().toDataURL('image/png')).then((img) => {
      if (!img || state.img) return;
      state.img = img;
      Tools.jigsaw.loadImage(img);
      render();
      toast('🐱 已载入示例图，试试上传自己的图片吧');
    });
  }

  return { init, ensureDemo, render };
})();
