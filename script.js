/* ================================================================
   极客智造 · PC 配置器
   - 真实硬件选配 & 实时价格计算
   - URL Hash 编码 / 解码，一键分享配置
   - 预设方案库
   ================================================================ */

// ── 硬件数据库 ──
const PARTS = {
  cpu: {
    name: 'CPU 处理器',
    icon: '🧠',
    items: [
      { id: 'i3-12100f',  name: 'Intel Core i3-12100F',    spec: '4核8线程 / 4.3GHz',       price: 549 },
      { id: 'i5-12400f',  name: 'Intel Core i5-12400F',    spec: '6核12线程 / 4.4GHz',      price: 899 },
      { id: 'i5-13400f',  name: 'Intel Core i5-13400F',    spec: '10核16线程 / 4.6GHz',     price: 1199 },
      { id: 'i5-13600kf', name: 'Intel Core i5-13600KF',   spec: '14核20线程 / 5.1GHz',     price: 1799 },
      { id: 'i7-13700kf', name: 'Intel Core i7-13700KF',   spec: '16核24线程 / 5.4GHz',     price: 2599 },
      { id: 'i9-13900kf', name: 'Intel Core i9-13900KF',   spec: '24核32线程 / 5.8GHz',     price: 3899 },
      { id: 'r5-5600',    name: 'AMD Ryzen 5 5600',        spec: '6核12线程 / 4.4GHz',      price: 699 },
      { id: 'r5-7600x',   name: 'AMD Ryzen 5 7600X',       spec: '6核12线程 / 5.3GHz',      price: 1399 },
      { id: 'r7-7800x3d', name: 'AMD Ryzen 7 7800X3D',     spec: '8核16线程 / 5.0GHz / 3D', price: 2899 },
      { id: 'r9-7950x',   name: 'AMD Ryzen 9 7950X',       spec: '16核32线程 / 5.7GHz',     price: 3799 },
    ]
  },
  gpu: {
    name: '显卡',
    icon: '🎮',
    items: [
      { id: 'rtx4060',        name: 'RTX 4060 8GB',            spec: 'Ada Lovelace / DLSS 3',      price: 2299 },
      { id: 'rtx4060ti',      name: 'RTX 4060 Ti 8GB',         spec: '4352 CUDA / 16GB 可选',       price: 3199 },
      { id: 'rtx4070s',       name: 'RTX 4070 SUPER 12GB',     spec: '7168 CUDA / 1440p 高刷',      price: 4799 },
      { id: 'rtx4070tis',     name: 'RTX 4070 Ti SUPER 16GB',  spec: '8448 CUDA / 4K 入门',         price: 6499 },
      { id: 'rtx4080s',       name: 'RTX 4080 SUPER 16GB',     spec: '10240 CUDA / 4K 高刷',        price: 8499 },
      { id: 'rtx4090',        name: 'RTX 4090 24GB',           spec: '16384 CUDA / 8K + AI',        price: 12999 },
      { id: 'rx6750gre',      name: 'RX 6750 GRE 12GB',        spec: 'RDNA 2 / 性价比之选',         price: 2199 },
      { id: 'rx7800xt',       name: 'RX 7800 XT 16GB',         spec: 'RDNA 3 / 1440p 通吃',         price: 3799 },
      { id: 'rx7900xtx',      name: 'RX 7900 XTX 24GB',        spec: 'RDNA 3 / 4K 旗舰',            price: 7299 },
    ]
  },
  motherboard: {
    name: '主板',
    icon: '🔧',
    items: [
      { id: 'b760m-d4',   name: 'B760M D4 (LGA1700)',     spec: 'M-ATX / DDR4 / PCIe 4.0',      price: 799 },
      { id: 'b760m-d5',   name: 'B760M D5 (LGA1700)',     spec: 'M-ATX / DDR5 / WiFi 6',         price: 999 },
      { id: 'z790-d5',    name: 'Z790 D5 (LGA1700)',      spec: 'ATX / DDR5 / PCIe 5.0 / OC',    price: 1699 },
      { id: 'b650m',      name: 'B650M (AM5)',            spec: 'M-ATX / DDR5 / PCIe 4.0',       price: 899 },
      { id: 'x670',       name: 'X670 (AM5)',             spec: 'ATX / DDR5 / PCIe 5.0 / OC',    price: 2099 },
    ]
  },
  ram: {
    name: '内存',
    icon: '💾',
    items: [
      { id: '16g-d4',     name: '16GB DDR4 3200MHz',       spec: '2×8GB / CL16',                  price: 299 },
      { id: '32g-d4',     name: '32GB DDR4 3200MHz',       spec: '2×16GB / CL16',                 price: 499 },
      { id: '16g-d5',     name: '16GB DDR5 5600MHz',       spec: '2×8GB / CL40',                  price: 399 },
      { id: '32g-d5',     name: '32GB DDR5 6000MHz',       spec: '2×16GB / CL30 / 甜点频率',       price: 699 },
      { id: '64g-d5',     name: '64GB DDR5 6000MHz',       spec: '2×32GB / CL30 / 创作必备',       price: 1399 },
    ]
  },
  storage: {
    name: '硬盘',
    icon: '💿',
    items: [
      { id: '512g-nvme',  name: '512GB NVMe SSD',          spec: 'PCIe 3.0 / 3500MB/s',           price: 279 },
      { id: '1t-nvme3',   name: '1TB NVMe SSD Gen3',       spec: 'PCIe 3.0 / 3500MB/s',           price: 399 },
      { id: '1t-nvme4',   name: '1TB NVMe SSD Gen4',       spec: 'PCIe 4.0 / 7400MB/s',           price: 499 },
      { id: '2t-nvme4',   name: '2TB NVMe SSD Gen4',       spec: 'PCIe 4.0 / 7400MB/s',           price: 849 },
      { id: '4t-nvme4',   name: '4TB NVMe SSD Gen4',       spec: 'PCIe 4.0 / 7400MB/s',           price: 1699 },
    ]
  },
  cooler: {
    name: '散热器',
    icon: '❄️',
    items: [
      { id: 'air-single',   name: '塔式风冷（单塔）',       spec: '4热管 / 解热 180W',             price: 149 },
      { id: 'air-dual',     name: '双塔风冷',              spec: '6热管 / 解热 250W',              price: 249 },
      { id: 'aio-240',      name: '240mm 一体式水冷',       spec: 'ARGB / 解热 280W',              price: 399 },
      { id: 'aio-360',      name: '360mm 一体式水冷',       spec: 'ARGB / 解热 350W',              price: 699 },
    ]
  },
  psu: {
    name: '电源',
    icon: '⚡',
    items: [
      { id: '650w',     name: '650W 80+ 金牌全模组',        spec: 'ATX 3.0 / 全日系电容',          price: 429 },
      { id: '750w',     name: '750W 80+ 金牌全模组',        spec: 'ATX 3.0 / PCIe 5.0 接口',       price: 579 },
      { id: '850w',     name: '850W 80+ 金牌全模组',        spec: 'ATX 3.0 / RTX 40 适用',         price: 749 },
      { id: '1000w',    name: '1000W 80+ 金牌全模组',       spec: 'ATX 3.0 / 双 CPU 供电',         price: 999 },
    ]
  },
  case: {
    name: '机箱',
    icon: '🏠',
    items: [
      { id: 'matx-tower',   name: 'M-ATX 中塔侧透',        spec: '钢化玻璃侧板 / 支持 240 水冷',  price: 249 },
      { id: 'atx-mid',      name: 'ATX 中塔侧透',          spec: 'Type-C / 支持 360 水冷',         price: 399 },
      { id: 'atx-full',     name: 'ATX 全塔',              spec: '超大空间 / 静音棉',              price: 599 },
      { id: 'mini-itx',     name: 'Mini-ITX 小钢炮',        spec: 'SFX / A4 结构 / 便携',           price: 449 },
    ]
  }
};

// 预设方案
const PRESETS = [
  {
    id: 'office',
    name: '入门办公',
    icon: '💼',
    desc: '日常办公、文档处理、视频会议、网页浏览，安静省电。',
    price: 3445,
    tags: ['办公', '影音', '入门'],
    featured: false,
    config: { cpu:'i3-12100f', gpu:null, motherboard:'b760m-d4', ram:'16g-d4', storage:'512g-nvme', cooler:'air-single', psu:'650w', case:'matx-tower' }
  },
  {
    id: 'mid-gaming',
    name: '中端游戏',
    icon: '🎯',
    desc: '1080P 高画质畅玩 3A 大作，兼顾轻度剪辑与直播。',
    price: 6944,
    tags: ['游戏', 'FPS', '性价比'],
    featured: true,
    config: { cpu:'i5-13400f', gpu:'rtx4060ti', motherboard:'b760m-d5', ram:'32g-d5', storage:'1t-nvme4', cooler:'air-dual', psu:'750w', case:'atx-mid' }
  },
  {
    id: 'creator',
    name: '创作设计',
    icon: '🎨',
    desc: '视频剪辑、PS/AI 设计、3D 建模渲染，生产力拉满。',
    price: 11394,
    tags: ['创作', '剪辑', '设计'],
    featured: false,
    config: { cpu:'i7-13700kf', gpu:'rtx4070s', motherboard:'z790-d5', ram:'64g-d5', storage:'2t-nvme4', cooler:'aio-360', psu:'850w', case:'atx-mid' }
  },
  {
    id: 'ai-workstation',
    name: 'AI 工作站',
    icon: '🤖',
    desc: 'AI 推理、模型训练、Stable Diffusion、深度学习。',
    price: 20696,
    tags: ['AI', '训练', '推理', '旗舰'],
    featured: true,
    config: { cpu:'r9-7950x', gpu:'rtx4090', motherboard:'x670', ram:'64g-d5', storage:'4t-nvme4', cooler:'aio-360', psu:'1000w', case:'atx-full' }
  },
  {
    id: 'budget-gaming',
    name: '实惠游戏',
    icon: '🕹️',
    desc: '1080P 中高画质游戏，学生装机性价比之选。',
    price: 5165,
    tags: ['游戏', '学生', '预算'],
    featured: false,
    config: { cpu:'r5-5600', gpu:'rx6750gre', motherboard:'b650m', ram:'16g-d5', storage:'1t-nvme3', cooler:'air-single', psu:'650w', case:'matx-tower' }
  },
  {
    id: '4k-gaming',
    name: '4K 游戏旗舰',
    icon: '👑',
    desc: '4K 高画质流畅运行所有游戏，光追全开无压力。',
    price: 17796,
    tags: ['4K', '光追', '旗舰'],
    featured: false,
    config: { cpu:'r7-7800x3d', gpu:'rtx4080s', motherboard:'x670', ram:'32g-d5', storage:'2t-nvme4', cooler:'aio-360', psu:'1000w', case:'atx-full' }
  },
];

// ── 状态管理 ──
let selected = {}; // { cpu: 'i5-13400f', gpu: 'rtx4060', ... }
let currentCategory = 'cpu';

// ── 初始化 ──
function init() {
  // 尝试从 URL hash 加载配置
  loadFromHash();

  // 渲染分类导航
  renderCategoryNav();

  // 渲染当前分类的配件
  renderParts(currentCategory);

  // 渲染预设方案
  renderPresets();

  // 更新摘要面板
  updateSummary();

  // 更新 Hero 面板
  updateHero();

  // 绑定事件
  bindEvents();

  // 监听 hash 变化（浏览器前进后退）
  window.addEventListener('hashchange', () => {
    loadFromHash();
    renderParts(currentCategory);
    updateSummary();
    updateHero();
  });
}

// ── 分类导航 ──
function renderCategoryNav() {
  const nav = document.getElementById('categoryNav');
  nav.innerHTML = '';
  Object.entries(PARTS).forEach(([key, cat]) => {
    const btn = document.createElement('button');
    btn.className = 'cat-btn' + (key === currentCategory ? ' active' : '') + (selected[key] ? ' done' : '');
    btn.dataset.cat = key;
    btn.innerHTML = `${cat.icon} ${cat.name}<span class="cat-check">✓</span>`;
    nav.appendChild(btn);
  });
}

// ── 渲染配件卡片 ──
function renderParts(category) {
  currentCategory = category;
  const area = document.getElementById('partsArea');
  const cat = PARTS[category];

  // 更新分类导航高亮
  document.querySelectorAll('.cat-btn').forEach(b => {
    b.classList.toggle('active', b.dataset.cat === category);
  });

  // "不选" 选项
  let html = `
    <div class="part-card ${!selected[category] ? 'selected' : ''}" data-part-id="_none_" data-cat="${category}">
      <div class="part-name">暂不选择</div>
      <span class="part-spec">跳过此项</span>
      <span class="part-price">¥0</span>
      <div class="part-check">✓</div>
    </div>
  `;

  cat.items.forEach(item => {
    const isSel = selected[category] === item.id;
    html += `
      <div class="part-card ${isSel ? 'selected' : ''}" data-part-id="${item.id}" data-cat="${category}">
        <div class="part-name">${item.name}</div>
        <span class="part-spec">${item.spec}</span>
        <span class="part-price">¥${item.price.toLocaleString()}</span>
        <div class="part-check">✓</div>
      </div>
    `;
  });

  area.innerHTML = html;
}

// ── 选择配件 ──
function selectPart(category, partId) {
  if (partId === '_none_') {
    delete selected[category];
  } else {
    selected[category] = partId;
  }
  renderParts(category);
  renderCategoryNav();
  updateSummary();
  updateHero();
  updateHash();
}

// ── 更新摘要面板 ──
function updateSummary() {
  const list = document.getElementById('summaryList');
  const totalEl = document.getElementById('totalPrice');
  let total = 0;
  let html = '';

  const orderedCats = ['cpu','gpu','motherboard','ram','storage','cooler','psu','case'];

  orderedCats.forEach(catKey => {
    if (selected[catKey]) {
      const cat = PARTS[catKey];
      const item = cat.items.find(i => i.id === selected[catKey]);
      if (item) {
        total += item.price;
        html += `
          <div class="summary-item">
            <div>
              <div class="s-item-cat">${cat.icon} ${cat.name}</div>
              <div class="s-item-name">${item.name}</div>
            </div>
            <div class="s-item-price">¥${item.price.toLocaleString()}</div>
          </div>
        `;
      }
    }
  });

  if (!html) {
    html = '<p class="empty-hint">👆 点击左侧硬件卡片开始配置</p>';
  }

  list.innerHTML = html;
  totalEl.textContent = '¥' + total.toLocaleString();
}

// ── 更新 Hero 面板 ──
function updateHero() {
  const specs = document.getElementById('heroSpecs');
  const priceEl = document.getElementById('heroPrice');
  const statusEl = document.getElementById('buildStatus');
  let total = 0;
  const keySpecs = ['cpu','gpu','ram','storage'];

  let html = '';
  keySpecs.forEach(catKey => {
    const cat = PARTS[catKey];
    let val = '—';
    if (selected[catKey]) {
      const item = cat.items.find(i => i.id === selected[catKey]);
      if (item) {
        val = item.name;
        total += item.price;
      }
    }
    html += `<div class="hero-spec-row"><span>${cat.name}</span><span class="hero-spec-val">${val}</span></div>`;
  });
  specs.innerHTML = html;

  // 计算其他已选配件
  Object.entries(selected).forEach(([k, v]) => {
    if (!keySpecs.includes(k) && PARTS[k]) {
      const item = PARTS[k].items.find(i => i.id === v);
      if (item) total += item.price;
    }
  });

  priceEl.textContent = '¥' + total.toLocaleString();

  const count = Object.keys(selected).length;
  if (count >= 6) {
    statusEl.textContent = '配置完整';
    statusEl.classList.add('ready');
  } else if (count > 0) {
    statusEl.textContent = '配置中…';
    statusEl.classList.remove('ready');
  } else {
    statusEl.textContent = '待配置';
    statusEl.classList.remove('ready');
  }
}

// ── URL Hash 编码 / 解码 ──
function encodeConfig() {
  if (Object.keys(selected).length === 0) return '';
  // 格式: cpu:id,gpu:id,ram:id,...
  const parts = Object.entries(selected).map(([k, v]) => `${k}:${v}`);
  return parts.join(',');
}

function decodeConfig(hash) {
  const config = {};
  if (!hash) return config;
  hash.split(',').forEach(pair => {
    const [k, v] = pair.split(':');
    if (k && v && PARTS[k] && PARTS[k].items.some(i => i.id === v)) {
      config[k] = v;
    }
  });
  return config;
}

function updateHash() {
  const encoded = encodeConfig();
  const newHash = encoded ? '#cfg=' + encoded : '';
  if (window.location.hash !== newHash) {
    // 使用 replaceState 避免产生过多历史记录
    if (encoded) {
      history.replaceState(null, '', '#' + encoded);
    } else {
      history.replaceState(null, '', window.location.pathname);
    }
  }
}

function loadFromHash() {
  const hash = window.location.hash.replace(/^#(cfg=)?/, '');
  selected = decodeConfig(hash);
}

// ── 获取完整分享链接 ──
function getShareUrl() {
  const encoded = encodeConfig();
  if (!encoded) return window.location.origin + window.location.pathname;
  return window.location.origin + window.location.pathname + '#' + encoded;
}

// ── 复制链接 ──
function copyShareLink() {
  const url = getShareUrl();
  navigator.clipboard.writeText(url).then(() => {
    showToast();
  }).catch(() => {
    // 降级方案
    const ta = document.createElement('textarea');
    ta.value = url;
    ta.style.cssText = 'position:fixed;left:-9999px';
    document.body.appendChild(ta);
    ta.select();
    document.execCommand('copy');
    document.body.removeChild(ta);
    showToast();
  });
}

function showToast() {
  const toast = document.getElementById('shareToast');
  toast.classList.add('show');
  clearTimeout(toast._timeout);
  toast._timeout = setTimeout(() => toast.classList.remove('show'), 2500);
}

// ── 导出配置单 ──
function exportConfig() {
  const orderedCats = ['cpu','gpu','motherboard','ram','storage','cooler','psu','case'];
  let total = 0;
  let text = '══════════════════════════\n';
  text += '  极客智造 · 电脑配置单\n';
  text += '══════════════════════════\n\n';

  orderedCats.forEach(catKey => {
    if (selected[catKey]) {
      const cat = PARTS[catKey];
      const item = cat.items.find(i => i.id === selected[catKey]);
      if (item) {
        total += item.price;
        text += `${cat.name}: ${item.name}\n`;
        text += `  规格: ${item.spec}\n`;
        text += `  价格: ¥${item.price.toLocaleString()}\n\n`;
      }
    }
  });

  text += '──────────────────────────\n';
  text += `合计: ¥${total.toLocaleString()}\n`;
  text += '──────────────────────────\n\n';
  text += `分享链接: ${getShareUrl()}\n`;

  // 创建下载
  const blob = new Blob([text], { type: 'text/plain;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = '极客智造_配置单.txt';
  a.click();
  URL.revokeObjectURL(url);
}

// ── 加载预设 ──
function loadPreset(presetId) {
  const preset = PRESETS.find(p => p.id === presetId);
  if (!preset) return;

  selected = {};
  Object.entries(preset.config).forEach(([k, v]) => {
    if (v !== null) selected[k] = v;
  });

  renderParts(currentCategory);
  renderCategoryNav();
  updateSummary();
  updateHero();
  updateHash();

  // 滚动到配置区
  document.getElementById('builder').scrollIntoView({ behavior: 'smooth' });
}

// ── 渲染预设方案 ──
function renderPresets() {
  const grid = document.getElementById('presetGrid');
  grid.innerHTML = PRESETS.map(p => `
    <div class="preset-card ${p.featured ? 'featured' : ''}">
      <div class="preset-icon">${p.icon}</div>
      <h3>${p.name}</h3>
      <span class="preset-price">¥${p.price.toLocaleString()}</span>
      <p class="preset-desc">${p.desc}</p>
      <div class="preset-tags">${p.tags.map(t => `<span class="preset-tag">${t}</span>`).join('')}</div>
      <button class="btn ${p.featured ? 'btn-primary' : 'btn-ghost'} btn-full" data-preset="${p.id}">
        ${p.featured ? '⭐ ' : ''}加载此方案
      </button>
    </div>
  `).join('');
}

// ── 事件绑定 ──
function bindEvents() {
  // 分类导航点击
  document.getElementById('categoryNav').addEventListener('click', (e) => {
    const btn = e.target.closest('.cat-btn');
    if (btn) {
      renderParts(btn.dataset.cat);
    }
  });

  // 配件卡片点击
  document.getElementById('partsArea').addEventListener('click', (e) => {
    const card = e.target.closest('.part-card');
    if (card) {
      selectPart(card.dataset.cat, card.dataset.partId);
    }
  });

  // 预设加载
  document.getElementById('presetGrid').addEventListener('click', (e) => {
    const btn = e.target.closest('[data-preset]');
    if (btn) {
      loadPreset(btn.dataset.preset);
    }
  });

  // 分享按钮
  document.getElementById('btnShare').addEventListener('click', copyShareLink);
  document.getElementById('btnCopyLink').addEventListener('click', copyShareLink);
  document.getElementById('btnHeroShare').addEventListener('click', copyShareLink);

  // 导出按钮
  document.getElementById('btnExport').addEventListener('click', exportConfig);

  // 清空按钮
  document.getElementById('btnClear').addEventListener('click', () => {
    selected = {};
    renderParts(currentCategory);
    renderCategoryNav();
    updateSummary();
    updateHero();
    updateHash();
  });

  // 键盘导航：左右箭头切换分类
  document.addEventListener('keydown', (e) => {
    if (e.target.closest('input, textarea, select')) return;
    const cats = Object.keys(PARTS);
    const idx = cats.indexOf(currentCategory);
    if (e.key === 'ArrowRight' && idx < cats.length - 1) {
      e.preventDefault();
      renderParts(cats[idx + 1]);
      document.querySelector(`.cat-btn[data-cat="${cats[idx + 1]}"]`)?.scrollIntoView({ block: 'nearest' });
    } else if (e.key === 'ArrowLeft' && idx > 0) {
      e.preventDefault();
      renderParts(cats[idx - 1]);
      document.querySelector(`.cat-btn[data-cat="${cats[idx - 1]}"]`)?.scrollIntoView({ block: 'nearest' });
    }
  });
}

// ── 启动 ──
document.addEventListener('DOMContentLoaded', init);
