/* ════════════════════════════════════════════════
   拼趣工坊 · 拼豆图纸工具
   图片 → 像素网格 → 色板映射 → 图纸渲染 + 色号清单
   ════════════════════════════════════════════════ */
const Pindou = (() => {

  /* ---------- 色板数据（近似标准色） ---------- */
  const P48 = [
    { name: '白', hex: '#F7F7F7' }, { name: '米白', hex: '#F1E7D0' },
    { name: '浅黄', hex: '#FFF3A0' }, { name: '黄', hex: '#FFD932' },
    { name: '金黄', hex: '#FFB300' }, { name: '橙', hex: '#FF8A1E' },
    { name: '浅橙', hex: '#FFB37B' }, { name: '珊瑚', hex: '#FF6B57' },
    { name: '红', hex: '#E03131' }, { name: '深红', hex: '#A61E22' },
    { name: '酒红', hex: '#7B2E3B' }, { name: '浅粉', hex: '#FFC9DD' },
    { name: '粉', hex: '#FF8FBE' }, { name: '玫红', hex: '#E6487E' },
    { name: '品红', hex: '#C4388F' }, { name: '紫', hex: '#8E4FC0' },
    { name: '浅紫', hex: '#C3A6E8' }, { name: '深紫', hex: '#4A2C78' },
    { name: '藏蓝', hex: '#2C3E7A' }, { name: '蓝', hex: '#2F6BE0' },
    { name: '天蓝', hex: '#6FC3F2' }, { name: '浅蓝', hex: '#B8E2F7' },
    { name: '青', hex: '#26C6DA' }, { name: '薄荷', hex: '#7FE0C3' },
    { name: '浅绿', hex: '#A8E063' }, { name: '绿', hex: '#4CAF50' },
    { name: '深绿', hex: '#1E6E33' }, { name: '橄榄', hex: '#6B7A2E' },
    { name: '浅棕', hex: '#D7B98E' }, { name: '驼色', hex: '#C99B6B' },
    { name: '棕', hex: '#8D5524' }, { name: '深棕', hex: '#54321C' },
    { name: '浅灰', hex: '#D4D4D4' }, { name: '灰', hex: '#9E9E9E' },
    { name: '深灰', hex: '#565656' }, { name: '黑', hex: '#1C1C1C' },
    { name: '荧光黄', hex: '#E8F24E' }, { name: '荧光绿', hex: '#58E34B' },
    { name: '荧光橙', hex: '#FF9D3C' }, { name: '荧光粉', hex: '#FF5FA8' },
    { name: '西瓜红', hex: '#F0567C' }, { name: '蓝绿', hex: '#00A99D' },
    { name: '灰蓝', hex: '#6E93B3' }, { name: '香芋', hex: '#B7A6D9' },
    { name: '奶油', hex: '#FFE9C2' }, { name: '杏色', hex: '#FFC99E' },
    { name: '军绿', hex: '#4E5A37' }, { name: '雾灰蓝', hex: '#98A8B8' },
  ];
  const IDX24 = [0, 1, 2, 3, 4, 5, 7, 8, 9, 11, 12, 13, 15, 16, 18, 19, 20, 23, 25, 26, 29, 31, 33, 35];
  const IDX16 = [0, 3, 5, 8, 9, 12, 13, 15, 18, 19, 23, 25, 29, 31, 33, 35];

  const PALETTES = {
    p48: { name: '经典 48 色', colors: P48 },
    p24: { name: '简约 24 色', colors: IDX24.map((i) => P48[i]) },
    p16: { name: '基础 16 色', colors: IDX16.map((i) => P48[i]) },
  };
  // 预计算 RGB
  for (const key in PALETTES) {
    PALETTES[key].colors = PALETTES[key].colors.map((c) => {
      const n = parseInt(c.hex.slice(1), 16);
      return { name: c.name, hex: c.hex, r: (n >> 16) & 255, g: (n >> 8) & 255, b: n & 255 };
    });
  }

  /* ---------- 状态 ---------- */
  const state = {
    img: null,
    w: 29, h: 29,
    paletteKey: 'p48',
    limit: 0,          // 0 = 使用整个色板
    cellSize: 22,
    shape: 'square',   // square | round
    showGrid: true,
    showCodes: true,
    keepRatio: false,
    grid: null,        // { cells: int[], palette: colors[], letters: str[] }
  };

  /* ---------- 颜色工具 ---------- */
  function nearestColor(r, g, b, pal) {
    let best = 0, bd = Infinity;
    for (let i = 0; i < pal.length; i++) {
      const p = pal[i];
      const dr = r - p.r, dg = g - p.g, db = b - p.b;
      const d = 2 * dr * dr + 4 * dg * dg + 3 * db * db;
      if (d < bd) { bd = d; best = i; }
    }
    return best;
  }

  function luma(r, g, b) { return 0.299 * r + 0.587 * g + 0.114 * b; }

  /* 中位切分：把像素集压缩为 n 个代表色 */
  function medianCut(pixels, n) {
    const map = new Map();
    for (const [r, g, b] of pixels) {
      const k = (r << 16) | (g << 8) | b;
      const e = map.get(k);
      if (e) e.count++;
      else map.set(k, { r, g, b, count: 1 });
    }
    const boxOf = (items) => ({
      items,
      min: items.reduce((m, it) => [Math.min(m[0], it.r), Math.min(m[1], it.g), Math.min(m[2], it.b)], [255, 255, 255]),
      max: items.reduce((m, it) => [Math.max(m[0], it.r), Math.max(m[1], it.g), Math.max(m[2], it.b)], [0, 0, 0]),
    });
    const spread = (b) => b.max[0] - b.min[0] + b.max[1] - b.min[1] + b.max[2] - b.min[2];
    const CH = ['r', 'g', 'b'];

    let boxes = [boxOf([...map.values()])];
    while (boxes.length < n) {
      let bi = -1, bs = -1;
      boxes.forEach((b, i) => { const s = spread(b); if (s > bs) { bs = s; bi = i; } });
      if (bi < 0 || boxes[bi].items.length < 2) break;
      const box = boxes.splice(bi, 1)[0];
      const ch = [0, 1, 2].reduce((a, c) => (box.max[c] - box.min[c]) > (box.max[a] - box.min[a]) ? c : a, 0);
      box.items.sort((x, y) => x[CH[ch]] - y[CH[ch]]);
      const total = box.items.reduce((s, it) => s + it.count, 0);
      let acc = 0, cut = box.items.length - 1;
      for (let i = 0; i < box.items.length; i++) {
        acc += box.items[i].count;
        if (acc >= total / 2) { cut = i; break; }
      }
      const a = box.items.slice(0, cut + 1);
      const b = box.items.slice(cut + 1);
      if (a.length) boxes.push(boxOf(a));
      if (b.length) boxes.push(boxOf(b));
    }
    return boxes.map((b) => {
      let r = 0, g = 0, bl = 0, c = 0;
      for (const it of b.items) { r += it.r * it.count; g += it.g * it.count; bl += it.b * it.count; c += it.count; }
      return { name: '自定义', hex: '#' + ((1 << 24) | (Math.round(r / c) << 16) | (Math.round(g / c) << 8) | Math.round(bl / c)).toString(16).slice(1).toUpperCase(), r: Math.round(r / c), g: Math.round(g / c), b: Math.round(bl / c) };
    });
  }

  const letterOf = (i) => (i < 26 ? String.fromCharCode(65 + i) : String.fromCharCode(64 + Math.floor(i / 26)) + String.fromCharCode(65 + (i % 26)));

  /* ---------- 核心：采样 + 量化 ---------- */
  function updateGrid() {
    if (!state.img) return;
    const { w, h, img } = state;

    // 1) 缩放到网格（浏览器做区域平均）
    const off = document.createElement('canvas');
    off.width = w; off.height = h;
    const g = off.getContext('2d', { willReadFrequently: true });
    g.imageSmoothingEnabled = true;
    g.imageSmoothingQuality = 'high';
    if (state.keepRatio) {
      const s = Math.min(w / img.width, h / img.height);
      const dw = img.width * s, dh = img.height * s;
      g.drawImage(img, (w - dw) / 2, (h - dh) / 2, dw, dh);
    } else {
      g.drawImage(img, 0, 0, w, h);
    }
    const data = g.getImageData(0, 0, w, h).data;

    const cells = new Array(w * h).fill(-2); // -2 = 留白空格
    const pixels = [];
    for (let i = 0; i < w * h; i++) {
      const a = data[i * 4 + 3];
      if (a < 10) continue; // 留白 = 空
      pixels.push([data[i * 4], data[i * 4 + 1], data[i * 4 + 2]]);
    }

    // 2) 确定色板
    const palette = state.limit > 0 ? medianCut(pixels, state.limit) : PALETTES[state.paletteKey].colors;

    // 3) 每个格子映射到最近色（留白格保持 -2）
    for (let i = 0; i < w * h; i++) {
      if (data[i * 4 + 3] < 10) continue; // 留白
      cells[i] = nearestColor(data[i * 4], data[i * 4 + 1], data[i * 4 + 2], palette);
    }

    // 4) 按用量排序分配色号字母
    const counts = new Array(palette.length).fill(0);
    for (const c of cells) if (c >= 0) counts[c]++;
    const order = counts
      .map((n, idx) => ({ n, idx }))
      .filter((e) => e.n > 0)
      .sort((a, b) => b.n - a.n);
    const letters = new Array(palette.length);
    order.forEach((e, i) => { letters[e.idx] = letterOf(i); });

    state.grid = { cells, palette, letters, counts, order, total: order.reduce((s, e) => s + e.n, 0) };
  }

  /* ---------- 渲染 ---------- */
  function render() {
    const canvas = $('pindou-canvas');
    const g = canvas.getContext('2d');
    const { w, h, cellSize: px, grid } = state;
    if (!grid) return;

    canvas.width = w * px;
    canvas.height = h * px;
    g.fillStyle = '#ffffff';
    g.fillRect(0, 0, canvas.width, canvas.height);

    const { cells, palette, letters } = grid;

    // 网格线
    if (state.showGrid) {
      g.strokeStyle = 'rgba(0,0,0,.14)';
      g.lineWidth = 1;
      g.beginPath();
      for (let x = 0; x <= w; x++) { g.moveTo(x * px + .5, 0); g.lineTo(x * px + .5, h * px); }
      for (let y = 0; y <= h; y++) { g.moveTo(0, y * px + .5); g.lineTo(w * px, y * px + .5); }
      g.stroke();
    }

    // 珠子
    for (let i = 0; i < w * h; i++) {
      const idx = cells[i];
      if (idx < 0) continue;
      const c = palette[idx];
      const x = (i % w) * px, y = Math.floor(i / w) * px;

      if (state.shape === 'round') {
        // 圆珠 + 高光
        const cx = x + px / 2, cy = y + px / 2, r = px * 0.46;
        g.fillStyle = c.hex;
        g.beginPath(); g.arc(cx, cy, r, 0, Math.PI * 2); g.fill();
        g.strokeStyle = 'rgba(0,0,0,.18)';
        g.lineWidth = 1;
        g.stroke();
        g.fillStyle = 'rgba(255,255,255,.38)';
        g.beginPath(); g.ellipse(cx - r * 0.32, cy - r * 0.34, r * 0.3, r * 0.2, -0.6, 0, Math.PI * 2); g.fill();
      } else {
        g.fillStyle = c.hex;
        g.fillRect(x, y, px, px);
      }

      // 色号字母
      if (state.showCodes && px >= 12 && letters[idx]) {
        g.fillStyle = luma(c.r, c.g, c.b) > 150 ? 'rgba(20,20,28,.75)' : 'rgba(255,255,255,.92)';
        g.font = `700 ${Math.round(px * 0.55)}px Consolas, monospace`;
        g.textAlign = 'center';
        g.textBaseline = 'middle';
        g.fillText(letters[idx], x + px / 2, y + px / 2 + 0.5);
      }
    }
  }

  /* ---------- 统计与清单 ---------- */
  function renderStats() {
    const { w, h, grid } = state;
    const box = $('pindou-stats');
    const boards = Math.ceil(w / 29) * Math.ceil(h / 29);
    box.innerHTML = `
      <div class="stat-chip"><b>${grid.total}</b><span>总用豆（颗）</span></div>
      <div class="stat-chip"><b>${boards}</b><span>29×29 豆盘（块）</span></div>
      <div class="stat-chip"><b>${grid.order.length}</b><span>使用颜色</span></div>
      <div class="stat-chip"><b>${w}×${h}</b><span>图纸尺寸（格）</span></div>`;
    $('pindou-meta').textContent = `${w} × ${h} 格 · 共 ${grid.total} 颗豆`;
  }

  function renderLegend() {
    const { grid } = state;
    const box = $('pindou-legend');
    if (!grid.order.length) { box.innerHTML = ''; return; }
    const max = grid.order[0].n;
    box.innerHTML = grid.order.map((e) => {
      const c = grid.palette[e.idx];
      const pct = Math.round((e.n / max) * 100);
      return `
        <div class="legend-row">
          <span class="swatch" style="background:${c.hex}"></span>
          <span class="letter">${grid.letters[e.idx]}</span>
          <span class="l-name">${c.name}<span class="l-hex"> ${c.hex}</span></span>
          <span class="l-count">${e.n} 颗</span>
          <span class="l-bar"><i style="width:${pct}%;background:${c.hex}"></i></span>
        </div>`;
    }).join('');
  }

  function buildListText() {
    const { w, h, grid } = state;
    const lines = [`拼豆图纸 ${w}×${h} · 共 ${grid.total} 颗`, ''];
    for (const e of grid.order) {
      const c = grid.palette[e.idx];
      lines.push(`${grid.letters[e.idx]}  ${c.name.padEnd(4, '　')} ${c.hex}  × ${e.n} 颗`);
    }
    return lines.join('\n');
  }

  /* ---------- 全流程 ---------- */
  function update() {
    updateGrid();
    render();
    renderStats();
    renderLegend();
  }

  let updateTimer = null;
  function debouncedUpdate() {
    clearTimeout(updateTimer);
    updateTimer = setTimeout(update, 80);
  }

  /* ---------- 初始化 ---------- */
  function init() {
    Tools.pindou = createImageLoader({
      zone: 'pindou-drop',
      input: 'pindou-file',
      thumb: 'pindou-thumb',
      onImage: (img) => { state.img = img; update(); },
    });

    // 预设尺寸
    const presetBox = $('pindou-presets');
    const markPreset = () => {
      const act = (state.w === 29 && state.h === 29) || (state.w === 29 && state.h === 58) ||
        (state.w === 50 && state.h === 50) || (state.w === 58 && state.h === 58) || (state.w === 100 && state.h === 100);
      presetBox.querySelectorAll('.chip').forEach((b) =>
        b.classList.toggle('active', +b.dataset.w === state.w && +b.dataset.h === state.h));
      if (!act) presetBox.querySelectorAll('.chip').forEach((b) => b.classList.remove('active'));
    };
    presetBox.addEventListener('click', (e) => {
      const btn = e.target.closest('.chip');
      if (!btn) return;
      state.w = +btn.dataset.w;
      state.h = +btn.dataset.h;
      $('pindou-w').value = state.w;
      $('pindou-h').value = state.h;
      markPreset();
      update();
    });

    $('pindou-w').addEventListener('change', () => {
      state.w = Math.min(120, Math.max(4, +$('pindou-w').value || 4));
      $('pindou-w').value = state.w;
      markPreset(); update();
    });
    $('pindou-h').addEventListener('change', () => {
      state.h = Math.min(120, Math.max(4, +$('pindou-h').value || 4));
      $('pindou-h').value = state.h;
      markPreset(); update();
    });
    $('pindou-aspect').addEventListener('click', () => {
      if (!state.img) { toast('⚠️ 请先上传图片'); return; }
      state.h = Math.min(120, Math.max(4, Math.round((state.w * state.img.height) / state.img.width)));
      $('pindou-h').value = state.h;
      markPreset(); update();
    });

    // 色板 / 颜色数量
    $('pindou-palette').addEventListener('change', () => { state.paletteKey = $('pindou-palette').value; update(); });
    $('pindou-limit').addEventListener('change', () => { state.limit = +$('pindou-limit').value; update(); });

    // 显示样式
    $('pindou-shape').addEventListener('change', () => { state.shape = $('pindou-shape').value; render(); });
    $('pindou-cell').addEventListener('input', () => {
      state.cellSize = +$('pindou-cell').value;
      $('pindou-cellval').textContent = state.cellSize + ' px';
      debouncedUpdate();
    });
    $('pindou-grid').addEventListener('change', () => { state.showGrid = $('pindou-grid').checked; render(); });
    $('pindou-codes').addEventListener('change', () => { state.showCodes = $('pindou-codes').checked; render(); });
    $('pindou-keep').addEventListener('change', () => { state.keepRatio = $('pindou-keep').checked; update(); });

    // 导出
    $('pindou-download').addEventListener('click', () => {
      if (!state.grid) { toast('⚠️ 请先上传图片'); return; }
      downloadCanvas($('pindou-canvas'), `拼豆图纸_${state.w}x${state.h}.png`);
    });
    $('pindou-copy').addEventListener('click', () => {
      if (!state.grid) { toast('⚠️ 请先上传图片'); return; }
      copyText(buildListText(), '✅ 色号清单已复制');
    });

    markPreset();
  }

  function loadDemo() {
    if (state.img) return;
    toImage(makeDemoImage().toDataURL('image/png')).then((img) => {
      if (img) {
        state.img = img;
        Tools.pindou.loadImage(img);
        update();
        toast('🐱 已载入示例图，试试上传自己的图片吧');
      }
    });
  }

  return { init, loadDemo, update };
})();
