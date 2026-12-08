# Vamos Aprender Brincando!

Plataforma educacional infantil com cinco minijogos para crianças em fase de alfabetização. As atividades combinam imagens, narração em português e feedback para praticar a relação entre sons e letras, a separação de palavras, a montagem de palavras e a ortografia.

**[Jogar no navegador](https://jogo-educacional-silk.vercel.app/)**

> **Status do projeto.** Versão final do projeto (1.0). Pode ser usado como apoio à prática em sala de aula, em aulas particulares ou em casa. A página de conquistas ajuda a escolher atividades para revisão.

## Integrantes do grupo

- Kaio Jovane Rocha de Oliveira
- Luiz Gabriel Abreu Oliveira
- Maria Luiza Ramalho Dias
- Vívian Petrille da Silva

## Sumário

- [Como jogar](#como-jogar)
- [Os cinco jogos](#os-cinco-jogos)
- [Pontuação e conquistas](#pontuação-e-conquistas)
- [Progresso e privacidade](#progresso-e-privacidade)
- [Como executar localmente](#como-executar-localmente)
- [Hospedagem e narração](#hospedagem-e-narração)
- [Estrutura do projeto](#estrutura-do-projeto)
- [Como adicionar uma atividade](#como-adicionar-uma-atividade)
- [Testes e limitações](#testes-e-limitações)

## Como jogar

1. Abra o jogo e clique em **Vamos lá!**.
2. Escolha um cartão na tela **Jogos**. O botão **!** do cartão explica a dificuldade e a habilidade trabalhada.
3. Leia ou ouça a instrução e responda. Em atividades de montagem ou separação, confirme depois de preparar a resposta.
4. Ao concluir um jogo, veja os pontos, os acertos de primeira e as estrelas. Use **Conquistas** para consultar medalhas, recordes e dificuldades por assunto.

A tela **Sobre** apresenta o objetivo do projeto, as habilidades e atalhos para os jogos. No cabeçalho, é possível escolher um avatar e ligar ou desligar a música de fundo. O controle da música é separado da narração.

## Os cinco jogos

Cada jogo tem dez atividades, somando cinquenta no catálogo.

| Jogo | O que a criança faz | Habilidade trabalhada |
| --- | --- | --- |
| **Detetives dos Sons** | Observa a figura, ouve o nome e escolhe a grafia correta entre quatro opções. Exemplo: `Borboleta` entre grafias parecidas. | Discriminação de sons e associação entre som e grafia. |
| **O Gato Tom** | Ordena palavras para formar uma frase, marca espaços entre palavras aglutinadas ou identifica o bloco em que duas palavras ficaram grudadas. Exemplo: separar `comeuo` em `comeu o`. | Consciência lexical, segmentação e ordem das palavras. |
| **Construtores de Palavras** | Observa a imagem e monta a palavra com blocos de letras. As atividades mais avançadas podem incluir letras extras. Exemplo: formar `SAPATO`. | Ordem das letras, omissões e inversões. |
| **Aventura do R e G** | Completa palavras em frases usando alternativas como R/RR, G/GU e C/QU. Exemplo: completar `CA_O` com `RR` para formar `CARRO`. | Ortografia contextual. |
| **Missão Palavra Mágica** | Alterna desafios de escuta, separação de frases, montagem com sílabas, ortografia contextual e escolha da grafia correta. Exemplo: montar `BO–NE–CA`. | Revisão das habilidades praticadas nos outros jogos. |

O identificador interno `mebolo` ainda é usado pelo Gato Tom e o nome antigo pode aparecer nos cartões de Conquistas.

## Pontuação e conquistas

### Resultado de uma partida

| Resultado da atividade | Pontos |
| --- | ---: |
| Acerto de primeira | 10 |
| Acerto após erro | 5 |
| Resposta revelada | 0 |

O máximo é **100 pontos por jogo**. Em Detetives dos Sons, a criança pode tentar até acertar e a rodada avança após o feedback. Os outros quatro jogos usam um limite padrão de três erros, após o qual a resposta é revelada. Em atividades que desabilitam uma opção errada, a quantidade de alternativas disponíveis pode fazer com que reste apenas a resposta correta antes de atingir esse limite.

As estrelas dependem dos **acertos de primeira**.

| Acertos de primeira | Estrelas |
| --- | ---: |
| 0 a 4 | 1 |
| 5 a 8 | 2 |
| 9 ou 10 | 3 |

Os melhores resultados de pontos, acertos de primeira e estrelas são guardados por jogo. A coleção pode chegar a **15 estrelas**. Uma atividade conta como concluída quando é acertada ou quando a resposta é revelada. A contagem acumulada pode ultrapassar cinquenta se a criança repetir jogos. Errar quebra a sequência de acertos. Um acerto após erro começa uma nova sequência.

### Medalhas

| Medalha | Como desbloquear |
| --- | --- |
| **Primeira Aventura** | Concluir um jogo. |
| **Mão na Massa** | Concluir dez atividades. |
| **Sequência Brilhante** | Acertar cinco respostas seguidas. |
| **Estrelas Completas** | Ganhar três estrelas em um jogo. |
| **Grande Campeão** | Concluir os cinco jogos. |

### Painel de Conquistas

O painel mostra atividades concluídas, melhor sequência, jogos concluídos, estrelas e medalhas. A barra geral dá o mesmo peso à proporção de jogos concluídos e à proporção de estrelas conquistadas.

A seção **Dificuldades** agrupa tentativas erradas por assunto e exibe a quantidade por atividade e a última resposta errada registrada. Por exemplo, erros em `R / RR` podem orientar uma revisão na Aventura. As contagens refletem o que foi praticado e servem de apoio à revisão.

## Progresso e privacidade

- **Progresso e recordes.** Ficam em `localStorage` sob a chave `pp_progress_v1`. Tentativas e atividades concluídas são registradas ao longo do jogo. O recorde é gravado na tela de resultado.
- **Continuar ou começar de novo.** Quando há dados anteriores, o jogo pode perguntar se a pessoa deseja mantê-los ou começar uma nova aventura. Continuar preserva o histórico. Abrir um minijogo inicia uma nova partida. Começar uma nova aventura pede confirmação antes de apagar o progresso.
- **Preferências.** O personagem usa `pp_avatar` e o ajuste de música usa `pp_music`. A decisão de manter ou reiniciar a aventura é registrada na sessão da aba com `pp_session_ok`.
- **Ambientes diferentes.** O progresso pertence ao endereço do jogo e ao perfil do navegador. A versão local e o site público têm históricos separados. O jogo funciona sem cadastro, banco de dados ou sincronização entre dispositivos.
- **Serviços externos.** Quando a voz Yasmin está ativa, o texto da narração é enviado à ElevenLabs pela função do Vercel. A função recebe a frase a narrar. O progresso e o histórico de erros ficam no navegador. A página também usa Google Fonts.

## Como executar localmente

Use Git para baixar o projeto e Python 3 para servir os arquivos por HTTP.

```bash
git clone https://github.com/kaiojovane-dev/jogo-educacional.git
cd jogo-educacional
python -m http.server 5517 --bind 127.0.0.1
```

Abra [http://127.0.0.1:5517/](http://127.0.0.1:5517/) no navegador. Se o Windows disponibilizar Python como `py`, use `py -m http.server 5517 --bind 127.0.0.1`.

O frontend usa **HTML, CSS e JavaScript**, sem instalação de dependências ou etapa de build. O servidor Python serve o frontend e as mídias. A narração local usa a voz de reserva do navegador quando a função de geração externa está indisponível.

## Hospedagem e narração

A versão pública usa o **Vercel**. Para hospedar uma cópia, importe o repositório como um projeto Vercel, use a raiz que contém o `index.html` e selecione a branch de produção do projeto. [Documentação da integração entre Vercel e GitHub](https://vercel.com/docs/git/vercel-for-github)

Para usar a voz Yasmin, configure as variáveis abaixo no **ambiente do servidor** e faça uma nova implantação. A chave deve ficar nas variáveis de ambiente. Mantenha arquivos `.env` e a pasta `.vercel/` fora dos commits. [Documentação de variáveis de ambiente do Vercel](https://vercel.com/docs/environment-variables)

| Variável | Finalidade |
| --- | --- |
| `ELEVENLABS_API_KEY` | Chave privada usada pela função de servidor para chamar a ElevenLabs. |
| `ELEVENLABS_VOICE_ID` | Identificador da voz configurada para a narração. |

O navegador pede a narração à função [`api/tts.js`](api/tts.js) no mesmo domínio. A função trabalha com solicitações POST e encaminha o texto à ElevenLabs usando a chave do servidor. Quando a integração está indisponível, o frontend recorre à síntese do navegador e dá preferência a uma voz em português brasileiro. A disponibilidade e a pronúncia da voz de reserva variam conforme o dispositivo.

A rota de voz desta versão é pública e usa a cota da integração quando configurada. A chave fica no servidor. A função atende somente à narração. Os dados do jogo continuam locais.

## Estrutura do projeto

```text
.
├── index.html                     # Página única e marcação das telas
├── api/
│   └── tts.js                     # Função do Vercel para gerar narração
├── css/
│   ├── variables.css, base.css    # Cores, tipografia e estilos de base
│   ├── components.css, platform.css, animations.css
│   ├── games.css, game-shell.css   # Estilos dos jogos e moldura compartilhada
│   ├── game-*.css                 # Estilos particulares dos jogos
│   └── pages.css, home.css        # Telas e ajustes de cabeçalho
├── js/
│   ├── app.js                     # Navegação, abertura dos jogos e cartões
│   ├── core/
│   │   ├── gameBase.js            # Ciclo de partida dos jogos 2 a 5
│   │   ├── progress.js            # Progresso, tentativas, recordes e medalhas
│   │   ├── audio.js               # Narração, efeitos e música
│   │   ├── avatar.js, resume.js   # Personagem e continuidade da aventura
│   │   └── assets.js, components.js
│   ├── games/                     # Conteúdo e lógica específica dos cinco jogos
│   └── pages/conquistas.js        # Renderização de Conquistas
└── assets/
    ├── audio/                     # Efeitos sonoros e música
    ├── images/                    # Fundos, avatares, cartões e figuras
    └── video/abertura.mp4         # Vídeo da tela inicial
```

O [`index.html`](index.html) carrega os serviços do núcleo, os jogos, a página de conquistas e a navegação, nessa ordem. O [`app.js`](js/app.js) alterna as seções visíveis dentro da própria página. Detetives dos Sons tem marcação e fluxo de rodadas próprios. Os outros jogos usam a classe [`PPGameBase`](js/core/gameBase.js) para montar a tela, controlar tentativas e apresentar o resultado. Todos usam o módulo de progresso.

## Como adicionar uma atividade

1. Abra o arquivo do jogo em [`js/games/`](js/games/). Use uma atividade existente do mesmo tipo como referência para montar o enunciado, o gabarito e, se aplicável, as alternativas, a imagem, o texto narrado e o assunto registrado quando houver erro.
2. Confira o comportamento ao acertar, errar e pedir para ouvir novamente. Se a atividade tiver revelação da resposta, valide esse fluxo também.
3. Se mudar o total de atividades de um jogo, revise as referências ao total em [`progress.js`](js/core/progress.js) e [`conquistas.js`](js/pages/conquistas.js), além das faixas de estrelas.
4. Para mídias novas, respeite a pasta do jogo. Quando houver versões WebP e PNG/JPG, mantenha a reserva adequada. Para imagens escolhidas pelo JavaScript, atualize o catálogo de [`assets.js`](js/core/assets.js).
5. Ao alterar CSS ou JavaScript, atualize o sufixo `?v=` do arquivo no `index.html` para que a hospedagem sirva a versão atual. Ao atualizar o formato do progresso, planeje a leitura ou migração dos dados antigos.

## Testes e limitações

O repositório usa verificação manual. Antes de enviar mudanças, rode o jogo por HTTP e confira os seguintes fluxos.

- Abra os cinco jogos pelos cartões e teste o botão de informações e a navegação de volta.
- Acerte uma atividade de primeira e outra após errar. Confira os 10 e 5 pontos. Em atividades que permitem três erros, confira a revelação com 0 pontos.
- Conclua um jogo, confira estrelas e recorde e reabra Conquistas após recarregar. A partida pode ser repetida para verificar se um resultado inferior preserva o recorde.
- Teste a narração com e sem a função externa, as alternativas por teclado, os botões de ouvir e a navegação em telas pequenas.
- Para testar o reinício de progresso, use um perfil de demonstração. Verifique que cancelar mantém o histórico e que confirmar o reinício limpa o progresso e mantém o personagem.

O projeto possui suporte a teclado, rótulos e preferências de movimento reduzido em partes da interface. A cobertura de navegadores e de tecnologias assistivas ainda é limitada. Algumas referências antigas de mídia podem retornar 404. Se a tela de abertura ou o áudio falhar, confirme que a página está sendo servida por HTTP e verifique o console do navegador.
