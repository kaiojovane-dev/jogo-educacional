/* ==========================================================================
   PATATI PATATÁ — PERSONAGEM (AVATAR) DO ALUNO
   Arquivo: js/core/avatar.js
   Guarda o personagem escolhido no localStorage e o aplica em todas as
   imagens marcadas com data-pp-avatar (cabeçalho, Conquistas, etc.).
   Para o avatar aparecer em um lugar novo, basta usar
   <img data-pp-avatar> — não precisa mexer neste arquivo.
   ========================================================================== */

(function () {
  const STORAGE_KEY = 'pp_avatar';
  const DEFAULT_ID = 'patiti';

  // Lista de personagens. O primeiro é o padrão (o avatar que já existia no site).
  const CHARACTERS = [
    { id: 'patati', name: 'Patatí', src: 'assets/images/avatar/avatar_patati.jpg' },
    { id: 'patata', name: 'Patatá', src: 'assets/images/avatar/avatar_patata.jpg' },
    { id: 'floffy', name: 'Floffy', src: 'assets/images/avatar/avatar_floffy.jpg' },
    { id: 'quasi', name: 'Quasi', src: 'assets/images/avatar/avatar_quasi.jpg' },
    { id: 'nutricia', name: 'Nutrícia', src: 'assets/images/avatar/avatar_nutricia.jpg' },
    { id: 'alegra', name: 'Alegra', src: 'assets/images/avatar/avatar_alegra.jpg' },
    { id: 'amargo-agruras', name: 'Amargo Agruras', src: 'assets/images/avatar/avatar_amargo.jpg' },
    { id: 'gato-tom', name: 'Gato Tom', src: 'assets/images/avatar/avatar_gato_tom.svg' }
  ];
  
  const find = (id) => CHARACTERS.find((c) => c.id === id);

  class PPAvatar {
    constructor() {
      this.id = this.load();
      this.pending = this.id; // escolha ainda não salva dentro da janela
      this.modal = null;
      this.opener = null;
    }

    // ------------------------------------------------------------------
    // Escolha salva
    // ------------------------------------------------------------------
    load() {
      try {
        const saved = window.localStorage.getItem(STORAGE_KEY);
        return find(saved) ? saved : DEFAULT_ID;
      } catch (e) {
        return DEFAULT_ID;
      }
    }

    persist(id) {
      try {
        window.localStorage.setItem(STORAGE_KEY, id);
      } catch (e) {
        /* sem localStorage: a escolha vale só até recarregar a página */
      }
    }

    current() {
      return find(this.id) || CHARACTERS[0];
    }

    // Troca a imagem em todos os lugares do site que mostram o avatar
    apply() {
      const c = this.current();
      document.querySelectorAll('img[data-pp-avatar]').forEach((img) => {
        img.src = window.ppAsset ? window.ppAsset(c.src) : c.src;
        img.alt = `Meu personagem: ${c.name}`;
      });
    }

    // ------------------------------------------------------------------
    // Janela "Escolha seu personagem!"
    // ------------------------------------------------------------------
    build() {
      const overlay = document.createElement('div');
      overlay.className = 'pp-avatar-overlay';
      overlay.id = 'avatar-modal';
      overlay.innerHTML = `
        <div class="pp-avatar-modal" role="dialog" aria-modal="true" aria-labelledby="avatar-modal-title">
          <button class="pp-avatar-modal__close" type="button" aria-label="Fechar">✕</button>
          <h2 class="pp-avatar-modal__title" id="avatar-modal-title">Escolha seu personagem!</h2>
          <p class="pp-avatar-modal__subtitle">Escolha o amiguinho que vai acompanhar você nas aventuras!</p>
          <div class="pp-avatar-grid" role="radiogroup" aria-labelledby="avatar-modal-title"></div>
          <button class="pp-btn pp-btn--green-confirm pp-avatar-modal__save" type="button">SALVAR PERSONAGEM</button>
        </div>`;

      const grid = overlay.querySelector('.pp-avatar-grid');
      CHARACTERS.forEach((c) => {
        const option = document.createElement('button');
        option.type = 'button';
        option.className = 'pp-avatar-option';
        option.dataset.id = c.id;
        option.setAttribute('role', 'radio');
        option.innerHTML = `
          <span class="pp-avatar-option__pic"><img src="${window.ppAsset ? window.ppAsset(c.src) : c.src}" alt="" loading="lazy"></span>
          <span class="pp-avatar-option__check" aria-hidden="true">✓</span>`;
        option.addEventListener('click', () => this.select(c.id));
        grid.appendChild(option);
      });

      overlay.querySelector('.pp-avatar-modal__close').addEventListener('click', () => this.close());
      overlay.querySelector('.pp-avatar-modal__save').addEventListener('click', () => this.save());
      // Clicar fora da janela fecha sem salvar
      overlay.addEventListener('click', (event) => {
        if (event.target === overlay) this.close();
      });
      overlay.addEventListener('keydown', (event) => this.onKey(event));

      document.body.appendChild(overlay);
      this.modal = overlay;
    }

    open(opener) {
      if (!this.modal) this.build();
      this.opener = opener || document.activeElement;
      this.pending = this.id;
      this.markSelected();
      this.modal.classList.add('active');
      document.body.classList.add('pp-avatar-open');
      const selected = this.modal.querySelector('.pp-avatar-option.is-selected');
      if (selected) selected.focus();
    }

    close() {
      if (!this.modal) return;
      this.modal.classList.remove('active');
      document.body.classList.remove('pp-avatar-open');
      this.pending = this.id; // fechou sem salvar: mantém o personagem anterior
      if (this.opener && this.opener.focus) this.opener.focus();
    }

    // Só destaca a opção; o avatar do site só muda quando clicar em Salvar
    select(id) {
      this.pending = id;
      this.markSelected();
    }

    markSelected() {
      this.modal.querySelectorAll('.pp-avatar-option').forEach((option) => {
        const on = option.dataset.id === this.pending;
        option.classList.toggle('is-selected', on);
        option.setAttribute('aria-checked', String(on));
      });
    }

    save() {
      this.id = this.pending;
      this.persist(this.id);
      this.apply();
      window.dispatchEvent(new CustomEvent('pp:avatar', { detail: { id: this.id } }));
      if (window.ppAudio && window.ppAudio.playStar) window.ppAudio.playStar();
      this.close();
    }

    // Esc fecha; Tab fica dentro da janela
    onKey(event) {
      if (event.key === 'Escape') {
        event.stopPropagation();
        this.close();
        return;
      }
      if (event.key !== 'Tab') return;
      const items = [...this.modal.querySelectorAll('button')];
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

    init() {
      this.apply();
      document.getElementById('btn-avatar-edit')?.addEventListener('click', (event) => this.open(event.currentTarget));
      // Baixa as imagens em segundo plano para a janela abrir já pronta
      const warm = () => CHARACTERS.forEach((c) => { new Image().src = window.ppAsset ? window.ppAsset(c.src) : c.src; });
      if (window.requestIdleCallback) window.requestIdleCallback(warm);
      else setTimeout(warm, 1500);
    }
  }

  window.ppAvatar = new PPAvatar();
  window.ppAvatar.init();
})();