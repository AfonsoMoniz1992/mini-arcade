# 🎮 Mini-Arcade do Afonso

Uma mini-arcade pessoal para crianças do 1.º ano: quizzes dos temas escolares e jogos clássicos. Jogável no computador e no telemóvel, sem instalar nada, ou como aplicação iOS.

## ▶️ Jogar

- Online: https://AfonsoMoniz1992.github.io/mini-arcade/
- Local: descarrega o repositório e abre `index.html` no browser.
- iOS: abre `MiniArcade.xcodeproj` no Xcode; consulta [IOS.md](IOS.md) para compilar e instalar.

## 🕹️ Jogos

### 🎓 Didáticos · 1.º ano

| Jogo | Descrição |
|---|---|
| 🧮 MatQuiz 1.º ano | Quiz de matemática estilo arcade: 8 perguntas por nível, estrelas, melhor pontuação, voz e sons |
| 🔢 Números até 100 | Vizinhos, mais e menos dez, dezenas e unidades, contagens, pares e ímpares, maior e menor, decomposição |
| 🌍 Estudo do Meio 1.º ano | Tempo, casa e escola, materiais, família, sol e lua, natural/social/tecnológico |
| 📚 Português 1.º ano | Letras, sílabas, rimas, leitura de palavras, plural, nomes próprios, ordem do alfabeto, maiúsculas, dígrafos, concordância e frases |
| 🇬🇧 Inglês (extra) | Cores, animais, números, família, comida e cumprimentos. Atividade opcional: o inglês começa no 3.º ano |

### 🕹️ Clássicos

| Jogo | Descrição |
|---|---|
| 🐍 Cobrinha | Clássico snake com teclado e controlos táteis |
| 🧱 Breakout | Quebra-tijolos |
| 🏓 Pong | Contra o computador |
| 👾 Space Invaders | Dispara aos invasores |
| 🐤 Flappy Bird | Voa entre os tubos com teclado, rato ou toque |
| 💣 Campo Minado | 10×10, primeiro clique sempre seguro |
| 🃏 Memória | Encontra os pares |
| ❌⭕ Jogo da Velha | Contra o computador — imbatível! |

## ✨ Funcionalidades

- 🌙 Visual neon, estilo arcade
- 🔊 Efeitos sonoros com botão de mudo
- 📱 Controlos grandes em ecrãs de toque
- 🍎 Aplicação iOS com os jogos incluídos no dispositivo e funcionamento offline
- ⭐ Estrelas, melhor pontuação e autocolantes por jogo, guardados no próprio aparelho
- 🗣️ Voz nos quizzes: as perguntas são lidas em português de Portugal (pt-PT) e as respostas de inglês em inglês britânico. Nunca se usa a voz brasileira como substituta: se o aparelho não tiver a voz pt-PT, os quizzes avisam no menu. No macOS, a voz Joana vem instalada (Definições > Acessibilidade > Conteúdo falado); noutros sistemas instala a voz "Português (Portugal)"
- 🎉 Ecrã de fim com confetti e resumo

## 👶 Porque é que são adequados ao 1.º ano

Os jogos didáticos seguem os temas do 1.º ano nas Aprendizagens Essenciais publicadas pela DGE (ver fontes no fim):

| Jogo | O que treina | Porque encaixa no 1.º ano |
|---|---|---|
| 🧮 MatQuiz | Contar, comparar, ordenar, somar e subtrair | Números até 100, factos básicos de adição (combinações de 5 e 10), sequências e gráficos simples. Só adição e subtração, como no programa. |
| 🔢 Números até 100 | Leitura, valor posicional e comparação de números | Quadro dos 100, dezenas e unidades, contagens de 2 em 2, 5 em 5 e 10 em 10, pares e ímpares, comparar e decompor. |
| 🌍 Estudo do Meio | Tempo, espaços da vida diária, materiais, família e elementos do meio | São os temas de Estudo do Meio do 1.º ano: estados do tempo, casa e escola, materiais e objetos, história familiar e elementos naturais, sociais e tecnológicos. |
| 📚 Português | Alfabeto, sons e letras, sílabas, rimas, leitura, concordância e frases | Ordem do alfabeto, letras maiúsculas e minúsculas, dígrafos (ch, lh, nh, qu), consciência fonológica, flexão em número e concordância do adjetivo, leitura de frases curtas. |
| 🇬🇧 Inglês | Vocabulário básico | Atividade extra: o inglês começa oficialmente no 3.º ano. |

Para quem ainda não lê:
- As perguntas são lidas em voz alta, com botão "ouvir outra vez".
- As opções são imagens grandes, com emojis, e o feedback é imediato.
- Não há tempo limite nem vidas: uma resposta errada mostra a certa e a criança tenta outra vez.

Os jogos clássicos (Cobrinha, Breakout, Pong, Space Invaders, Flappy Bird, Campo Minado, Memória e Jogo da Velha) não substituem o currículo. Treinam atenção, coordenação motora e paciência; a Memória e o Campo Minado treinam também raciocínio e memória visual. Não exigem leitura, e a Cobrinha começa com um ritmo lento.

## 📚 Fontes

Conteúdos retirados de documentos oficiais da DGE:
- Aprendizagens Essenciais de Matemática e de Estudo do Meio, 1.º ano (dge.mec.pt).
- Aprendizagens Essenciais de Português, 1.º ano (dge.mec.pt) e recurso sobre dígrafos lh, nh e ch do programa (estudoemcasaapoia.dge.mec.pt).

## 🧪 Testes

Os testes automáticos estão na pasta `tests/` e correm sem instalar nada extra:

```sh
node tests/games-regression.js
node tests/math-matquiz.test.js
node tests/new-games.test.js
node tests/flappy-bird.test.js
node tests/ios-app.test.js
```

## 📜 Licença

MIT — livre para usar, modificar e partilhar.

