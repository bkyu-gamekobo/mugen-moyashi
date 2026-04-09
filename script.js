// ===== 設備データ =====
const EQUIPMENT = [
  { name: '霧吹き',           price: 10,     effect: 0.1, desc: '手動で水をやる。地道な一歩。' },
  { name: '育苗トレー',       price: 75,     effect: 0.5, desc: 'まとめて育てられる。効率アップ。' },
  { name: '温室',             price: 500,    effect: 3,   desc: '温度管理で安定した収穫。' },
  { name: '水耕栽培装置',     price: 3000,   effect: 15,  desc: '土なしで大量生産。' },
  { name: 'AI栽培室',         price: 20000,  effect: 80,  desc: 'AIが最適な環境を自動制御。' },
  { name: '宇宙もやし研究所', price: 150000, effect: 500, desc: '重力ゼロで爆速成長。夢の施設。' },
];

const GOAL = 1000000;
const PRICE_MULTIPLIER = 1.15;

// ===== ゲーム状態 =====
let state = {
  moyashi: 0,
  clickPower: 1,
  equipment: EQUIPMENT.map(() => 0),
};

// ===== 計算 =====
function getPerSecond() {
  return state.equipment.reduce((sum, count, i) => sum + count * EQUIPMENT[i].effect, 0);
}

function getPrice(index) {
  return Math.floor(EQUIPMENT[index].price * Math.pow(PRICE_MULTIPLIER, state.equipment[index]));
}

// ===== セーブ・ロード =====
function save() {
  localStorage.setItem('mugen-moyashi', JSON.stringify(state));
}

function load() {
  const data = localStorage.getItem('mugen-moyashi');
  if (!data) return;
  try {
    const parsed = JSON.parse(data);
    state.moyashi = parsed.moyashi ?? 0;
    state.clickPower = parsed.clickPower ?? 1;
    state.equipment = parsed.equipment ?? EQUIPMENT.map(() => 0);
  } catch (e) {
    // 壊れていたら無視
  }
}

function reset() {
  if (!confirm('リセットしますか？')) return;
  localStorage.removeItem('mugen-moyashi');
  state = { moyashi: 0, clickPower: 1, equipment: EQUIPMENT.map(() => 0) };
  document.getElementById('clear-screen').classList.add('hidden');
  render();
}

// ===== 表示 =====
function formatNum(n) {
  if (n >= 1000000) return (n / 1000000).toFixed(2) + '万万';
  if (n >= 10000) return Math.floor(n / 10000) + '万';
  return Math.floor(n).toLocaleString();
}

function render() {
  document.getElementById('moyashi-count').textContent = formatNum(state.moyashi) + ' 本';
  document.getElementById('per-second').textContent = '毎秒: ' + getPerSecond().toFixed(1) + ' 本';
  const remaining = Math.max(0, GOAL - state.moyashi);
  document.getElementById('goal').textContent = '目標まで: ' + formatNum(remaining) + ' 本';

  document.querySelectorAll('.buy-btn').forEach((btn, i) => {
    const price = getPrice(i);
    btn.textContent = formatNum(price) + ' 本';
    btn.disabled = state.moyashi < price;
  });

  document.querySelectorAll('.equipment-count').forEach((el, i) => {
    el.textContent = '所持: ' + state.equipment[i] + ' 個';
  });
}

// ===== ショップ描画 =====
function buildShop() {
  const list = document.getElementById('equipment-list');
  list.innerHTML = '';
  EQUIPMENT.forEach((eq, i) => {
    const item = document.createElement('div');
    item.className = 'equipment-item';
    item.innerHTML = `
      <div class="equipment-info">
        <div class="equipment-name">${eq.name}</div>
        <div class="equipment-desc">${eq.desc}</div>
        <div class="equipment-effect">+${eq.effect}/秒</div>
      </div>
      <div class="equipment-right">
        <div class="equipment-count">所持: 0 個</div>
        <button class="buy-btn" data-index="${i}">-</button>
      </div>
    `;
    list.appendChild(item);
  });

  document.querySelectorAll('.buy-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      const i = parseInt(btn.dataset.index);
      const price = getPrice(i);
      if (state.moyashi < price) return;
      state.moyashi -= price;
      state.equipment[i]++;
      save();
      render();
    });
  });
}

// ===== クリア判定 =====
function checkClear() {
  if (state.moyashi >= GOAL) {
    document.getElementById('clear-screen').classList.remove('hidden');
  }
}

// ===== メインループ =====
function tick() {
  const ps = getPerSecond();
  if (ps > 0) {
    state.moyashi += ps / 20; // 50ms ごとに呼ぶので /20
    checkClear();
    render();
    save();
  }
}

// ===== 初期化 =====
load();
buildShop();
render();
setInterval(tick, 50);

document.getElementById('click-btn').addEventListener('click', () => {
  state.moyashi += state.clickPower;
  checkClear();
  render();
  save();
});

document.getElementById('reset-btn').addEventListener('click', reset);
document.getElementById('play-again-btn').addEventListener('click', reset);
