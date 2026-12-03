# Guia do projeto — Arbo

(Salve como `CLAUDE.md` na raiz do projeto se você usa o Claude Code, ou como `AGENTS.md` se usa o Codex, o Cursor ou outro agente. O conteúdo é o mesmo.)

Landing page de lançamento da Arbo, uma torre residencial fictícia em São Paulo (vinte andares, um apartamento por andar). Vite sem framework, GSAP (ScrollTrigger), Lenis e Three.js. **O prédio é a interface:** a primeira tela é a torre à noite; cada andar acende no hover e, no clique, vira a maquete 3D do apartamento, de onde a câmera mergulha em cada cômodo até a foto. Abaixo do explorador, uma página de lançamento clara e calma. A régua é site de premiação: se uma transição parece "ok", ainda não está pronta.

## Arquitetura
- **O explorador** (`src/motion/explorador/index.js`) tem três estados no mesmo palco: `fachada`, `planta` e `galeria` (`data-estado` na seção). Cada transição é um evento com tempo fixo, com a página travada (`html.travado`, Lenis parado); nada segue o scroll.
  - `fachada.js`: o passe base no `<img>`, o recorte do passe aceso por andar (a máscara sai do mapa de IDs `public/img/hero/ids-*.png`: R = andar, G = 0, B = 255), o contorno, o card com fio e os números. O hit-test é um acesso direto a um `Uint8Array` do tamanho da imagem.
  - `zoom.js`: o zoom do clique, pintado num canvas quadro a quadro com a **placa** (a região da torre renderizada 2×, 4× e 8× com a mesma câmera, em faixas: `public/img/placa/`, descritas no `assets.json`). Em canvas, e não em CSS, porque um bloco com `will-change: transform` é rasterizado uma vez e o `scale()` estica a textura.
  - `maquete3d.js`: o `.glb` assado no Blender, ao vivo no Three.js, com material sem luz (o atlas já traz a luz do Cycles no tom AgX). A câmera é a do Blender (lente, sensor de 36 mm, shift) e as poses vêm de `public/modelos/<tipologia>.json`. Importado sob demanda: o Three não entra no carregamento inicial.
  - `planta.js` (o corte, os pontos dos cômodos de `public/img/hotspots.json` e o card), `galeria.js` (duas `<img>` que se alternam para o dissolve) e `enquadra.js` (as contas de enquadramento: cada camada é um bloco do tamanho natural da imagem com uma transformação única `{x, y, s}`, e tudo dentro dele fica alinhado pixel a pixel).
- **Dados** em `src/data/unidades.js`: o prédio (`PREDIO`: primeiro e último andar, o andar de exemplo, o do voo, a régua dos números), a tipologia de cada andar, o status, as tipologias (preços: o 2º parte de R$ 9,4 mi e cada andar acima vale ~1,2% mais), cômodos e textos. Com `unidades` numa tipologia, cada andar tem várias unidades: o card do andar mostra o resumo e a planta lista as unidades.
- **O resto da página** são `<section>` comuns; `src/motion/revela.js` faz as entradas (`data-revela="y:40,dur:0.8,atraso:0.1"` no próprio HTML), `nav.js` as âncoras e a nav clara, `contato.js` o formulário sem backend (simula o envio; para ligar num serviço real, troque o `setTimeout` por um `fetch`).
- **Reservas** já no código: sem placa, o zoom pinta o hero (fica macio); sem o vídeo, a cobertura usa o mergulho; sem WebGL, com movimento reduzido ou com o `.glb` ausente, a planta é a imagem fixa do corte inclinada em CSS 3D.
- `fonte/` não entra no site: são os scripts que refazem o prédio (ver "Personalizar").

## Design system
- Tokens em `src/styles/tokens.css`, nunca cores soltas no CSS das seções.
  - A noite: `--ardosia #0f1620`, `--ardosia-2 #1a2430`, `--ardosia-3 #243140`, `--breu #070b11`.
  - Luz e materiais: `--luz #f3c98b`, `--oliva #6f7350`, `--travertino #d9cbb4`, `--areia #e2cfa8`, `--creme #f1ece3`, `--papel #efe9df`.
  - A marca nas seções claras: `--branco`, `--musgo #4c5b34` (botões e logo), `--tinta #12150f`.
  - Vidro escuro `--vidro rgba(12,18,26,.84)`, fios `--fio` e `--fio-forte`.
- **Tipos:** Instrument Serif 400 e itálico (títulos, números, a marca; o itálico marca a palavra que importa: "*um apartamento* em cada") e Inter 400/500/600 (o resto). Só os subconjuntos latin e latin-ext (`src/styles/fonts.css`).
- Escuro no explorador, claro na página. Botões em pílula: creme, musgo, vidro, fio.

## Regras de motion
- Curvas: `--ease cubic-bezier(0.22,1,0.36,1)` e `--ease-io cubic-bezier(0.65,0,0.35,1)`; no JS, as do GSAP (`power2`, `power3`).
- **Nada corta:** cada passo dissolve no seguinte no mesmo lugar da tela (a laje sobre a laje, a maquete na foto, o último quadro do vídeo na maquete).
- O mergulho no cômodo termina exatamente no olhar da foto: a câmera da foto e a do `.json` são a mesma.
- Sem `filter: blur` animado em área grande, sem clarão.
- `prefers-reduced-motion`: só fades, planta fixa, sem vídeo.

## Como checar
1. `npm run dev` (porta 5197); olhar a 1456 × 840 e a 390 × 844, no Chrome e no Safari.
2. Recarregar: a abertura escura some e a fachada recua do zoom leve do hall.
3. Passar o mouse pelos andares: só o andar sob o cursor acende, o contorno não vaza, o card segue com o fio. No celular: o primeiro toque mostra o card, o segundo abre.
4. Clicar no 14º: o zoom fica nítido até perto, a laje dissolve na maquete na mesma posição, a câmera sobe até o corte e o card entra. Arrastar a maquete.
5. "Ver fotos" e cada aba: o mergulho termina no olhar da foto. Voltar à planta e à fachada.
6. Clicar no 21º: o vídeo sai do quadro do hero e dissolve na maquete sem teto, sem salto.
7. "Ver em 3D" das seções do apartamento e da cobertura abre o explorador na planta; os links da nav fecham o explorador antes de rolar.
8. Movimento reduzido; console sem erros; `npm run build` passa.

## Personalizar

O site chega como a demo da Arbo, um empreendimento inventado. Esta seção vale sempre que a pessoa pedir uma mudança, hoje ou daqui a meses: trocar a marca, um texto, um preço, uma imagem, o prédio, ou levar uma peça para outro site.

### Antes de mexer
- Se ainda não sabe o objetivo, pergunte qual destes é (em linguagem simples):
  1. **Ver a demo funcionando** como está, para trocar depois.
  2. **O site do meu empreendimento**, com esta estrutura e estas animações.
  3. **Só algumas peças** (o explorador da fachada, a planta com os cômodos, a galeria) para um site que já existe.
- Para o caminho 2, peça numa mensagem só o que ainda não sabe: nome, endereço, andares (do primeiro ao último com apartamentos) e unidades por andar, tipologias (área, suítes, vagas, preço ou "sob consulta"), status, incorporadora, arquitetura, entrega, contato e **o material que já tem** (a imagem da fachada, a planta humanizada de cada tipologia, fotos ou renders do decorado e das áreas comuns, logo). O que faltar fica `[preencher]`.
- Para o caminho 3, pergunte quais peças e onde fica o site de destino. Leia o código do destino antes: se for React, Next ou outro framework, adapte os módulos de `src/motion/explorador/` em vez de colar o HTML desta página.
- Diga com clareza: **as imagens do site (a fachada, a maquete do apartamento, as fotos) mostram o prédio da demo.** Não se edita o prédio da Arbo até virar o da pessoa. As imagens novas saem do material dela, refeitas num gerador de imagem (ChatGPT) com a Arbo de referência, uma por vez, com você dizendo o que anexar e o que escrever (`arquivos/ia/LEIA.md`). Ninguém precisa de 3D. A maquete 3D que gira e o voo da cobertura são opcionais (ver "3D, opcional").

### O que muda e onde
| o quê | onde | como |
|---|---|---|
| Nome, endereço, textos, títulos, ficha, rodapé, telefone, aviso legal | `index.html` (o `<title>` e a `description` também) | texto; o que a pessoa não informou fica `[preencher]` |
| Andares do prédio, tipologia de cada andar, várias unidades por andar | `src/data/unidades.js`: `PREDIO`, `tipologiaDoAndar`, `unidades` na tipologia | texto (ver "O prédio dela") |
| Preço, status, área, suítes, vagas, texto e cômodos de cada tipologia | `src/data/unidades.js` (`STATUS_ANDAR` ou `STATUS_UNIDADE`, `TIPOLOGIAS`); os números das seções no `index.html` | texto |
| Cores e tipos | `src/styles/tokens.css` e `src/styles/fonts.css` | texto |
| Formulário de contato | `src/motion/contato.js` (troque o `setTimeout` por um `fetch` para o serviço da pessoa) | código |
| Fachada do hero e o hover por andar | `public/img/hero/` (base, acesa, ids, `andares.json`) | `npm run prepara -- fachada`, `npm run marcador`, `npm run otimiza` |
| A planta de cada tipologia e os pontos dos cômodos | `public/img/<tipologia>/corte-*.webp`, `public/img/hotspots.json` | `npm run prepara -- corte`, `npm run marcador`, `npm run otimiza` |
| Fotos dos cômodos | `public/img/<tipologia>/<comodo>-1672|960.webp` | `npm run prepara -- foto`, `npm run otimiza` |
| Áreas comuns e a fachada de perto | `public/img/lazer/*`, `public/img/predio/fachada-*` | `npm run prepara -- lazer` / `destaque`, `npm run otimiza` |
| Torre em alta do zoom, maquete 3D, voo da cobertura | `public/img/placa/`, `public/modelos/*.glb`, `public/video/` | só com 3D (opcional); o `prepara` tira os da Arbo quando a fachada ou a planta mudam |
| Tirar uma seção da página | o HTML dela e o import do CSS em `src/main.js` | código |

As ferramentas de `fonte/` pedem o `sharp`, instalado uma vez quando forem usadas: `npm i -D -E sharp@0.35.5`.

### O prédio dela (`src/data/unidades.js`)
- `PREDIO.primeiro` e `PREDIO.ultimo`: o primeiro e o último andar com apartamentos (os números que o marcador pinta no mapa). `PREDIO.exemplo`: um andar do meio, que os botões "Ver em 3D" das seções abrem. `PREDIO.voo`: o andar do voo da cobertura, ou `null` sem voo. `PREDIO.regua`: `[primeiro, ultimo]` num prédio regular.
- `tipologiaDoAndar(andar)`: qual tipologia cada andar mostra (a cobertura no último, um garden no primeiro...). Cada tipologia nova é uma entrada em `TIPOLOGIAS` com a sua planta (`corte.img: '/img/<tipologia>/corte'`, `corte.fundo` com a cor que o `prepara` imprime) e os seus cômodos.
- **Várias unidades por andar:** ponha a lista `unidades` na tipologia, uma linha por final (`{ final: '01', area: 112, dormitorios: 3, suites: 1, vagas: 2, preco: (andar) => 0.98 * 1.01 ** (andar - 1) }`), e o status por apartamento em `STATUS_UNIDADE` (`{ 1401: 'vendido' }`). O hover mostra "4 unidades · 2 disponíveis" e "a partir de R$ ..."; a planta é a do pavimento e o card dela lista as unidades com área, status e preço. Ajuste `titulo`, `numeros` e `texto` da tipologia para falar do andar ("14º pavimento", "4 unidades", "84–112 m²"); `area`, `suites`, `vagas` e `resumo` da tipologia deixam de aparecer. Os `comodos` são os do decorado: uma unidade do pavimento (normalmente a maior), com as fotos dela e os pontos marcados nela na planta; diga isso no texto ("Fotos do final 01").
- Preço em milhões (`10.8` vira "R$ 10,8 mi", `1.05` vira "R$ 1,05 mi", `0.85` vira "R$ 850 mil") ou um texto ("Sob consulta").
- Mudou o prédio: troque também os textos do `index.html` ("Vinte andares, *um apartamento* em cada." vira o que vale para o dela) e os botões "Ver em 3D" (`data-explorar="14"` e `"21"`), que abrem um andar: aponte para andares que existem. Sem cobertura: tire a seção "A cobertura", os links dela na nav e no rodapé, a opção dela no formulário de contato, a entrada `cobertura` de `TIPOLOGIAS` e as imagens em `public/img/cobertura/`, e ponha `PREDIO.voo: null`.
- **Faça os andares junto com a fachada.** Enquanto a fachada é a da Arbo, o mapa pinta os andares 2 a 21: com outro `PREDIO`, o hover acende faixas que não são do prédio dela. Troque `PREDIO` e rode o marcador na mesma etapa, ou avise que o hover está provisório até lá.
- Sem a maquete 3D (o caminho sem 3D), troque o rótulo dos botões "Ver em 3D" por "Ver a planta".
- Prédio largo (mais largo que alto): no celular a fachada aparece de perto e as pontas saem da tela; os andares acendem e abrem iguais. É o esperado, não precisa de imagem própria.

### As imagens do empreendimento (o caminho sem 3D)
Siga `arquivos/ia/LEIA.md`, uma peça por vez: o que a pessoa anexa no gerador, o texto pronto (preencha os [colchetes] com os dados dela), onde ela salva, o que conferir e o comando que você roda depois. Em resumo:
1. **Fachada:** a imagem dela vira a fachada na hora azul, em 16:9. `npm run prepara -- fachada entrada/fachada.png` corta, ajusta e cria a versão acesa (a luz dos apartamentos, em código, alinhada pixel a pixel). `npm run marcador` (deixe rodando em segundo plano) abre a página em que a pessoa arrasta os quatro cantos dos andares (cada linha no meio de uma laje; a cobertura e o garden contam como andar) e salva; o mapa sai sem antisserrilhado e o `andares.json` leva a posição da torre e do hall (o enquadramento e a abertura se ajustam sozinhos). Confira em `fonte/render/hero/conferencia.jpg` se cada faixa cobre um andar.
2. **Planta:** a planta humanizada dela vira a maquete cortada, em fundo liso escuro. `npm run prepara -- corte <tipologia> ...`, a cor do fundo em `corte.fundo`, e no marcador a pessoa ajusta a área da maquete e clica em cada cômodo.
3. **Fotos dos cômodos, áreas comuns, fachada de perto:** do decorado dela ou geradas a partir da maquete; `npm run prepara -- foto | lazer | destaque`.
4. `npm run otimiza` e "Como checar".

Render ou foto que a pessoa já tem, no formato e no clima certos, entra direto no `prepara`, sem passar pelo gerador. Diga que o gerador aproxima o prédio e a planta (as imagens são "meramente ilustrativas", como as de todo lançamento) e que a conta gratuita do ChatGPT basta: o mínimo são a fachada e a maquete de cada tipologia; fotos que ela já tem entram direto e o resto se gera aos poucos (a ordem está em `arquivos/ia/LEIA.md`). No limite do dia, o Gemini gratuito aceita o mesmo texto.

Peça que ainda não chegou fica a da demo, e o explorador segue funcionando: dá para trocar os dados hoje e as imagens aos poucos. Mas não publique o site com uma mistura (a fachada nova e a maquete da Arbo): o que ainda é da demo entra na lista do fim.

### 3D, opcional
Só se a pessoa pedir a maquete que gira com o mouse, a torre nítida no zoom ou o voo até a cobertura. Sem eles o site é completo: a planta é a imagem fixa (o andar aproxima, dissolve na maquete e cada cômodo abre a foto), o zoom pinta a fachada e a cobertura abre com o mesmo mergulho dos outros andares.
- **No Blender**, como a demo foi feita: `fonte/LEIA.md`, passo a passo. Diga antes, sem rodeio: precisa do **Blender 5.2 LTS** (gratuito) e do **modelo 3D do prédio** (o do arquiteto, em FBX, OBJ, glTF ou IFC, ou modelado), e **renderizar é pesado: o conjunto leva horas, e num notebook sem placa de vídeo pode passar de um dia** (a conta: o primeiro passe do hero vezes uns 100). Os renders rodam no computador dela: avise o tempo do teste com poucas amostras e a estimativa do definitivo antes de começar.
- **Em código, no Three.js**, sem Blender (trabalho longo da IA; o resultado tem cara de maquete de arquiteto, mais simples que a da demo): um script Node com o `three` monta o apartamento a partir da planta (paredes extrudadas das medidas da planta, piso, portas e janelas como vãos, móveis em volumes simples), assa a luz nas cores dos vértices (um sol de fim de tarde e uma oclusão aproximada) e exporta `public/modelos/<tipologia>-2048.glb` e `-4096.glb` com o `GLTFExporter`. O `maquete3d.js` já desenha malhas com cor por vértice sem luz (`MeshBasicMaterial` com `vertexColors`). Junto vai o `public/modelos/<tipologia>.json` no formato do da Arbo: `quadro`, `sensor`, `caixa` (os limites do apartamento em metros), as poses `frente` e `corte` e uma por cômodo em `comodos` (`loc`, `alvo`, `lente`, `sx`, `sy`, com y para cima) e os `hotspots` em 3D. A imagem do corte (`corte.png`) e as fotos dos cômodos saem desse mesmo modelo e das mesmas câmeras (render no navegador headless, refeito como foto no gerador), senão o dissolve entre a maquete e a imagem salta.

### Regras ao trocar
- As regras de motion continuam valendo: nada corta, tudo por tempo.
- Com a planta fixa (sem `.glb`), a foto de cada cômodo não precisa sair de um ângulo exato: a imagem do corte aproxima do ponto do cômodo e dissolve na foto. Com a maquete 3D, a foto tem de bater com a câmera daquele cômodo no `.json`, senão o fim do mergulho salta.
- Fachada e planta novas tiram do site o que mostrava o prédio da Arbo (a torre em alta, o voo, a maquete 3D): o `prepara` move para `fonte/demo/`. Não traga de volta.
- O mapa dos andares não pode ter borda suavizada nem cor fora do código: faça sempre pelo marcador (ou pelo Blender), nunca num editor de imagem com pincel.
- Texto descritivo que a pessoa não deu (a arquitetura, os acabamentos, o bairro) pode entrar plausível, avisado como provisório. Fato nunca: nada de preço, área, número de registro de incorporação, CRECI ou depoimento inventado como se fosse do empreendimento: o que a pessoa não informou fica `[preencher]` e entra na lista do fim. O aviso "Imagens meramente ilustrativas" e o número do memorial de incorporação são obrigatórios num lançamento real: peça o número à pessoa.
- Depois de cada troca, rode o "Como checar" de novo nos trechos que mudaram, e no fim liste para a pessoa o que ainda é da demo (imagens, textos, o prédio) e o que falta ela mandar.
