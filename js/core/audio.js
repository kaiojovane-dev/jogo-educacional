/* ==========================================================================
   PATATI PATATÁ — SISTEMA DE ÁUDIO E NARRADOR
   Arquivo: js/core/audio.js
   Áudios locais (.wav), Web Audio API (síntese de reserva) e
   SpeechSynthesis (pt-BR) com volume geral e controle de mudo.
   ========================================================================== */

// Volume da música de fundo em cada tela.
// 'jogo' vale para as telas dos jogos: 0 = sem música, para a criança ouvir bem a voz.
// Se quiser música bem baixinha dentro dos jogos, use um valor pequeno, como 0.03.
const PP_MUSIC_VOLUMES = {
  inicio: 0.12,
  jogos: 0.12,
  conquistas: 0.12,
  sobre: 0.12,
  jogo: 0
};

class PPAudioSystem {
  constructor() {
    this.ctx = null;
    this.master = null;
    this.synth = window.speechSynthesis || null;
    this.ptVoice = null;
    this.muted = false;

    this.volume = 0.8;
    // Voz Yasmin (ElevenLabs) via função da Vercel
    this.useYasmin = true;
    this.voiceEndpoint = '/api/tts'; // ajustar se sua função tiver outro nome
    this.voiceCache = new Map();
    this.voiceAudio = null;
    this.voiceController = null;
    this.voiceToken = 0;
    this.sentenceCache = new Map();

    // Cache de efeitos sonoros locais
    this.audioCache = {
      clique: new Audio('assets/audio/clique.wav'),
      acerto: new Audio('assets/audio/acerto.wav'),
      erro: new Audio('assets/audio/erro.wav'),
      estrela: new Audio('assets/audio/estrela.wav'),
      vitoria: new Audio('assets/audio/vitoria.wav')
    };
    Object.values(this.audioCache).forEach((a) => {
      a.preload = 'auto';
    });

    // Música de fundo (em loop) com entrada e saída suaves
    this.music = new Audio('assets/audio/musica_fundo.mp3');
    this.music.loop = true;
    this.music.preload = 'auto';
    this.music.volume = 0;
    this.musicOn = this.readPref('pp_music') !== 'off';
    this.musicLevel = 0;
    this.musicFade = null;
    this.waitingInteraction = false;
    // Para a música quando a aba fica em segundo plano e volta quando a criança retorna
    document.addEventListener('visibilitychange', () => this.updateMusic());

    // Inicializa voz pt-BR quando disponível
    if (this.synth) {
      this.initVoice();
      if (this.synth.onvoiceschanged !== undefined) {
        this.synth.onvoiceschanged = () => this.initVoice();
      }
    }
  }

  readPref(key) {
    try {
      return localStorage.getItem(key);
    } catch (e) {
      return null;
    }
  }

  writePref(key, value) {
    try {
      localStorage.setItem(key, String(value));
    } catch (e) { /* armazenamento indisponível */ }
  }

  // Contexto Web Audio criado somente após interação (política de autoplay)
  initContext() {
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (AudioCtx) {
        this.ctx = new AudioCtx();
        this.master = this.ctx.createGain();
        this.master.gain.value = this.volume;
        this.master.connect(this.ctx.destination);
      }
    }
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
  }

  // Prioriza vozes naturais em português do Brasil
  initVoice() {
    if (!this.synth) return;
    const voices = this.synth.getVoices();
    const ptBR = voices.filter((v) => /^pt[-_]BR$/i.test(v.lang));
    const preferred = ptBR.find((v) => /natural|online|google|francisca|maria|luciana/i.test(v.name));
    this.ptVoice = preferred || ptBR[0] || voices.find((v) => v.lang.toLowerCase().startsWith('pt')) || null;
  }

  toggleMute() {
    this.setMuted(!this.muted);
    return this.muted;
  }

  setMuted(muted) {
    this.muted = Boolean(muted);
    this.writePref('pp_muted', this.muted);
    if (this.muted) {
      this.stopSpeech();
      Object.values(this.audioCache).forEach((a) => a.pause());
    }
    this.updateMusic();
    window.dispatchEvent(new CustomEvent('pp:audio', { detail: { muted: this.muted, volume: this.volume } }));
  }

  isMuted() {
    return this.muted;
  }

  getVolume() {
    return this.volume;
  }

  setVolume(value) {
    this.volume = Math.min(1, Math.max(0, Number(value) || 0));
    this.writePref('pp_volume', this.volume);
    if (this.master) this.master.gain.value = this.volume;
    Object.values(this.audioCache).forEach((a) => {
      a.volume = this.volume;
    });
    this.updateMusic();
    window.dispatchEvent(new CustomEvent('pp:audio', { detail: { muted: this.muted, volume: this.volume } }));
  }

  canPlay() {
    return !this.muted && this.volume > 0;
  }
  // ----------------
  // Música de fundo
  // ----------------
  
  isMusicOn() {
    return this.musicOn;
  }

  toggleMusic() {
    this.musicOn = !this.musicOn;
    this.writePref('pp_music', this.musicOn ? 'on' : 'off');
    this.updateMusic();
    return this.musicOn;
  }

  // Chamado a cada troca de tela: define o volume da música para aquela tela
  setMusicContext(viewName) {
    const view = String(viewName || '');
    this.musicLevel = view.startsWith('game-') ? PP_MUSIC_VOLUMES.jogo : (PP_MUSIC_VOLUMES[view] || 0);
    this.updateMusic();
  }

  updateMusic() {
    if (!this.music) return;
    const audible = this.musicOn && !this.muted && !document.hidden;
    const target = audible ? this.musicLevel * this.volume : 0;
    if (target > 0) this.startMusic();
    this.fadeMusicTo(target);
  }

  startMusic() {
    if (!this.music.paused) return;
    const playing = this.music.play();
    // Navegadores só liberam áudio depois do primeiro toque/clique da criança
    if (playing && playing.catch) playing.catch(() => this.waitForInteraction());
  }

  waitForInteraction() {
    if (this.waitingInteraction) return;
    this.waitingInteraction = true;
    const retry = () => {
      this.waitingInteraction = false;
      document.removeEventListener('pointerdown', retry);
      document.removeEventListener('keydown', retry);
      this.updateMusic();
    };
    document.addEventListener('pointerdown', retry);
    document.addEventListener('keydown', retry);
  }

  fadeMusicTo(target) {
    clearInterval(this.musicFade);
    this.musicFade = setInterval(() => {
      const diff = target - this.music.volume;
      if (Math.abs(diff) <= 0.01) {
        this.music.volume = Math.min(1, Math.max(0, target));
        clearInterval(this.musicFade);
        if (target === 0) this.music.pause();
        return;
      }
      this.music.volume = Math.min(1, Math.max(0, this.music.volume + Math.sign(diff) * 0.01));
    }, 50);
  }

  // Toca arquivo local com reserva sintetizada pela Web Audio API
  playFileWithFallback(cacheKey, fallbackFn) {
    if (!this.canPlay()) return;
    this.initContext();

    const audio = this.audioCache[cacheKey];
    if (audio) {
      audio.volume = this.volume;
      audio.currentTime = 0;
      const playPromise = audio.play();
      if (playPromise !== undefined) {
        playPromise.catch(() => {
          if (fallbackFn) fallbackFn.call(this);
        });
        return;
      }
    }
    if (fallbackFn) fallbackFn.call(this);
  }

  // Sequência curta de notas usada pelos sons de reserva
  playTones(notes, type = 'sine', peak = 0.22) {
    if (!this.ctx || !this.master) return;
    const start = this.ctx.currentTime;
    notes.forEach(({ f, at, d }) => {
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(f, start + at);
      gain.gain.setValueAtTime(0.0001, start + at);
      gain.gain.linearRampToValueAtTime(peak, start + at + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.001, start + at + d);
      osc.connect(gain);
      gain.connect(this.master);
      osc.start(start + at);
      osc.stop(start + at + d);
    });
  }

  // 1. Som de clique
  playClick() {
    this.playFileWithFallback('clique', () => {
      this.playTones([{ f: 620, at: 0, d: 0.08 }], 'sine', 0.18);
    });
  }

  // 2. Som de resposta correta
  playSuccess() {
    this.playFileWithFallback('acerto', () => {
      this.playTones([
        { f: 523.25, at: 0, d: 0.35 },
        { f: 659.25, at: 0.07, d: 0.35 },
        { f: 783.99, at: 0.14, d: 0.35 },
        { f: 1046.5, at: 0.21, d: 0.35 }
      ], 'triangle', 0.24);
    });
  }

  // 3. Som de resposta incorreta (amigável, não punitivo)
  playTryAgain() {
    this.playFileWithFallback('erro', () => {
      this.playTones([{ f: 320, at: 0, d: 0.12 }, { f: 260, at: 0.1, d: 0.16 }], 'sine', 0.2);
    });
  }

  // 4. Som de estrela conquistada
  playStar() {
    this.playFileWithFallback('estrela', () => {
      this.playTones([
        { f: 783.99, at: 0, d: 0.4 },
        { f: 987.77, at: 0.08, d: 0.4 },
        { f: 1318.5, at: 0.16, d: 0.4 }
      ], 'sine', 0.2);
    });
  }

  // 5. Som de conclusão de jogo
  playVictory() {
    this.playFileWithFallback('vitoria', () => {
      this.playTones([
        { f: 523.25, at: 0, d: 0.15 },
        { f: 523.25, at: 0.2, d: 0.15 },
        { f: 523.25, at: 0.4, d: 0.15 },
        { f: 659.25, at: 0.6, d: 0.35 },
        { f: 783.99, at: 1.0, d: 0.5 }
      ], 'triangle', 0.22);
    });
  }

    // Interrompe qualquer fala em andamento
  stopSpeech() {
    this.voiceToken++;
    if (this.voiceController) {
      this.voiceController.abort();
      this.voiceController = null;
    }
    if (this.voiceAudio) {
      this.voiceAudio.pause();
      this.voiceAudio = null;
    }
    if (this.synth) this.synth.cancel();
  }
  // 6. Narração: tenta a voz Yasmin e, se falhar, usa a voz do navegador
  speak(text, onEnd = null, options = {}) {
    if (!text || !this.canPlay()) {
      if (onEnd) onEnd();
      return;
    }
    if (!this.useYasmin) {
      this.speakBrowser(text, onEnd, options);
      return;
    }
    this.stopSpeech();
    this.speakYasmin(String(text), onEnd, options, this.voiceToken);
  }

  async speakYasmin(text, onEnd, options, token) {
    try {
      let url = this.voiceCache.get(text);
      if (!url) {
        this.voiceController = new AbortController();
        const res = await fetch(this.voiceEndpoint, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ text }),
          signal: this.voiceController.signal
        });
        if (!res.ok) throw new Error('HTTP ' + res.status);
        const blob = await res.blob();
        url = URL.createObjectURL(blob);
        this.voiceCache.set(text, url);
      }
      if (token !== this.voiceToken) return; // outra fala começou nesse meio tempo

      const audio = new Audio(url);
      audio.volume = this.volume;
      this.voiceAudio = audio;
      audio.onended = () => {
        if (token !== this.voiceToken) return;
        this.voiceAudio = null;
        if (onEnd) onEnd();
      };
      await audio.play();
    } catch (e) {
      if (e.name === 'AbortError' || token !== this.voiceToken) return;
      console.warn('Yasmin falhou:', e);
      this.speakBrowser(text, onEnd, options);
    }
  }

  // 6. Narração em português brasileiro (cancela a fala anterior)
  speakBrowser(text, onEnd = null, options = {}) {
    if (!text || !this.canPlay() || !this.synth) {
      if (onEnd) onEnd();
      return;
    }

    try {
      this.synth.cancel();
      const utterance = new SpeechSynthesisUtterance(text);
      if (this.ptVoice) utterance.voice = this.ptVoice;
      utterance.lang = 'pt-BR';
      utterance.pitch = options.pitch || 1.15;
      utterance.rate = options.rate || 0.92;
      utterance.volume = this.volume;

      if (onEnd) {
        utterance.onend = () => onEnd();
        // Fala interrompida por outra pronúncia não deve disparar a continuação
        utterance.onerror = (e) => {
          if (e.error !== 'interrupted' && e.error !== 'canceled') onEnd();
        };
      }
      this.synth.speak(utterance);
    } catch (e) {
      if (onEnd) onEnd();
    }
  }
    // Tempo de início e fim de cada palavra, a partir do alinhamento da ElevenLabs
  wordTimes(al) {
    const out = [];
    let cur = null;
    al.characters.forEach((ch, i) => {
      if (/\s/.test(ch)) {
        if (cur) { out.push(cur); cur = null; }
        return;
      }
      if (!cur) cur = { start: al.character_start_times_seconds[i], end: al.character_end_times_seconds[i] };
      else cur.end = al.character_end_times_seconds[i];
    });
    if (cur) out.push(cur);
    return out;
  }

  // Toca só uma palavra recortada de dentro da frase completa (pronúncia com contexto)
  async playWordInSentence(sentence, index, onFail) {
    if (!this.canPlay()) return;
    this.stopSpeech();
    const token = this.voiceToken;
    try {
      let info = this.sentenceCache.get(sentence);
      if (!info) {
        const res = await fetch(this.voiceEndpoint, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ text: sentence, timestamps: true })
        });
        if (!res.ok) throw new Error('HTTP ' + res.status);
        const data = await res.json();
        const bin = atob(data.audio_base64);
        const bytes = new Uint8Array(bin.length);
        for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
        const url = URL.createObjectURL(new Blob([bytes], { type: 'audio/mpeg' }));
        info = { url, words: this.wordTimes(data.alignment) };
        this.sentenceCache.set(sentence, info);
      }
      if (token !== this.voiceToken) return;

      const w = info.words[index];
      if (!w) throw new Error('palavra não encontrada');

      const audio = new Audio(info.url);
      audio.volume = this.volume;
      audio.playbackRate = 0.9;
      this.voiceAudio = audio;
      await new Promise((resolve, reject) => {
        audio.addEventListener('loadedmetadata', resolve, { once: true });
        audio.addEventListener('error', reject, { once: true });
      });
      if (token !== this.voiceToken) return;

      audio.currentTime = Math.max(0, w.start - 0.05);
      await audio.play();
      const stopAt = w.end + 0.12;
      const timer = setInterval(() => {
        if (token !== this.voiceToken || audio.paused || audio.currentTime >= stopAt) {
          clearInterval(timer);
          audio.pause();
        }
      }, 20);
    } catch (e) {
      if (token !== this.voiceToken) return;
      if (onFail) onFail();
    }
  }

  // Instruções das atividades
  speakInstruction(text, onEnd = null) {
    this.speak(text, onEnd, { rate: 0.95 });
  }

  // Pronúncia de palavra isolada, um pouco mais pausada
  speakWord(word, onEnd = null) {
    this.speak(String(word).toLowerCase(), onEnd, { rate: 0.8 });
  }

  // Pronúncia de frase completa em ritmo claro
  speakSentence(sentence, onEnd = null) {
    this.speak(sentence, onEnd, { rate: 0.85 });
  }
}

// Instância global reutilizada por toda a plataforma
window.ppAudio = new PPAudioSystem();
