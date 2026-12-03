/* ==========================================================================
   PATATI PATATÁ — "CONTINUAR OU COMEÇAR UMA NOVA AVENTURA?"
   Arquivo: js/core/resume.js
   Os notebooks são compartilhados: ao abrir o jogo, se houver dados de uma
   aventura anterior, a criança escolhe entre continuar ou começar do zero.
   - Continuar: não mexe em nada.
   - Nova aventura (com confirmação): chama ppProgress.resetAll(), que apaga
     só progresso, erros, pontuações, recordes e conquistas. O personagem
     (pp_avatar) e as preferências de som (pp_muted, pp_volume, pp_music)
     ficam como estão.
   A pergunta aparece uma única vez por sessão (aba aberta): navegar entre os
   jogos ou recarregar a página não pergunta de novo.
   ========================================================================== */

(function () {
  const SESSION_KEY = 'pp_session_ok'; // sessionStorage: a escolha já foi feita nesta sessão

  class PPResume {
    constructor() {
      this.overlay = null;
      this.step = 'ask';
    }

    decided() {
      try {
        return window.sessionStorage.getItem(SESSION_KEY) === '1';
      } catch (e) {
        return false;
      }
    }

    markDecided() {
      try {
        window.sessionStorage.setItem(SESSION_KEY, '1');
      } catch (e) { /* sem sessionStorage: pergunta de novo ao recarregar */ }
    }

    init() {
      const progress = window.ppProgress;
      if (!progress || this.decided()) return;
      // Sem dados anteriores: segue direto e não pergunta nada (nem ao recarregar depois)
      if (!progress.hasData()) {
        this.markDecided();
        return;
      }
      this.build();
      this.show('ask');
    }

    build() {
      const mascot = window.ppAsset ? window.ppAsset('assets/images/personagens/patati_avatar_helper.png') : 'assets/images/personagens/patati_avatar_helper.png';
      const overlay = document.createElement('div');
      overlay.className = 'pp-gate-overlay';
      overlay.id = 'resume-modal';
      overlay.innerHTML = `
        <div class="pp-gate" role="dialog" aria-modal="true" aria-labelledby="resume-title" aria-describedby="resume-text">
          <img class="pp-gate__mascot" src="${mascot}" alt="">
          <h2 class="pp-gate__title" id="resume-title"></h2>
          <p class="pp-gate__text" id="resume-text"></p>
          <p class="pp-gate__summary" id="resume-summary"></p>
          <div class="pp-gate__actions"></div>
        </div>`;
      overlay.addEventListener('keydown', (event) => this.onKey(event));
      document.body.appendChild(overlay);
      document.body.classList.add('pp-gate-open');
      this.overlay = overlay;
    }

    // Etapa "ask": continuar ou começar de novo. Etapa "confirm": tem certeza?
    show(step) {
      this.step = step;
      const q = (sel) => this.overlay.querySelector(sel);
      const actions = q('.pp-gate__actions');
      actions.innerHTML = '';

      if (step === 'ask') {
        const s = window.ppProgress.getSummary();
        q('#resume-title').textContent = 'Encontramos dados de uma aventura anterior neste notebook!';
        q('#resume-text').textContent = 'O que você deseja fazer?';
        q('#resume-summary').textContent = `⭐ ${s.totalStars} de ${s.maxStars} estrelas guardadas`;
        q('#resume-summary').hidden = false;
        actions.append(
          this.button('CONTINUAR DE ONDE PAROU', 'pp-btn pp-btn--green-confirm pp-gate__btn', () => this.keep()),
          this.button('COMEÇAR UMA NOVA AVENTURA', 'pp-btn pp-gate__btn pp-gate__btn--new', () => this.show('confirm'))
        );
        actions.firstElementChild.focus();
      } else {
        q('#resume-title').textContent = 'Tem certeza?';
        q('#resume-text').textContent = 'Todo o progresso, os erros, as pontuações e as conquistas salvos neste notebook serão apagados. Essa ação não poderá ser desfeita.';
        q('#resume-summary').hidden = true;
        // "Cancelar" vem primeiro e recebe o foco: o caminho seguro é o padrão
        actions.append(
          this.button('CANCELAR', 'pp-btn pp-btn--soft pp-gate__btn', () => this.show('ask')),
          this.button('SIM, COMEÇAR NOVAMENTE', 'pp-btn pp-gate__btn pp-gate__btn--danger', () => this.startOver())
        );
        actions.firstElementChild.focus();
      }
    }

    button(label, className, onClick) {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = className;
      btn.textContent = label;
      btn.addEventListener('click', onClick);
      return btn;
    }

    keep() {
      this.finish();
    }

    startOver() {
      window.ppProgress.resetAll();
      this.finish();
    }

    finish() {
      this.markDecided();
      document.body.classList.remove('pp-gate-open');
      this.overlay.classList.add('is-leaving');
      const overlay = this.overlay;
      setTimeout(() => overlay.remove(), 300);
      this.overlay = null;
    }

    // Esc só volta da confirmação; a escolha inicial não pode ser fechada sem decidir
    onKey(event) {
      if (event.key === 'Escape') {
        event.preventDefault();
        event.stopPropagation();
        if (this.step === 'confirm') this.show('ask');
        return;
      }
      if (event.key !== 'Tab') return;
      const items = [...this.overlay.querySelectorAll('button')];
      const first = items[0];
      const last = items[items.length - 1];
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    }
  }

  window.ppResume = new PPResume();
  window.ppResume.init();
})();
