/* ════════════════════════════════════════════════
   拼趣工坊 · 公共脚本
   标签页切换 / 图片上传组件 / 粘贴 / 提示 / 示例图
   ════════════════════════════════════════════════ */
const $ = (id) => document.getElementById(id);

/* ---------- Toast ---------- */
let toastTimer = null;
function toast(msg) {
  const el = $('toast');
  el.textContent = msg;
  el.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => el.classList.remove('show'), 2200);
}

/* ---------- 工具注册（供粘贴图片路由） ---------- */
const Tools = {};
let activeTool = 'pindou';

function setupTabs() {
  document.querySelectorAll('.tab-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      if (btn.dataset.tab === activeTool) return;
      document.querySelectorAll('.tab-btn').forEach((b) => b.classList.toggle('active', b === btn));
      document.querySelectorAll('.tool-panel').forEach((p) => p.classList.toggle('active', p.id === 'tab-' + btn.dataset.tab));
      activeTool = btn.dataset.tab;
      if (activeTool === 'jigsaw') Jigsaw.ensureDemo();
    });
  });
  // Hero 按钮跳转
  document.querySelectorAll('[data-goto]').forEach((b) =>
    b.addEventListener('click', () => {
      document.querySelector('.tab-btn[data-tab="' + b.dataset.goto + '"]').click();
      window.scrollTo({ top: document.querySelector('.tools').offsetTop - 100, behavior: 'smooth' });
    })
  );
}

/* ---------- 图片上传组件 ---------- */
function createImageLoader(opts) {
  const zone = $(opts.zone);
  const input = $(opts.input);
  const thumb = $(opts.thumb);
  let currentUrl = null;

  zone.addEventListener('click', () => input.click());
  input.addEventListener('change', () => {
    if (input.files[0]) loadFile(input.files[0]);
    input.value = '';
  });
  ['dragover', 'dragenter'].forEach((ev) =>
    zone.addEventListener(ev, (e) => { e.preventDefault(); zone.classList.add('drag'); })
  );
  ['dragleave', 'drop'].forEach((ev) =>
    zone.addEventListener(ev, (e) => { e.preventDefault(); zone.classList.remove('drag'); })
  );
  zone.addEventListener('drop', (e) => {
    const f = e.dataTransfer.files && e.dataTransfer.files[0];
    if (f) loadFile(f);
  });

  function loadFile(file) {
    if (!file.type.startsWith('image/')) { toast('⚠️ 请选择图片文件'); return; }
    const img = new Image();
    const url = URL.createObjectURL(file);
    img.onload = () => {
      if (currentUrl) URL.revokeObjectURL(currentUrl);
      currentUrl = url;
      showThumb(url);
      opts.onImage(img);
      toast('✅ 图片已载入');
    };
    img.onerror = () => { URL.revokeObjectURL(url); toast('⚠️ 图片读取失败'); };
    img.src = url;
  }

  function showThumb(url) {
    thumb.src = url;
    thumb.hidden = false;
    zone.querySelector('.dz-empty').hidden = true;
  }

  return {
    /* 供「粘贴」「示例图」等外部来源使用 */
    loadImage(img) {
      if (currentUrl) URL.revokeObjectURL(currentUrl);
      currentUrl = img.src;
      showThumb(img.src);
      opts.onImage(img);
    },
  };
}

/* ---------- 全局粘贴图片（Ctrl+V） ---------- */
document.addEventListener('paste', (e) => {
  const items = (e.clipboardData && e.clipboardData.items) || [];
  for (const it of items) {
    if (it.type.startsWith('image/')) {
      const file = it.getAsFile();
      const img = new Image();
      const url = URL.createObjectURL(file);
      img.onload = () => {
        if (Tools[activeTool]) Tools[activeTool].loadImage(img);
        toast('✅ 已粘贴图片');
      };
      img.src = url;
      break;
    }
  }
});

/* ---------- 示例图（像素风小猫） ---------- */
function makeDemoImage() {
  const c = document.createElement('canvas');
  c.width = 96; c.height = 96;
  const g = c.getContext('2d');

  const bg = g.createLinearGradient(0, 0, 0, 96);
  bg.addColorStop(0, '#8fd8e8');
  bg.addColorStop(1, '#4a7fb5');
  g.fillStyle = bg;
  g.fillRect(0, 0, 96, 96);

  g.fillStyle = '#ffe066';
  g.beginPath(); g.arc(78, 18, 11, 0, Math.PI * 2); g.fill();

  // 耳朵
  g.fillStyle = '#f5a623';
  g.beginPath(); g.moveTo(24, 44); g.lineTo(26, 14); g.lineTo(48, 34); g.closePath(); g.fill();
  g.beginPath(); g.moveTo(72, 44); g.lineTo(70, 14); g.lineTo(48, 34); g.closePath(); g.fill();
  // 头
  g.beginPath(); g.arc(48, 56, 30, 0, Math.PI * 2); g.fill();
  // 内耳
  g.fillStyle = '#ff8fa3';
  g.beginPath(); g.moveTo(30, 40); g.lineTo(30, 24); g.lineTo(43, 36); g.closePath(); g.fill();
  g.beginPath(); g.moveTo(66, 40); g.lineTo(66, 24); g.lineTo(53, 36); g.closePath(); g.fill();
  // 眼睛
  g.fillStyle = '#1c1c1c';
  g.beginPath(); g.arc(38, 54, 4, 0, Math.PI * 2); g.fill();
  g.beginPath(); g.arc(58, 54, 4, 0, Math.PI * 2); g.fill();
  g.fillStyle = '#fff';
  g.beginPath(); g.arc(39, 52, 1.4, 0, Math.PI * 2); g.fill();
  g.beginPath(); g.arc(59, 52, 1.4, 0, Math.PI * 2); g.fill();
  // 鼻子和嘴
  g.fillStyle = '#e6487e';
  g.beginPath(); g.moveTo(44, 62); g.lineTo(52, 62); g.lineTo(48, 67); g.closePath(); g.fill();
  g.strokeStyle = '#1c1c1c'; g.lineWidth = 1.6; g.lineCap = 'round';
  g.beginPath(); g.arc(48, 60, 7, 0.15 * Math.PI, 0.85 * Math.PI); g.stroke();
  // 胡须
  g.beginPath();
  g.moveTo(18, 56); g.lineTo(30, 58);
  g.moveTo(18, 64); g.lineTo(30, 63);
  g.moveTo(78, 56); g.lineTo(66, 58);
  g.moveTo(78, 64); g.lineTo(66, 63);
  g.stroke();
  // 蝴蝶结
  g.fillStyle = '#e6487e';
  g.beginPath(); g.arc(40, 82, 7, 0, Math.PI * 2); g.fill();
  g.beginPath(); g.arc(56, 82, 7, 0, Math.PI * 2); g.fill();
  g.beginPath(); g.arc(48, 82, 3.4, 0, Math.PI * 2); g.fill();

  return c;
}

function toImage(src) {
  return new Promise((resolve) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () => resolve(null);
    img.src = src;
  });
}

/* ---------- 下载 PNG ---------- */
function downloadCanvas(canvas, filename) {
  canvas.toBlob((blob) => {
    if (!blob) { toast('⚠️ 导出失败，请重试'); return; }
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = filename;
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 2000);
    toast('✅ 图纸已下载');
  }, 'image/png');
}

/* ---------- 复制文本 ---------- */
async function copyText(text, okMsg) {
  try {
    await navigator.clipboard.writeText(text);
  } catch (e) {
    const ta = document.createElement('textarea');
    ta.value = text;
    document.body.appendChild(ta);
    ta.select();
    document.execCommand('copy');
    ta.remove();
  }
  toast(okMsg);
}

/* ---------- 启动 ---------- */
document.addEventListener('DOMContentLoaded', () => {
  setupTabs();
  Pindou.init();
  Jigsaw.init();
  Pindou.loadDemo();
});
