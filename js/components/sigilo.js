import { STONE_NAMES } from './alambique.js';

const META = {
  0: { name: 'Matéria Inerte', desc: 'Crisol vazio.' },
  1: { name: 'Instabilidade', desc: 'Risco de ruptura do Athanor.' },
  2: { name: 'Nigredo', desc: 'Putrefação primordial.' },
  3: { name: 'Albedo', desc: 'Purificação e clareza.' },
  4: { name: 'Citrinitas', desc: 'Despertar solar.' },
  5: { name: 'Rubedo', desc: 'A Pedra Filosofal.' },
  6: { name: 'Amálgama', desc: 'Mistura mundana.' },
  7: { name: 'Rubedo (Trancada)', desc: 'Falta obra ou pedra.' },
  8: { name: 'Olho Incompatível', desc: 'Pedra errada no centro.' },
};

function drawPixelCircle(ctx, cx, cy, r, color) {
  let x = r, y = 0, err = 1 - x;
  ctx.fillStyle = color;
  while (x >= y) {
    ctx.fillRect(cx + x, cy + y, 1, 1);
    ctx.fillRect(cx + y, cy + x, 1, 1);
    ctx.fillRect(cx - y, cy + x, 1, 1);
    ctx.fillRect(cx - x, cy + y, 1, 1);
    ctx.fillRect(cx - x, cy - y, 1, 1);
    ctx.fillRect(cx - y, cy - x, 1, 1);
    ctx.fillRect(cx + y, cy - x, 1, 1);
    ctx.fillRect(cx + x, cy - y, 1, 1);
    y++;
    if (err < 0) err += 2 * y + 1;
    else { x--; err += 2 * (y - x + 1); }
  }
}

function drawPixelLine(ctx, x0, y0, x1, y1, color) {
  x0 = Math.round(x0); y0 = Math.round(y0);
  x1 = Math.round(x1); y1 = Math.round(y1);
  const dx = Math.abs(x1 - x0), dy = Math.abs(y1 - y0);
  const sx = x0 < x1 ? 1 : -1, sy = y0 < y1 ? 1 : -1;
  let err = dx - dy;
  ctx.fillStyle = color;
  while (true) {
    ctx.fillRect(x0, y0, 1, 1);
    if (x0 === x1 && y0 === y1) break;
    const e2 = 2 * err;
    if (e2 > -dy) { err -= dy; x0 += sx; }
    if (e2 < dx) { err += dx; y0 += sy; }
  }
}

function drawPolygon(ctx, cx, cy, sides, r, rot, color) {
  const pts = [];
  for (let i = 0; i < sides; i++) {
    const a = rot + (i * 2 * Math.PI) / sides;
    pts.push([cx + Math.cos(a) * r, cy + Math.sin(a) * r]);
  }
  for (let i = 0; i < sides; i++) {
    const [x0, y0] = pts[i];
    const [x1, y1] = pts[(i + 1) % sides];
    drawPixelLine(ctx, x0, y0, x1, y1, color);
  }
}

export function createSigilo(el) {
  el.innerHTML = `
    <div class="panel-title">// Sigilo</div>
    <canvas class="pixel" id="sigil-canvas" width="220" height="220"></canvas>
    <div class="control">
      <div class="label-row"><span>Enxofre</span><span id="val-enxofre">15</span></div>
      <input id="enxofre" type="range" min="0" max="100" value="15" />
    </div>
    <div class="control">
      <div class="label-row"><span>Mercúrio</span><span id="val-mercurio">20</span></div>
      <input id="mercurio" type="range" min="0" max="100" value="20" />
    </div>
    <div class="control">
      <div class="label-row"><span>Sal</span><span id="val-sal">55</span></div>
      <input id="sal" type="range" min="0" max="100" value="55" />
    </div>
    <div class="control">
      <div class="label-row"><span>Athanor</span><span id="val-temp">220°C</span></div>
      <input id="temp" type="range" min="20" max="1200" value="220" />
    </div>
    <div class="actions">
      <button id="btn-transmute">[ SELAR NO GRIMÓRIO ]</button>
    </div>
    <div class="readout" id="status">...</div>
    <div class="log" id="synth-log"></div>
  `;

  const canvas = el.querySelector('#sigil-canvas');
  const ctx = canvas.getContext('2d');
  const statusEl = el.querySelector('#status');
  const synthLog = el.querySelector('#synth-log');

  return {
    getMeta(code) { return META[code] || META[6]; },
    getFormula() {
      return {
        enxofre: Number(el.querySelector('#enxofre').value),
        mercurio: Number(el.querySelector('#mercurio').value),
        sal: Number(el.querySelector('#sal').value),
        temp: Number(el.querySelector('#temp').value),
      };
    },
    setLog(msg) { synthLog.textContent = msg; },
    bind({ onInput, onSeal }) {
      ['enxofre', 'mercurio', 'sal', 'temp'].forEach(id => {
        el.querySelector(`#${id}`).addEventListener('input', () => {
          const val = el.querySelector(`#${id}`).value;
          el.querySelector(`#val-${id}`).textContent = id === 'temp' ? `${val}°C` : val;
          onInput();
        });
      });
      el.querySelector('#btn-transmute').addEventListener('click', onSeal);
    },
    render({ code, pureza, simetria, mercurio, pedra, temp }) {
      const meta = META[code] || META[6];
      const cx = 110, cy = 110;
      const rot = (mercurio / 100) * Math.PI * 2;
      const jitter = (code === 1 && temp > 900) ? (Math.random() > 0.5 ? 2 : -2) : 0;

      ctx.clearRect(0, 0, 220, 220);
      
      // Eixos e arcos de fundo em verde-musgo e sépia escuro
      drawPixelLine(ctx, cx, 0, cx, 220, '#3d3428');
      drawPixelLine(ctx, 0, cy + jitter, 220, cy + jitter, '#3d3428');
      drawPixelCircle(ctx, cx, cy, 98, '#6e8249');
      drawPixelCircle(ctx, cx, cy - 30, 62, '#3d3428');
      drawPixelCircle(ctx, cx, cy - 16, 36, '#6e8249');

      // Geometria principal em osso / âmbar / sangue seco
      const mainColor = (code === 5 || code === 1) ? '#b82920' : (code === 4 ? '#c29b4a' : '#dfd2b5');
      drawPolygon(ctx, cx + jitter, cy, simetria, 78, -Math.PI / 2 + rot, mainColor);
      drawPolygon(ctx, cx, cy + jitter, simetria, 52, Math.PI / 2 - rot * 0.7, '#7a6b52');

      // Olho / núcleo com dithering quando há pedra encaixada
      drawPixelCircle(ctx, cx, cy, 20, '#b82920');
      if (pedra > 0) {
        ctx.fillStyle = pedra === 4 ? '#6e8249' : (pedra === 3 ? '#c29b4a' : '#b82920');
        for (let y = -16; y <= 16; y += 2) {
          for (let x = -16; x <= 16; x += 2) {
            if (x * x + y * y <= 256 && ((x + y) % 4 === 0 || pedra === 3)) {
              ctx.fillRect(cx + x, cy + y, 1, 1);
            }
          }
        }
      }

      statusEl.innerHTML = `
        <strong>${meta.name.toUpperCase()}</strong> · <span class="blue">${STONE_NAMES[pedra]}</span><br/>
        ${meta.desc} | Pureza: ${pureza}%
      `;
    },
  };
}