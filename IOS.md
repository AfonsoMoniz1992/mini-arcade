# 📱 Mini-Arcade para iOS

A aplicação iOS é uma shell nativa em SwiftUI que abre a arcade num `WKWebView`. Os jogos continuam a ser os ficheiros HTML, CSS e JavaScript da raiz do repositório; não existe uma segunda implementação para manter sincronizada.

## Requisitos

- macOS com Xcode 16 ou posterior.
- iOS 16 ou posterior no dispositivo ou simulador.
- Uma equipa de desenvolvimento Apple selecionada em **Signing & Capabilities** para instalar a app num dispositivo físico. No simulador não é necessária uma conta de programador.

## Abrir e executar

1. Abre `MiniArcade.xcodeproj` no Xcode.
2. Seleciona o esquema **MiniArcade** e um simulador iPhone ou iPad.
3. Pressiona **Run** (⌘R).

Também podes compilar para o simulador a partir da linha de comandos, com o Xcode selecionado:

```sh
xcodebuild \
  -project MiniArcade.xcodeproj \
  -scheme MiniArcade \
  -sdk iphonesimulator \
  -destination 'platform=iOS Simulator,name=iPhone 16' \
  CODE_SIGNING_ALLOWED=NO build
```

O identificador de bundle está definido como `pt.afonsomoniz.miniarcade`. Altera-o em **Signing & Capabilities** se precisares de publicar a app com outra conta.

## Funcionamento

- A app carrega `index.html` diretamente do bundle com `loadFileURL(_:allowingReadAccessTo:)`; não precisa de ligação à Internet para jogar.
- As pastas `css`, `js` e `jogos` são incluídas como referências de pasta no alvo iOS. Ao adicionares um jogo nessa pasta, ele passa a fazer parte da app no próximo build.
- O `WKWebsiteDataStore` predefinido mantém o progresso, as estrelas, o som e a preferência de voz entre utilizações.
- Ligações HTTP/HTTPS, como a ligação para o GitHub, abrem no Safari em vez de substituírem a arcade.
- A voz dos quizzes depende das vozes instaladas no iPhone ou iPad. Instala **Português (Portugal)** nas definições de acessibilidade do dispositivo para ouvir as perguntas em pt-PT.

## Verificar

Os testes da lógica dos jogos continuam a correr sem Xcode:

```sh
node tests/games-regression.js
node tests/math-matquiz.test.js
node tests/new-games.test.js
node tests/flappy-bird.test.js
node tests/ios-app.test.js
```

O teste `ios-app.test.js` verifica a estrutura do projeto Xcode, os recursos incluídos no bundle e as referências locais entre as páginas. A compilação e o teste no simulador devem ser feitos no macOS com Xcode.
