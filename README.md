# 🎮 Mini-Arcade do Afonso

Uma mini-arcade pessoal em **HTML, CSS e JavaScript puros** — sem dependências, sem build, jogável no browser (computador e telemóvel).

Inspirado no estilo do jogo educativo de Matemática 1.º ano do [`r-amado/colegio`](https://github.com/r-amado/colegio) (níveis com emojis, estrelas, melhor pontuação e voz), mas com **flavour próprio**: tema neon/arcade, sons procedurais via Web Audio, e uma coleção de jogos clássicos + um quiz de matemática para crianças.

## ▶️ Jogar

- Online (GitHub Pages): https://AfonsoMoniz1992.github.io/mini-arcade/
- Local: abre `index.html` no browser, ou `python3 -m http.server 8000` e abre http://localhost:8000

## 🕹️ Jogos

| Jogo | Descrição |
|---|---|
| 🧮 MatQuiz 1.º ano | Quiz de matemática estilo arcade: 8 perguntas por nível, estrelas, melhor pontuação, voz e sons |
| 🐍 Cobrinha | Clássico snake com teclado e controlos táteis |
| 🧱 Breakout | Quebra-tijolos |
| 🏓 Pong | Contra o computador |
| 👾 Space Invaders | Dispara aos invasores |
| 💣 Campo Minado | 10×10, primeiro clique sempre seguro |
| 🃏 Memória | Encontra os pares |
| ❌⭕ Jogo da Velha | Contra o computador (minimax — imbatível!) |
| 🌍 Estudo do Meio 1.º ano | Tempo, casa e escola, materiais, família e sol/lua (temas do programa oficial) |
| 📚 Português 1.º ano | Letras, sílabas, rimas, leitura de palavras, plural e nomes próprios |
| 🇬🇧 Inglês (extra) | Cores, animais, números, família, comida e cumprimentos. Atividade opcional: o inglês começa no 3.º ano |

## ✨ Funcionalidades

- 🌙 Tema neon arcade com glassmorphism
- 🔊 Sons procedurais (Web Audio API) com botão de mudo
- 📱 Controlos táteis (D-pad) em ecrãs de toque
- ⭐ Estrelas, melhor pontuação e autocolantes por jogo (guardado em `localStorage`)
- 🗣️ Voz (speechSynthesis) nos quizzes: escolhe automaticamente uma voz **pt-PT** instalada (ou en-GB nas respostas de inglês). No macOS, a voz Joana vem instalada; noutros sistemas pode ser preciso instalar a voz "Português (Portugal)"
- 🎉 Ecrã de fim com confetti e resumo

## 📁 Estrutura

```
mini-arcade/
├── index.html        # menu principal (arcade hub)
├── css/style.css     # tema neon partilhado
├── js/common.js      # utilidades: som, save, estrelas, confetti, voz
├── js/quiz.js        # motor partilhado dos quizzes (Estudo do Meio, Português, Inglês)
├── jogos/
│   ├── matquiz/      # quiz matemática 1.º ano (estilo r-amado/colegio, flavour arcade)
│   ├── estudo-do-meio/ # quiz estudo do meio 1.º ano
│   ├── portugues/    # quiz português 1.º ano
│   ├── ingles/       # quiz de inglês (extra)
│   ├── snake/
│   ├── breakout/
│   ├── pong/
│   ├── invaders/
│   ├── minas/
│   ├── memoria/
│   └── velha/
├── tests/            # testes em Node.js (sem dependências)
└── README.md
```

## 🧪 Testes

Sem dependências — basta Node.js:

```bash
node tests/games-regression.js
node tests/math-matquiz.test.js
node tests/new-games.test.js
```

## 📜 Licença

MIT — livre para usar, modificar e partilhar.

*Crédito: inspirado no jogo educativo de Matemática 1.º ano de [r-amado/colegio](https://github.com/r-amado/colegio). Código escrito de raiz para este projeto.*
