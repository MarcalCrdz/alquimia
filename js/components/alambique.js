export const STONE_NAMES = {
  0: 'Vazio',
  1: 'Sal Calcinado',
  2: 'Mercúrio Fixo',
  3: 'Enxofre Solar',
  4: 'Caput Mortuum',
};

const REAG_COLORS = {
  1: '#dfd2b5', // Sal Bruto (osso)
  2: '#7a6b52', // Cinza de Osso (sépia)
  3: '#6e8249', // Mercúrio Cru (musgo)
  4: '#c29b4a', // Enxofre Cru (âmbar)
};

export function createAlambique(el, { onDistill, onSelectStone }) {
  el.innerHTML = `
    <div class="panel-title">// Alambique</div>
    <canvas class="pixel-wide" id="alamb-canvas" width="260" height="120"></canvas>
    <div class="row-2">
      <select id="reag-a">
        <option value="1">Sal Bruto</option>
        <option value="2">Cinza de Osso</option>
        <option value="3">Mercúrio Cru</option>
        <option value="4">Enxofre Cru</option>
      </select>
      <select id="reag-b">
        <option value="2">Cinza de Osso</option>
        <option value="1">Sal Bruto</option>
        <option value="3">Mercúrio Cru</option>
        <option value="4">Enxofre Cru</option>
      </select>
    </div>
    <div class="control">
      <div class="label-row"><span>Fogo</span><span id="val-alamb-temp">220°C</span></div>
      <input id="alamb-temp" type="range" min="20" max="1200" value="220" />
    </div>
    <div class="actions">
      <button class="blue-btn" id="btn-distill">[ DESTILAR ]</button>
    </div>
    <div class="log" id="alamb-log">Selecione dois reagentes e ajuste o fogo.</div>
    <div class="panel-title" style="margin-top:4px;">// Pedras</div>
    <div class="stone-list" id="stone-list"></div>
  `;

  const canvas = el.querySelector('#alamb-canvas');
  const ctx = canvas.getContext('2d');
  const tempInput = el.querySelector('#alamb-temp');
  const tempVal = el.querySelector('#val-alamb-temp');
  const logEl = el.querySelector('#alamb-log');
  const stoneList = el.querySelector('#stone-list');

  let tick = 0;

  function drawAlembic() {
    tick++;
    const temp = Number(tempInput.value);
    const a = Number(el.querySelector('#reag-a').value);
    const b = Number(el.querySelector('#reag-b').value);
    const liqColor = tick % 4 < 2 ? REAG_COLORS[a] : REAG_COLORS[b];
    const flameH = Math.max(5, Math.floor((temp / 1200) * 22));

    ctx.clearRect(0, 0, 260, 120);

    // Chão / bancada de pedra
    ctx.fillStyle = '#3d3428';
    ctx.fillRect(24, 102, 212, 2);
    for (let x = 28; x < 232; x += 6) {
      if ((x + 2) % 12 === 0) ctx.fillRect(x, 106, 2, 1);
    }

    // Tripé de ferro sob o balão
    ctx.fillStyle = '#7a6b52';
    ctx.fillRect(52, 82, 2, 20);
    ctx.fillRect(106, 82, 2, 20);
    ctx.fillRect(48, 82, 64, 2);

    // Balão arredondado (pixel art)
    ctx.fillStyle = '#dfd2b5';
    ctx.fillRect(62, 78, 36, 2);
    ctx.fillRect(56, 74, 48, 4);
    ctx.fillRect(54, 52, 2, 22);
    ctx.fillRect(104, 52, 2, 22);
    ctx.fillRect(56, 48, 48, 4);
    ctx.fillRect(64, 44, 32, 4);
    // Gargalo
    ctx.fillRect(72, 28, 2, 16);
    ctx.fillRect(86, 28, 2, 16);
    ctx.fillRect(70, 24, 20, 4);

    // Reflexo sutil no vidro
    ctx.fillStyle = '#3d3428';
    ctx.fillRect(58, 54, 2, 12);

    // Pescoço de cisne curvado até o frasco coletor
    ctx.fillStyle = '#dfd2b5';
    ctx.fillRect(90, 24, 30, 2);
    ctx.fillRect(120, 26, 24, 2);
    ctx.fillRect(144, 28, 22, 2);
    ctx.fillRect(166, 30, 16, 2);
    ctx.fillRect(182, 32, 2, 34);

    // Suporte e frasco coletor arredondado
    ctx.fillStyle = '#7a6b52';
    ctx.fillRect(168, 100, 32, 2);
    ctx.fillStyle = '#dfd2b5';
    ctx.fillRect(172, 72, 2, 24);
    ctx.fillRect(194, 72, 2, 24);
    ctx.fillRect(174, 96, 20, 2);
    ctx.fillRect(176, 66, 2, 6);
    ctx.fillRect(190, 66, 2, 6);

    // Líquido colorido (alterna entre Reagente A e B com dithering)
    const bob = tick % 2 === 0 ? 1 : 0;
    ctx.fillStyle = liqColor;
    for (let y = 62; y < 78; y += 2) {
      for (let x = 58; x < 102; x += 2) {
        if ((x + y + tick) % 4 === 0) ctx.fillRect(x, y + bob, 1, 1);
      }
    }

    // Poça condensando no frasco coletor
    ctx.fillStyle = temp > 980 ? '#b82920' : '#c29b4a';
    for (let y = 88; y < 96; y += 2) {
      for (let x = 174; x < 194; x += 2) {
        if ((x + y) % 4 === 0) ctx.fillRect(x, y, 1, 1);
      }
    }

    // Vapor subindo quando aquece
    if (temp > 250) {
      ctx.fillStyle = '#7a6b52';
      for (let i = 0; i < 4; i++) {
        const vy = 42 - ((tick * 2 + i * 7) % 16);
        const vx = 76 + ((tick + i * 3) % 8);
        ctx.fillRect(vx, vy, 1, 1);
      }
    }

    // Chama dupla sob o balão (sangue seco + âmbar)
    for (let i = 0; i < 11; i++) {
      const fx = 60 + i * 4;
      const h = flameH - ((i + tick) % 6);
      if (h > 0) {
        ctx.fillStyle = '#b82920';
        ctx.fillRect(fx, 102 - h, 2, h);
        if (h > 6) {
          ctx.fillStyle = '#c29b4a';
          ctx.fillRect(fx, 102 - Math.floor(h * 0.45), 2, Math.floor(h * 0.45));
        }
      }
    }

    // Gota caindo no frasco coletor
    ctx.fillStyle = temp > 980 ? '#b82920' : '#c29b4a';
    const dropY = 36 + ((tick * 4) % 48);
    ctx.fillRect(183, dropY, 2, 3);
  }

  setInterval(drawAlembic, 160);
  drawAlembic();

  tempInput.addEventListener('input', () => {
    tempVal.textContent = `${tempInput.value}°C`;
  });

  el.querySelector('#btn-distill').addEventListener('click', () => {
    onDistill(
      Number(el.querySelector('#reag-a').value),
      Number(el.querySelector('#reag-b').value),
      Number(tempInput.value)
    );
  });

  return {
    setLog(msg) { logEl.textContent = msg; },
    renderStones(inventory, selectedStone) {
      stoneList.innerHTML = '';
      if (!inventory.length) {
        stoneList.innerHTML = '<span class="log">Nenhuma pedra destilada.</span>';
        return;
      }
      inventory.forEach(id => {
        const btn = document.createElement('button');
        btn.className = 'stone-chip' + (id === selectedStone ? ' selected' : '');
        btn.textContent = STONE_NAMES[id];
        btn.addEventListener('click', () => onSelectStone(id === selectedStone ? 0 : id));
        stoneList.appendChild(btn);
      });
    },
  };
}