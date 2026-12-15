# Mundinho dos Animadinhos – Samuel

Aplicativo infantil em português do Brasil para o Samuel (3 anos). Reúne dez
mundinhos de brincadeira, narração por voz, sons, estrelinhas, conquistas e uma
área protegida para os adultos. O progresso fica somente no aparelho.

Funciona no **Xbox One pelo Microsoft Edge** (com controle) e também em
notebook, computador, tablet e celular, com controle, teclado, mouse ou toque.
A interface foi pensada para TV, em 1920 × 1080, e se adapta a telas menores.

## O que está pronto

| Mundinho | Brincadeiras |
| --- | --- |
| Cores | Achar a cor pedida e separar objetos nas cestas certas |
| Números | Contar de 1 a 10 tocando nos objetos e escolher o número |
| Letras | Explorar o alfabeto A–Z e achar letras / primeiras letras |
| Leitura | Monte frases, leia pistas, rime, ache palavras e leia historinhas |
| Animais | Conhecer 10 animais, ouvir nome, som e curiosidade |
| Formas | Achar a forma pedida e encaixar formas no lugar certo |
| Memória | Três níveis com 3, 4 e 6 pares |
| Pintura | Desenhar com 9 cores, 3 pincéis, borracha, desfazer e moldes |
| Música | Tocar notas com 3 instrumentos, ouvir 3 melodias e repetir ritmos |
| Aventuras | Esconde-esconde, festa das frutas, casinha dos brinquedos, ponte das cores, foguete das formas e piquenique contado |

Também estão implementados:

- **Estrelinhas e conquistas**: 10 medalhas, contador de estrelas e página de recompensas.
- **Seis aventuras**: esconde-esconde, festa das frutas, casinha dos brinquedos, ponte das cores, foguete das formas e piquenique contado, com dicas, estrelas e celebração.
- **Leitura guiada**: 5 brincadeiras — “Monte a frase”, “Leia e adivinhe”, “Rimas divertidas”, “Ache a palavra” e “Leia comigo” (historinhas), com narração, dicas e dificuldade crescente.
- **Controle de Xbox**: D-pad e analógico movem o foco, A confirma e B volta; as dicas de controle aparecem só quando um controle está conectado.
- **Progresso persistente**: mundos concluídos, animais descobertos, desenhos e ajustes.
- **Narração em pt-BR** suave e natural, com escolha automática da melhor voz do aparelho; efeitos gerados por Web Audio e nenhum áudio se sobrepõe.
- **Voz neural Cadu (opcional)**: o Piper roda dentro do aparelho, com download de ~63 MB feito só quando a família ativa a voz; depois funciona offline, sem enviar texto para a internet.
- **Controle de áudio** por botão em todas as telas, com fallback silencioso quando o navegador não oferece voz ou som.
- **Área dos pais** com botão de segurar por 3 segundos, continha de confirmação, estatísticas, ajustes e escolha da voz, limite de sessão e reinício do progresso.
- **Pausa de tela**: depois do limite escolhido aparece “Hora de descansar”; somente um adulto libera mais tempo.
- **PWA/offline**: manifesto, service worker e ícones instaláveis. Depois da primeira visita online, o app abre sem internet.
- **Sem anúncios, rastreamento, compras, chat, links externos ou coleta de dados pessoais.**

## Como rodar

Requisitos: Node.js 20 ou superior e npm.

```bash
npm install
npm run dev
```

Abra o endereço mostrado no terminal (normalmente `http://localhost:5173`).

Outros comandos:

```bash
npm test          # testes unitários (Vitest)
npm run build     # build de produção em dist/
npm run build:portable # HTML único em dist-portable/index.html
npm run preview   # serve a build de produção
npm run sync:piper # copia o motor WASM para public/piper (roda no dev/build)
npm run icons     # regenera os ícones do PWA (requer Python + Pillow)
```

Para testar a instalação/offline do PWA, use `npm run build` e depois
`npm run preview`. O service worker só é registrado na build de produção.

## Controles (Xbox, teclado, mouse e toque)

- **Xbox One (Edge)**: conecte o controle; use o D-pad ou o analógico esquerdo
  para mover o destaque, **A** para confirmar e **B** para voltar. As dicas
  aparecem na barra superior somente quando um controle está conectado.
- **Teclado**: as setas movem o foco, **Enter/Espaço** confirmam e **Esc**
  volta para a tela anterior.
- **Mouse e toque**: todos os botões podem ser usados diretamente.
- A navegação por controle usa a Gamepad API nativa do navegador, sem
  extensões ou permissões especiais.

## Publicar no GitHub Pages

O projeto já inclui o workflow `.github/workflows/deploy-pages.yml`. Ele roda
os testes, gera a build de produção e publica a pasta `dist/` a cada push na
branch `main`.

1. Crie um repositório no GitHub e envie a branch `main`:

   ```bash
   git init
   git add .
   git commit -m "Mundinho dos Animadinhos"
   git branch -M main
   git remote add origin https://github.com/<usuario>/<repositorio>.git
   git push -u origin main
   ```

2. No GitHub, abra **Settings → Pages** e escolha **Source: GitHub Actions**.
3. Acompanhe em **Actions**. A URL fica
   `https://<usuario>.github.io/<repositorio>/`.
4. Abra essa URL no Edge do Xbox ou no notebook. O HTTPS é necessário para a
   voz Cadu, o PWA e o cache offline.

A build usa `base: './'`, então funciona tanto na raiz quanto em subpastas do
GitHub Pages. As rotas usam `#/`, portanto recarregar uma página interna também
funciona em hospedagem estática.

### Versão portátil (HTML único)

Para abrir o app **sem servidor**, com duplo clique:

```bash
npm run build:portable
```

Isso gera `dist-portable/index.html`, um único arquivo de ~2 MB com JavaScript,
CSS, imagens, fontes e ícones embutidos. Ele pode ser copiado para qualquer
pasta e aberto direto no Chrome ou no Edge, inclusive sem internet.

Limitações dessa versão:

- **sem a voz Cadu**: Worker, WebAssembly e Cache Storage não carregam em
  `file://`; a narração usa as vozes instaladas no aparelho (incluindo as do
  Google, quando o navegador as oferecer);
- **sem PWA/instalação**: o service worker não é registrado em `file://`;
- o progresso e os ajustes ficam no `localStorage` daquele navegador.

A versão completa, com Cadu, PWA e cache offline, continua sendo a `dist/`
servida por HTTP. O HTML único é uma cópia independente: atualizar um não
atualiza o outro.

### APK Android (offline)

O app também pode ser instalado como APK no Android, sem loja e sem internet.
O pacote embute o HTML único e usa o motor de voz do aparelho (Google TTS,
Samsung TTS etc.), porque o WebView do Android não oferece a Web Speech API.

Requisitos para gerar: JDK 21 e Android SDK com `platforms;android-36` e
`build-tools;37.0.0`. Defina `JAVA_HOME` e `ANDROID_HOME` antes de compilar:

```bash
npm run build:portable
node scripts/prepare-android.mjs
cd android
gradlew.bat assembleRelease
```

O `npm run android:apk` faz o mesmo e ainda regenera os ícones (precisa de
Python com Pillow). O APK sai em
`android/app/build/outputs/apk/release/app-release.apk`, assinado com a chave
local em `android/keystore/` (fora do Git).

Para instalar no tablet ou celular, ative "instalar de fontes desconhecidas" e
abra o arquivo. O APK não se atualiza sozinho: gere e instale uma versão nova
por cima da anterior, sempre com a mesma chave.

APK gerado e validado: `dist-apk/Mundinho-dos-Animadinhos-1.1.0.apk` (1,47 MB,
versionCode 2, Android 6.0+, voz nativa em português).

## Rotas

```text
/                              Início
/mundos                        Escolha dos mundinhos
/cores                         Mundo das Cores
/numeros                       Mundo dos Números
/letras                        Mundo das Letras
/leitura                       Mundo da Leitura (5 brincadeiras de leitura)
/animais                       Mundo dos Animais
/formas                        Mundo das Formas
/memoria                       Jogo da Memória
/pintura                       Mundo da Pintura
/musica                        Mundo da Música
/aventuras                     Histórias dos Animadinhos
/aventuras/esconde-esconde
/aventuras/festa-das-frutas
/aventuras/casinha-dos-brinquedos
/aventuras/ponte-das-cores
/aventuras/foguete-das-formas
/aventuras/piquenique-contado
/recompensas                   Estrelinhas e conquistas
/pais                          Área protegida dos adultos
```

## Estrutura

```text
public/
  icons/                       Ícones PNG/SVG do PWA
  piper/                       Motor WASM gerado por `npm run sync:piper`
  manifest.webmanifest
  sw.js                        Service worker (offline)
scripts/
  generate-icons.py            Gera os ícones a partir de código
  sync-piper-runtime.mjs       Copia Piper/ONNX Runtime para public/piper
vite.config.js                 Build completa (servidor/PWA/Cadu)
vite.config.portable.js        Build do HTML único, sem Cadu nem PWA
src/
  app/AppProvider.jsx          Estado global, progresso e estrelas
  assets/characters/           Arte original (fonte) + processed/ usado no app
  components/
    animations/                Confete, celebração e estouro de estrela
    characters/                Avatar dos Animadinhos
    common/                    TopBar, estrelas, áudio, balões, botões
    games/                     Cartões de opção e feedback
    layout/                    Barra superior, cenário e bloqueio de sessão
    parents/                   Segurar para abrir, portão e acesso dos pais
    shapes/                    Formas em SVG
  data/                        Cores, números, letras, leitura, animais,
                               formas, personagens, mundos, aventuras e músicas
  hooks/                       Narração, início de mundo, tempos e sessão
  pages/                       Uma pasta por mundinho + Início, Mundos,
                               Recompensas, Pais e 404
  services/
    audio/                     Voz, efeitos, instrumentos e melodias
      piper/                   Voz neural Cadu: worker, WAV e configuração
    progress/                  Regras de progresso, estrelas e medalhas
    storage/                   Acesso seguro ao localStorage
  styles/                      Design system global e componentes
  utils/                       Aleatoriedade, formatação e canvas
  test-utils/                  Apoio aos testes
```

## Personagens e arte

Os Animadinhos foram criados para o projeto e estão em
`src/assets/characters/`. O app usa **somente** as versões otimizadas de
`src/assets/characters/processed/`:

```text
processed/dino.webp            busto / avatar
processed/dino-full.webp       corpo inteiro
processed/coelhinha.webp       processed/coelhinha-full.webp
processed/corujinha.webp       processed/corujinha-full.webp
processed/cachorrinho.webp     processed/cachorrinho-full.webp
processed/pintinho.webp        processed/pintinho-full.webp
processed/coala.webp           processed/coala-full.webp
processed/monstrinho.webp      processed/monstrinho-full.webp
processed/grupo.webp           imagem do grupo (Aventuras)
```

Os arquivos UUID/Gemini na raiz de `src/assets/characters/` são o material
original de trabalho. Eles **não entram no build** e não são carregados pelo
app. Não é preciso apagá-los; mantenha-os como fonte.

### Como trocar uma arte

1. Substitua o arquivo correspondente em `src/assets/characters/processed/`.
2. Use exatamente o mesmo nome (`<id>.webp`, `<id>-full.webp` ou `grupo.webp`).
3. Prefira WebP com fundo transparente, rosto centralizado e pelo menos
   512 × 512 no busto e 768 × 1024 no corpo inteiro.
4. Rode `npm run build`; nenhuma alteração de código é necessária — o app
   descobre os arquivos automaticamente em tempo de build.

Se uma imagem nova for adicionada com outro nome, ela não será encontrada.
Se um personagem ficar sem busto, o app usa um emoji de reserva.

### Ilustrações e músicas

Todo o restante é desenhado com emoji, CSS e SVG (formas, cenários, objetos e
conquistas). As melodias são tradicionais de domínio público ou originais do
projeto, sintetizadas pelo Web Audio; não há gravações protegidas.

## Áudio e voz

- A voz usa a API `speechSynthesis` do navegador, em pt-BR quando disponível.
- O app escolhe automaticamente a voz mais adequada do aparelho: prioriza
  português do Brasil, vozes locais (que funcionam offline) e timbres mais
  naturais. A voz "Maria" do Windows é um exemplo de escolha automática.
- A narração usa um tom sem exagero e uma cadência levemente mais calma. Emojis
  e pontuação repetida são limpos antes da fala, para a leitura soar mais suave.
- Na área dos pais é possível escolher outra voz instalada no aparelho e testar
  na hora. A preferência fica guardada; se a voz sumir do sistema, o app volta
  sozinho para a melhor voz automática.
- Vozes marcadas como **online** (por exemplo, as "Natural" do Microsoft Edge)
  podem soar melhores, mas precisam de internet. O app não tem servidor de voz:
  a síntese é feita pelo navegador e pelo sistema do aparelho.
- As vozes femininas do Google em português (por exemplo, "Google português do
  Brasil") aparecem no seletor quando o navegador as oferece, com o rótulo
  "feminina · online". Elas também precisam de internet; a voz automática
  continua priorizando as vozes locais e offline.
- O app continua verificando a lista de vozes por alguns segundos, porque o
  Chrome pode carregar as vozes do Google depois das vozes locais.
- Os efeitos, notas e melodias usam Web Audio API.
- O serviço central de áudio interrompe a fala anterior e impede sobreposição.
  Trocar a voz ou a velocidade também interrompe a fala em andamento.
- Navegadores sem voz ou sem áudio continuam funcionando com instruções visuais.
- O botão de alto-falante liga/desliga som e voz; a preferência fica guardada.
- O primeiro toque da criança libera o áudio, conforme a regra dos navegadores.

Para a voz soar ainda mais natural, instale vozes neurais no sistema ou abra o
app no Microsoft Edge, onde as vozes naturais pt-BR costumam estar disponíveis.

### Voz neural Cadu (opcional)

- A voz **Cadu** (`pt_BR-cadu-medium`, do projeto Piper) é sintetizada dentro do
  aparelho com Piper + ONNX Runtime em WebAssembly, em um Web Worker.
- O modelo (~63 MB) só é baixado quando um adulto toca em **Baixar voz**, na
  área dos pais. O download mostra progresso, pode ser cancelado e fica no
  Cache Storage do navegador.
- O motor WASM (~30 MB) acompanha a build em `public/piper` e é buscado na
  primeira utilização; o service worker o mantém para uso offline.
- Depois do download, a voz funciona **sem internet**. O texto é sintetizado no
  próprio aparelho e não é enviado para nenhum servidor. A voz também não usa
  conta, anúncio ou rastreamento.
- Se o modelo ainda não foi baixado, se o navegador não suporta WebAssembly ou
  se o motor falhar, o app usa automaticamente a voz do sistema. Nenhuma
  brincadeira fica sem narração por causa disso.
- Em **Remover**, o modelo é apagado do Cache Storage e a seleção volta para a
  voz automática. O motor que acompanha o app não é afetado.
- Em navegadores sem `Worker`, `WebAssembly`, `caches` ou contexto seguro
  (HTTPS/localhost), a opção aparece como indisponível.

Atribuição: modelo Cadu de
[rhasspy/piper-voices](https://huggingface.co/rhasspy/piper-voices), licença MIT;
dataset de voz CC0. Piper e `@diffusionstudio/piper-wasm`: MIT. ONNX Runtime:
MIT. Os avisos ficam em `public/piper/LEIA-ME.txt`.

Para publicar, rode `npm run build` e envie a pasta `dist/` inteira: além do app,
ela contém o motor em `dist/piper/`. Os binários não são versionados; o script
`sync-piper-runtime.mjs` os recria a partir de `node_modules` antes do dev/build.

## Progresso, privacidade e pais

Todo o progresso fica em um único objeto versionado no `localStorage`, atrás de
`src/services/progress/progressService.js`. Dados inválidos são descartados ao
carregar. Não há conta, servidor, anúncio, analytics ou dado pessoal.

A área `/pais` exige segurar o botão por 3 segundos e resolver uma soma simples.
Nela é possível:

- ver estrelas, mundos, animais, desenhos e conquistas;
- ligar/desligar a voz, escolher a voz da narração e ajustar a velocidade;
- baixar, testar ou remover a voz neural Cadu;
- escolher limite de sessão (10, 20, 30 ou 45 minutos, ou sem limite);
- testar voz e som;
- apagar o progresso mantendo ou não os ajustes.

Depois do limite, a tela “Hora de descansar” cobre o app. Ela não tem botão
infantil de fuga: apenas o portão dos adultos libera mais tempo. O acesso de
adulto vale para a aba atual e é apagado ao sair da área dos pais.

## PWA e offline

- `public/manifest.webmanifest`: nome, cores, ícones e modo standalone.
- `public/sw.js`: rede-primeiro para navegação e cache-primeiro para assets.
- O service worker é registrado apenas em produção (`import.meta.env.PROD`) e
  em `http://`/`https://`; no HTML único aberto por `file://` ele não é usado.
- A primeira visita precisa ser online. Ao terminar de carregar, o app envia
  para o service worker os arquivos que já baixou (JS, CSS, fontes e imagens da
  tela inicial), então o app abre offline mesmo sem uma segunda visita online.
- Depois disso, cada novo asset visitado também entra no cache automaticamente.
- A voz Cadu usa dois caches separados: `mundinho-voz-cadu-v1` (modelo baixado
  e apagado em **Remover**) e o cache do app (motor em `piper/`, guardado só
  depois que a voz é usada pela primeira vez).
- Para instalar, use o menu do navegador (“Instalar aplicativo” / “Adicionar à
  tela de início”).
- Ao publicar uma nova versão com mudanças de assets, incremente
  `CACHE_NAME` em `public/sw.js` para forçar a atualização do cache.
- A build usa `base: './'`, então funciona em subpastas de hospedagem estática.

## Assets externos pendentes

Não há personagem pendente: as 7 artes e a imagem do grupo já estão integradas.

O único material opcional são os **sons reais dos animais**. Sem eles, o app
fala a onomatopeia com a voz do dispositivo, sem quebrar nenhuma brincadeira.
Para adicionar, coloque arquivos em `src/assets/sounds/animals/` com estes nomes:

```text
cachorro.mp3   gato.mp3     leao.mp3     elefante.mp3   macaco.mp3
vaca.mp3       pato.mp3     sapo.mp3     cavalo.mp3     galinha.mp3
```

Também são aceitos `.ogg`, `.wav` e `.m4a`. O arquivo é detectado
automaticamente; não é preciso mexer no código.

## Verificação feita

- `npm test`: 12 arquivos, 75 testes passando.
- `npm run build`: 1701 módulos transformados; build concluída em `dist/`. Os
  PNGs originais e os WebPs UUID não são incluídos; `dist/piper/` leva o motor
  WASM (~30 MB).
- `npm run build:portable`: HTML único gerado em `dist-portable/index.html`.
- APK Android 1.1.0 gerado e validado: HTML novo embutido, 5 brincadeiras
  presentes, versionCode 2, assinatura V2, 1,47 MB, Android 6.0+ e voz nativa
  em português.
- Navegação e fluxos testados no navegador: Início, Mundos, Cores, Números,
  Letras, Leitura, Animais, Formas, Memória, Pintura, Música, as 6 Aventuras,
  Recompensas e Pais.
- Três aventuras novas testadas na build de produção, com acerto, erro, dica no
  segundo erro, estrela, troca de rodada e celebração: “A ponte das cores”,
  “O foguete das formas” e “O piquenique contado”. O menu mostra 6 cartões em
  grade, com o selo “Já vivida” depois da conclusão; sem erros no console.
- Mundo da Leitura testado na build de produção: menu com 5 brincadeiras,
  “Monte a frase”, “Leia e adivinhe”, “Rimas divertidas”, “Ache a palavra” e
  “Leia comigo” (páginas, pergunta final e celebração), com acerto, dica,
  estrela, troca de rodada e feedback; sem erros no console.
- Layout do Mundo da Leitura e das três aventuras novas conferido em 1920×1080,
  390×844 e 320×568, sem rolagem horizontal.
- Navegação por setas do teclado verificada no Mundo da Leitura, na grade 3×3
  de Mundos e nas aventuras novas; o foco avança entre os botões visíveis e a
  página não rola na horizontal.
- Voz automática, escolha de voz, "Testar voz" e cadência suave verificados no
  navegador; a preferência de voz fica salva e volta à automática se a voz
  escolhida não existir.
- Vozes do Google: o grupo "Google · vozes femininas" e o rótulo
  "Google (Brasil) · feminina · online" foram verificados no navegador com uma
  voz simulada; a lista se atualiza sozinha quando o navegador entrega as vozes
  do Google depois das locais.
- HTML único verificado no Chrome e no Edge abrindo
  `dist-portable/index.html` por `file://`: Início e Área dos pais renderizam
  sem servidor, sem requisições externas e sem erros no console; o Cadu não
  aparece e o grupo de vozes do Google continua disponível.
- Voz Cadu verificada em dev e na build de produção: download do modelo com
  progresso, seleção em "Usar esta voz", síntese de WAV mono 22.050 Hz (4,7 s,
  pico 0,9) e reprodução; repetida com o servidor parado, usando o cache do
  service worker. A preferência e o cache do modelo sobrevivem ao recarregar.
- Portão dos pais, bloqueio de sessão, liberação por adulto, salvamento de
  desenho, medalha final e layout em 390 px e 320 px verificados.
- PWA de produção verificada online e offline com o service worker ativo,
  inclusive abrindo offline logo após a primeira visita.
