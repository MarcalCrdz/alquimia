import { toggleAudio, updateDrone, playSocketChime } from './audio.js';
import { createSigilo } from './components/sigilo.js';
import { createAlambique, STONE_NAMES } from './components/alambique.js';
import { createGrimorio } from './components/grimorio.js';

async function init() {
  const res = await fetch('alquimia.wasm');
  const { instance } = await WebAssembly.instantiate(await res.arrayBuffer());
  const wasm = instance.exports;
  if (wasm.__wasm_call_ctors) wasm.__wasm_call_ctors();

  let mask = 0;
  let lastCode = 0;
  let selectedStone = 0;
  const inventory = [];

  const modal = document.getElementById('grimoire-modal');
  const btnAudio = document.getElementById('btn-audio');

  const sigilo = createSigilo(document.getElementById('slot-sigilo'));
  const grimorio = createGrimorio(document.getElementById('slot-grimorio'), {
    onClose: () => modal.classList.add('hidden'),
  });

  document.getElementById('btn-open-grimoire').addEventListener('click', () => {
    modal.classList.remove('hidden');
  });

  modal.addEventListener('click', (e) => {
    if (e.target === modal) modal.classList.add('hidden');
  });

  btnAudio.addEventListener('click', () => {
    const on = toggleAudio();
    btnAudio.textContent = on ? '[ SOM: ON ]' : '[ SOM: OFF ]';
    btnAudio.classList.toggle('active', on);
    if (on) updateDrone(sigilo.getFormula());
  });

  const alambique = createAlambique(document.getElementById('slot-alambique'), {
    onDistill(a, b, t) {
      const stoneId = wasm.destilar(a, b, t) >>> 0;
      if (stoneId === 0) {
        alambique.setLog('Nada condensou.');
        return;
      }
      if (!inventory.includes(stoneId)) inventory.push(stoneId);
      alambique.setLog(`Destilado: ${STONE_NAMES[stoneId]}`);
      alambique.renderStones(inventory, selectedStone);
    },
    onSelectStone(stoneId) {
      selectedStone = stoneId;
      playSocketChime();
      alambique.renderStones(inventory, selectedStone);
      render();
    },
  });

  function render() {
    const f = sigilo.getFormula();
    lastCode = wasm.analisar_obra(f.enxofre, f.mercurio, f.sal, f.temp, mask, selectedStone) >>> 0;
    const pureza = wasm.calcular_pureza(f.enxofre, f.mercurio, f.sal) >>> 0;
    const simetria = wasm.calcular_simetria(f.enxofre, f.sal) >>> 0;

    sigilo.render({ code: lastCode, pureza, simetria, ...f, pedra: selectedStone });
    grimorio.update(mask);
    updateDrone(f);
  }

  sigilo.bind({
    onInput: render,
    onSeal() {
      const nextMask = wasm.novo_mask(mask, lastCode) >>> 0;
      if (nextMask !== mask) {
        mask = nextMask;
        sigilo.setLog(`Selado: ${sigilo.getMeta(lastCode).name}`);
        render();
      } else {
        sigilo.setLog(sigilo.getMeta(lastCode).desc);
      }
    },
  });

  alambique.renderStones(inventory, selectedStone);
  render();
}

init().catch(err => {
  document.getElementById('slot-sigilo').textContent = 'Erro ao carregar alquimia.wasm: ' + err.message;
});