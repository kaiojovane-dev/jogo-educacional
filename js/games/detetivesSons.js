/* ==========================================================================
   PATATI PATATÁ — JOGO: DETETIVES DOS SONS
   Arquivo: js/games/detetivesSons.js
   Aventura de Investigação Infantil (10 Atividades Reais e Sem Ambiguidade)
   ========================================================================== */

class DetetivesDosSonsGame {
  constructor() {
    // 10 Atividades Pedagógicas Sem Nenhuma Ambiguidade Linguística
    this.rounds = [
      {
        id: 1,
        phoneme: 'SS',
        word: 'Vassoura',
        question: 'Qual palavra está escrita corretamente?',
        subtitle: 'Observe a figura e use a lupa para encontrar a escrita certa!',
        options: ['Vassora', 'Vaxoura', 'Vassouxa', 'Vassoura'],
        correct: 'Vassoura',
        image: 'assets/images/detetives/vassoura.png'
      },
      {
        id: 2,
        phoneme: 'B',
        word: 'Borboleta',
        question: 'Qual palavra está escrita corretamente?',
        subtitle: 'Ouça o som!',
        options: ['Porpoleta', 'Porboleta', 'Bolboleta', 'Borboleta'],
        correct: 'Borboleta',
        image: 'assets/images/detetives/borboleta.jpg'
      },
      {
        id: 3,
        phoneme: 'T',
        word: 'Tesoura',
        question: 'Qual palavra está escrita corretamente?',
        subtitle: 'Atenção ao som da palavra!',
        options: ['Desoura', 'Tezoura', 'Teçoura', 'Tesoura'],
        correct: 'Tesoura',
        image: 'assets/images/detetives/tesoura.jpg'
      },
      {
        id: 4,
        phoneme: 'G',
        word: 'Girafa',
        question: 'Qual palavra está escrita corretamente?',
        subtitle: 'Se escreve com G ou com J? Descubra a palavra!',
        options: ['Jirafa', 'Giraba', 'Girapa', 'Girafa'],
        correct: 'Girafa',
        image: 'assets/images/detetives/girafa.jpg'
      },
      {
        id: 5,
        phoneme: 'CH',
        word: 'Chave',
        question: 'Qual palavra está escrita corretamente?',
        subtitle: 'Ouça o som e encontre a correta!',
        options: ['Xave', 'Chafe', 'Xafe', 'Chave'],
        correct: 'Chave',
        image: 'assets/images/detetives/chave.jpg'
      },
      {
        id: 6,
        phoneme: 'F / GU',
        word: 'Foguete',
        question: 'Qual palavra está escrita corretamente?',
        subtitle: 'Preste atenção nos sons do começo e do meio da palavra!',
        options: ['Voguete', 'Fogete', 'Vogete', 'Foguete'],
        correct: 'Foguete',
        image: 'assets/images/detetives/foguete.jpg'
      },
      {
        id: 7,
        phoneme: 'P',
        word: 'Palhaço',
        question: 'Qual palavra está escrita corretamente?',
        subtitle: 'Atenção à escrita!',
        options: ['Balhaço', 'Palhasso', 'Balhasso', 'Palhaço'],
        correct: 'Palhaço',
        image: 'assets/images/detetives/palhaco.svg'
      },
      {
        id: 8,
        phoneme: 'S',
        word: 'Sapato',
        question: 'Qual palavra está escrita corretamente?',
        subtitle: 'Começa com qual letra? Investigue!',
        options: ['Çapato', 'Xapato', 'Zapato', 'Sapato'],
        correct: 'Sapato',
        image: 'assets/images/detetives/sapato.svg'
      },
      {
        id: 9,
        phoneme: 'Z',
        word: 'Zebra',
        question: 'Qual palavra está escrita corretamente?',
        subtitle: 'Ouça o som da palavra e escolha a palavra certa!',
        options: ['Sebra', 'Zepra', 'Sepra', 'Zebra'],
        correct: 'Zebra',
        image: 'assets/images/detetives/zebra.svg'
      },
      {
        id: 10,
        phoneme: 'CH',
        word: 'Chocolate',
        question: 'Qual palavra está escrita corretamente?',
        subtitle: 'Última pista do mistério dos sons!',
        options: ['Xocolate', 'Chocolade', 'Xocolade', 'Chocolate'],
        correct: 'Chocolate',
        image: 'assets/images/detetives/chocolate.svg'
      }
    ];

    this.currentIndex = 0;
    this.score = 0;          // Pontuação total acumulada
    this.correctCount = 0;    // Quantidade de acertos
    this.isAnswering = false;
    this.firstAttempt = true; // Se está na primeira tentativa da rodada

    this.timers = [];        // Ações agendadas, canceladas ao sair do jogo

    this.correctPositions = [];
  }

  // Agenda ações que podem ser canceladas ao sair ou reiniciar o jogo
  later(fn, ms) {
    const id = setTimeout(() => {
      this.timers = this.timers.filter((t) => t !== id);
      fn();
    }, ms);
    this.timers.push(id);
    return id;
  }

  clearTimers() {
    this.timers.forEach(clearTimeout);
    this.timers = [];
  }
    // Fala um texto e só continua quando a fala termina (com limite de segurança)
  speakThen(text, next, maxMs = 8000) {
    let done = false;
    const go = () => {
      if (done) return;
      done = true;
      this.later(next, 500);
    };
    if (window.ppAudio) {
      window.ppAudio.speak(text, go);
      this.later(go, maxMs);
    } else {
      go();
    }
  }
    // Frases de elogio variadas (sem repetir a palavra, nunca a mesma duas vezes seguidas)
  praise() {
    const frases = [
      "Muito bem, detetive! Você acertou!",
      "Isso mesmo! Parabéns!",
      "Excelente! Que olhar de detetive!",
      "Você é demais! Acertou de novo!",
      "Fantástico! Continue assim!",
      "Parabéns! Você descobriu a pista certa!"
    ];
    let i;
    do {
      i = Math.floor(Math.random() * frases.length);
    } while (frases.length > 1 && i === this.lastPraise);
    this.lastPraise = i;
    return frases[i];
  }

  // Chamado pelo roteador ao sair da tela do jogo
    pause() {
    this.clearTimers();
    if (window.ppAudio) window.ppAudio.stopSpeech();
  }

  // Inicializa o jogo e as 10 rodadas
  init() {
    this.clearTimers();
    this.currentIndex = 0;
    this.score = 0;
    this.correctCount = 0;
    this.isAnswering = false;
    this.firstAttempt = true;
    this.correctPositions = this.createBalancedPositions(); // Distribui as respostas corretas entre as quatro posições
       this.renderRound({ speakWord: false });

        if (window.ppAudio) {
      this.speakThen(
        "Bem-vindo ao jogo Detetives dos Sons! Olhe a figura, ouça o nome dela e toque na palavra que está escrita certinha!",
        () => this.speakCurrentWord(),
        15000
      );
    }
  }
  
  // Embaralha um array
  shuffleArray(array) {
    const shuffled = [...array];

    for (let i = shuffled.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));

      [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
    }

    return shuffled;
  }

  // Distribui as respostas corretas de forma equilibrada
  createBalancedPositions() {
    const positions = [
      0, 0,
      1, 1,
      2, 2,
      3, 3,
      Math.floor(Math.random() * 4),
      Math.floor(Math.random() * 4)
    ];

    return this.shuffleArray(positions);
  }


  getCurrentRound() {
    return this.rounds[this.currentIndex];
  }

    // Reproduz a palavra da atividade dentro de uma frase, para a voz pronunciar certo
  speakCurrentWord() {
    const round = this.getCurrentRound();
    if (round && window.ppAudio) {
      window.ppAudio.speak(`A palavra é ${round.word}.`, null, { rate: 0.85 });
    }
  }

  // Renderiza a rodada atual
   renderRound({ speakWord = true } = {}) {
    const round = this.getCurrentRound();
    if (!round) {
      this.showResults();
      return;
    }

    this.firstAttempt = true;

    const stageEl = document.getElementById('detetives-game-stage');
    const resultEl = document.getElementById('detetives-game-result');
    if (stageEl) stageEl.style.display = 'flex';
    if (resultEl) resultEl.style.display = 'none';

    // 1. Atualiza Figura Central com Lupa de Investigação e Botão de Ouvir
    const figureEl = document.getElementById('detetives-figure-content');
    if (figureEl) {
      figureEl.innerHTML = `
        <div class="pp-detetive-inspect-wrap">
          <img src="${ppAsset(round.image)}" alt="${round.word}" class="pp-detetive-inspect-img" />
          <span class="pp-inspect-glass-badge" title="Lupa do Detetive">🔍</span>
        </div>
      `;
    }

    // 2. Atualiza Textos da Pergunta
    const questionEl = document.getElementById('detetives-question-text');
    if (questionEl) questionEl.textContent = round.question;

    const subEl = document.getElementById('detetives-sub-text');
    if (subEl) subEl.textContent = round.subtitle;

    // 3. Atualiza Indicadores de Progresso
    const roundCounter = document.getElementById('detetives-round-counter');
    if (roundCounter) {
      roundCounter.textContent = `RODADA ${this.currentIndex + 1} DE ${this.rounds.length}`;
    }

    const progressFill = document.getElementById('detetives-progress-fill');
    if (progressFill) {
      const pct = Math.round(((this.currentIndex) / this.rounds.length) * 100);
      progressFill.style.width = `${pct}%`;
    }

    const scoreBadge = document.getElementById('detetives-score-badge');
    if (scoreBadge) {
      scoreBadge.textContent = `${this.score} Pontos`;
    }

    const starsCounter = document.getElementById('detetives-stars-box');
    if (starsCounter && window.ppComponents) {
      // Estrelas parciais pela regra única da plataforma (acertos de primeira)
      const starCount = this.currentIndex === 0 ? 0 : window.ppProgress.starsFor(this.correctCount);
      window.ppComponents.renderStars(starsCounter, starCount, 3);
    }

    // 4. Renderiza as 4 Alternativas
    const optionsGrid = document.getElementById('detetives-options-grid');
    if (optionsGrid) {
      optionsGrid.innerHTML = '';
      // Separa as alternativas incorretas
      const wrongOptions = round.options.filter(
          opt => opt !== round.correct
      );

      // Embaralha as alternativas incorretas
      const shuffledWrong = this.shuffleArray(wrongOptions);

      // Define a posição da resposta correta
      const correctPosition = this.correctPositions[this.currentIndex];

      // Coloca a resposta correta na posição definida
      shuffledWrong.splice(correctPosition, 0, round.correct);

      // Cria os botões
      shuffledWrong.forEach((optText) => {
          const btn = document.createElement('button');
          btn.className = 'pp-detetive-option-btn';
          btn.textContent = optText;
          btn.setAttribute('aria-label', optText);

          btn.addEventListener('click', () =>
              this.handleOptionClick(btn, optText)
          );

          optionsGrid.appendChild(btn);
      });
    }

    this.isAnswering = false;

    // Pronúncia da palavra após pequeno intervalo para o jogador associar com a imagem
       // Pronúncia da palavra após pequeno intervalo para o jogador associar com a imagem
    if (speakWord) {
      this.later(() => {
        this.speakCurrentWord();
      }, 400);
    }
  }
  // Processa a alternativa escolhida pelo jogador
  handleOptionClick(btn, selectedWord) {
    if (this.isAnswering) return;
    this.isAnswering = true;

    const round = this.getCurrentRound();
    const isCorrect = selectedWord === round.correct;

    if (isCorrect) {
      // Pontuação: 10 pontos de primeira, 5 se teve erro anterior
      const roundPoints = this.firstAttempt ? 10 : 5;
      this.score += roundPoints;
      if (this.firstAttempt) this.correctCount++;
      window.ppProgress.recordAttempt(true);
      window.ppProgress.recordActivity(this.firstAttempt);

      btn.classList.add('is-correct');

      // Atualiza badge de pontuação imediatamente
      const scoreBadge = document.getElementById('detetives-score-badge');
      if (scoreBadge) {
        scoreBadge.textContent = `${this.score} Pontos`;
      }

            // Feedback sonoro e falado; só avança quando a fala terminar
      const advance = () => {
        this.currentIndex++;
        this.renderRound();
      };

      if (window.ppAudio) {
        window.ppAudio.playSuccess();
        this.later(() => {
          this.speakThen(`Muito bem! A palavra é ${round.correct}!`, advance);
        }, 150);
      } else {
        this.later(advance, 1500);
      }

    } else {
      // Feedback de erro não-punitivo
      this.firstAttempt = false;
      window.ppProgress.recordAttempt(false);
      window.ppProgress.recordMistake('detetives', { topic: `Som ${round.phoneme}`, item: round.word, chosen: selectedWord });
      btn.classList.add('is-wrong');

      if (window.ppAudio) {
        window.ppAudio.playTryAgain();
        this.later(() => {
          window.ppAudio.speak("Atenção, detetive! Tente mais uma vez!");
        }, 150);
      }

      // Permite nova tentativa rapidamente
      this.later(() => {
        btn.classList.remove('is-wrong');
        this.isAnswering = false;
      }, 850);
    }
  }

  // Apresenta a Tela de Conclusão da Investigação
  showResults() {
    const stageEl = document.getElementById('detetives-game-stage');
    const resultEl = document.getElementById('detetives-game-result');
    if (stageEl) stageEl.style.display = 'none';
    if (resultEl) resultEl.style.display = 'flex';

    // Barra de progresso preenchida em 100%
    const progressFill = document.getElementById('detetives-progress-fill');
    if (progressFill) progressFill.style.width = '100%';

    // Salva o resultado (mantém o recorde) e calcula as estrelas pela regra única
    const { stars: starsEarned } = window.ppProgress.saveResult('detetives', {
      score: this.score,
      correct: this.correctCount
    });

    // Mensagem positiva e encorajadora
    let praiseMessage = "Incrível! Você é um verdadeiro Detetive dos Sons!";
    if (starsEarned === 1) {
      praiseMessage = "Bom trabalho! Continue investigando para encontrar todas as pistas!";
    } else if (starsEarned === 2) {
      praiseMessage = "Muito bem, detetive! Seu ouvido está cada vez mais afiado!";
    }

    // Exibe Pontuação e Acertos
    const scoreValEl = document.getElementById('detetives-final-score');
    if (scoreValEl) {
      scoreValEl.textContent = `${this.score} Pontos`;
    }

    const hitsValEl = document.getElementById('detetives-final-hits');
    if (hitsValEl) {
      hitsValEl.textContent = `${this.correctCount} de ${this.rounds.length}`;
    }

    const scoreDescEl = document.getElementById('detetives-final-desc');
    if (scoreDescEl) {
      scoreDescEl.textContent = praiseMessage;
    }

    // Estrelas
    const starsBox = document.getElementById('detetives-final-stars');
    if (starsBox && window.ppComponents) {
      window.ppComponents.renderStars(starsBox, starsEarned, 3, true);
    }

    // Efeito de confetes no painel
    const confettiBox = document.getElementById('detetives-confetti-container');
    if (confettiBox && window.ppComponents) {
      window.ppComponents.spawnConfetti(confettiBox);
    }

    // Fanfarra de vitória e fala
    if (window.ppAudio) {
      window.ppAudio.playVictory();
      this.later(() => {
        window.ppAudio.speak(`Parabéns, detetive! Você fez ${this.score} pontos e conquistou ${starsEarned} estrelas!`);
      }, 400);
    }
  }
}

// Instância global
window.ppDetetivesGame = new DetetivesDosSonsGame();
