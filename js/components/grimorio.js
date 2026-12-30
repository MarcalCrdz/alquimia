export function createGrimorio(el, { onClose }) {
  let page = 0;
  let currentMask = 0;

  function renderPage() {
    el.classList.toggle('is-cover', page === 0);

    if (page === 0) {
      el.innerHTML = `
        <div class="modal-header">
          <div class="panel-title" style="border:none; padding:0;">// Grimório</div>
          <button id="btn-close-grimoire">[ FECHAR ]</button>
        </div>
        <div class="cover-title">Magnum Opus</div>
        <img src="assets/gravura_dither_ambar.png" class="cover-img" alt="Capa" />
        <div class="book-nav" style="justify-content:center;">
          <button id="btn-next-page">[ ABRIR TOMO → ]</button>
        </div>
      `;
    } else if (page === 1) {
      el.innerHTML = `
        <div class="modal-header">
          <div class="panel-title" style="border:none; padding:0;">// Tomo · Obras Menores</div>
          <button id="btn-close-grimoire">[ FECHAR ]</button>
        </div>
        <div class="page-body">
          <div class="grimoire-item ${(currentMask & 1) ? 'sealed' : ''}">
            <div class="grimoire-head"><span>Nigredo</span><span class="badge">${(currentMask & 1) ? 'Selado' : 'Oculto'}</span></div>
            <div><em>"O que nasce em cinza exige fogo baixo e sal abundante."</em></div>
            <div class="lore-hint">Alambique: Sal Bruto + Cinza de Osso (≤320°C) → <strong>Sal Calcinado</strong>.<br/>Sigilo: Sal ≥ 50, Enxofre ≤ 25, ≤320°C.</div>
          </div>
          <div class="grimoire-item ${(currentMask & 2) ? 'sealed' : ''}">
            <div class="grimoire-head"><span>Albedo</span><span class="badge">${(currentMask & 2) ? 'Selado' : 'Oculto'}</span></div>
            <div><em>"Lava-se a matéria com mercúrio em calor médio até clarear."</em></div>
            <div class="lore-hint">Alambique: Mercúrio Cru + Sal Bruto (350–600°C) → <strong>Mercúrio Fixo</strong>.<br/>Sigilo: Mercúrio ≥ 35, Sal ≥ 35, Enxofre ≤ 30, 350–600°C.</div>
          </div>
        </div>
        <div class="book-nav">
          <button id="btn-prev-page">[ ← CAPA ]</button>
          <span>PÁG. 1 / 2</span>
          <button id="btn-next-page">[ PRÓXIMA → ]</button>
        </div>
      `;
    } else {
      el.innerHTML = `
        <div class="modal-header">
          <div class="panel-title" style="border:none; padding:0;">// Tomo · Obras Maiores</div>
          <button id="btn-close-grimoire">[ FECHAR ]</button>
        </div>
        <div class="page-body">
          <div class="grimoire-item ${(currentMask & 4) ? 'sealed' : ''}">
            <div class="grimoire-head"><span>Citrinitas</span><span class="badge">${(currentMask & 4) ? 'Selado' : 'Oculto'}</span></div>
            <div><em>"O enxofre desperta sob a chama solar e a cinza."</em></div>
            <div class="lore-hint">Alambique: Enxofre Cru + Cinza de Osso (650–900°C) → <strong>Enxofre Solar</strong>.<br/>Sigilo: Enxofre ≥ 50, 650–900°C.</div>
          </div>
          <div class="grimoire-item rubedo ${(currentMask & 8) ? 'sealed' : ''}">
            <div class="grimoire-head"><span>Rubedo</span><span class="badge">${(currentMask & 8) ? 'Selado' : 'Trancado'}</span></div>
            <div><em>"Unem-se os três em equilíbrio sob o número da chama."</em></div>
            <div class="lore-hint">Exige as três obras seladas, <strong>Enxofre Solar</strong> no olho e a trindade 33/33/34 sob 777°C.</div>
          </div>
        </div>
        <div class="book-nav">
          <button id="btn-prev-page">[ ← ANTERIOR ]</button>
          <span>PÁG. 2 / 2</span>
          <button id="btn-cover">[ FECHAR LIVRO ]</button>
        </div>
      `;
    }

    el.querySelector('#btn-close-grimoire').addEventListener('click', () => {
      page = 0;
      renderPage();
      onClose();
    });
    const next = el.querySelector('#btn-next-page');
    if (next) next.addEventListener('click', () => { page++; renderPage(); });
    const prev = el.querySelector('#btn-prev-page');
    if (prev) prev.addEventListener('click', () => { page--; renderPage(); });
    const cover = el.querySelector('#btn-cover');
    if (cover) cover.addEventListener('click', () => { page = 0; renderPage(); });
  }

  renderPage();

  return {
    update(mask) {
      currentMask = mask;
      renderPage();
    },
  };
}