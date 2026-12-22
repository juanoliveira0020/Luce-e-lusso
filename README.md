<div align="center">

# LUCE E LUSSO

**La luce che diventa eterna.**

Uma boutique de alta joalheria para a web, com joias em 3D real, prova virtual e cinco temas.

![React](https://img.shields.io/badge/React-18-1f1d1a?style=flat-square&logo=react&logoColor=B69A65)
![TypeScript](https://img.shields.io/badge/TypeScript-5-1f1d1a?style=flat-square&logo=typescript&logoColor=B69A65)
![Vite](https://img.shields.io/badge/Vite-5-1f1d1a?style=flat-square&logo=vite&logoColor=B69A65)
![WebGL2](https://img.shields.io/badge/WebGL2-3D_próprio-1f1d1a?style=flat-square&logo=webgl&logoColor=B69A65)
![GitHub Pages](https://img.shields.io/badge/GitHub_Pages-pronto-1f1d1a?style=flat-square&logo=github&logoColor=B69A65)

<br />

<img src="docs/screens/home.webp" alt="Página inicial com anel em 3D no tema Pearl White" width="100%" />

</div>

---

## O projeto

**LUCE E LUSSO** significa "luz e luxo" em italiano. É um site institucional e e-commerce de uma joalheria fictícia, criado para parecer a presença online de uma grande maison, e não um template de loja virtual.

A ideia central é que o cliente possa **ver a joia de verdade antes de decidir**. Por isso cada peça existe como um modelo 3D que se gira, se aproxima e se experimenta, e não como uma foto com um botão "3D" por cima.

> **Projeto demonstrativo.** Produtos, fotos e modelos são de exemplo. Cadastro, login, frete e pagamento são simulados e ficam só no navegador. Nenhuma cobrança real é feita.

---

## Direção de arte

A primeira impressão é a de uma boutique clara, silenciosa e iluminada, não a de uma loja escura com dourado em excesso.

- **Pearl White como tema padrão.** Branco pérola, champagne e um dourado discreto (`#B69A65`), com texto em preto suave.
- **Duas famílias tipográficas.** Cardo, uma serifada editorial para títulos, e Montserrat, uma sans-serif limpa para textos, botões e dados técnicos.
- **Composição editorial.** Fotografias grandes, espaçamento generoso, títulos em italiano e destaques em itálico dourado.
- **Identidade própria.** O logotipo tipográfico traz um símbolo de estrela de quatro pontas, que lembra o brilho de uma lapidação, e uma abertura discreta com a luz dourada atravessando o nome.
- **Bonito parado.** A composição, as cores e a tipografia sustentam o visual mesmo com todas as animações desligadas.

<table>
  <tr>
    <td width="50%"><img src="docs/screens/menu.webp" alt="Menu expansível com as coleções" /><br /><sub>Menu expansível com as quatro coleções</sub></td>
    <td width="50%"><img src="docs/screens/colecoes.webp" alt="Página de coleções" /><br /><sub>Coleções em composição editorial</sub></td>
  </tr>
</table>

### Cinco temas

O visitante escolhe o clima da boutique. A troca é suave, não recarrega a página e fica lembrada nas próximas visitas.

| Tema | Atmosfera |
|---|---|
| **Pearl White** | Branco pérola, champagne e dourado. O tema original e mais refinado. |
| **Ivory Luxury** | Marfim, bege e ouro envelhecido. |
| **Champagne** | Tons champagne e creme com dourado. |
| **Midnight Luxury** | Preto profundo e dourado, para quem prefere um ambiente noturno. |
| **Rose Elegance** | Rosé suave, branco e dourado. |

<table>
  <tr>
    <td width="50%"><img src="docs/screens/tema-ivory.webp" alt="Tema Ivory Luxury" /><br /><sub>Ivory Luxury</sub></td>
    <td width="50%"><img src="docs/screens/tema-champagne.webp" alt="Tema Champagne" /><br /><sub>Champagne</sub></td>
  </tr>
  <tr>
    <td width="50%"><img src="docs/screens/tema-midnight.webp" alt="Tema Midnight Luxury" /><br /><sub>Midnight Luxury</sub></td>
    <td width="50%"><img src="docs/screens/tema-rose.webp" alt="Tema Rose Elegance" /><br /><sub>Rose Elegance</sub></td>
  </tr>
</table>

Os temas são feitos com variáveis CSS e mudam tudo de uma vez: fundo, menu, cartões, botões, textos, carrinho, páginas de produto e até a iluminação dos visualizadores 3D.

---

## As joias em 3D

### Um motor feito para joalheria

Em vez de usar uma biblioteca 3D genérica, o projeto tem um **motor WebGL2 próprio**, pensado para o que importa em joias: brilho de metal e fogo de pedra.

- **Gemas com física.** Dentro de cada pedra, o shader acompanha o caminho da luz pelas facetas da lapidação, com reflexões internas, **dispersão** (o "fogo" colorido do diamante) e **absorção** da cor de esmeraldas, safiras e rubis. Em aparelhos mais fracos, o número de reflexões cai automaticamente para manter a fluidez.
- **Metais reflexivos.** Ouro amarelo, ouro branco e ouro rosé refletem um estúdio de luz procedural, em acabamento polido ou acetinado.
- **Lapidações reais.** Brilhante, oval, pera e esmeralda, com garras, aros cravejados e correntes.
- **Sombra suave** sob cada peça, para que ela pareça apoiada em uma superfície.

### O visualizador

<table>
  <tr>
    <td width="50%"><img src="docs/screens/produto.webp" alt="Página de produto com fotografias" /><br /><sub>Página da peça: fotografias, metal, aro e guia de tamanhos</sub></td>
    <td width="50%"><img src="docs/screens/produto-3d.webp" alt="Visualizador 3D de um solitário" /><br /><sub>Explorar em 3D: gire, aproxime, troque metal e pedra</sub></td>
  </tr>
</table>



Na página de cada peça o cliente pode:

- girar a joia em 360 graus e aproximar para observar a lapidação;
- trocar o metal e a pedra, quando a peça oferece variações;
- mudar a iluminação entre ambientes de estúdio;
- alternar entre fotografias, 3D e prova sem sair da página.

Os modelos seguem o formato **GLB** e são carregados só quando o visitante abre o 3D, para não pesar na primeira visita.

---

## Experimentar a joia

### No manequim 3D

Cada categoria tem sua própria prova, com a peça posicionada e dimensionada de forma coerente:

- **Colares** em três comprimentos (40, 45 e 52 cm), vistos de frente e de lado no busto.
- **Anéis** em qualquer dedo da mão, com o tamanho escolhido pelo **aro brasileiro**. O diâmetro do anel muda de acordo com o aro.
- **Pulseiras** no pulso, com ajuste visual de tamanho.
- **Brincos** nas orelhas, em vista frontal e lateral.

O cliente ainda pode mudar o tom de pele do manequim e a vista (frente, três quartos e perfil).

<table>
  <tr>
    <td width="50%"><img src="docs/screens/prova-colar.webp" alt="Colar no busto 3D" /><br /><sub>Colar no busto</sub></td>
    <td width="50%"><img src="docs/screens/prova-anel.webp" alt="Anel na mão 3D" /><br /><sub>Anel na mão, por aro</sub></td>
  </tr>
</table>

### Em mim: câmera ou foto

No modo **espelho**, a peça aparece sobre a câmera ou sobre uma foto enviada pelo cliente. O posicionamento é manual: o cliente arrasta a peça, e com dois dedos redimensiona e gira, ou usa os controles de tamanho, rotação e inclinação. Há troca entre câmera frontal e traseira, e depois é possível salvar a imagem em PNG.

> A "realidade aumentada" desta versão é esse espelho com ajuste manual. Os navegadores ainda não rastreiam dedos e orelhas por conta própria, então o projeto não promete um rastreamento automático que não existe.

---

## Catálogo

Quinze peças em quatro coleções, todas com modelo 3D e fotografias próprias. Nenhuma foto é reaproveitada em outro produto.

| Categoria | Peças |
|---|---|
| Anéis | Solitario Aurora, Eternità, Smeraldo Regale, Rosa Divina |
| Colares | Rivière di Luce, Catena Milano, Goccia di Zaffiro |
| Pingentes | Stella di Luce, Lacrima di Rubino |
| Pulseiras | Tennis Eterno, Bracciale Onda, Intreccio Rosa |
| Brincos | Punto Luce, Gocce di Smeraldo, Cerchi Brera |

### Catálogo na prática

<img src="docs/screens/catalogo.webp" alt="Catálogo com filtros" width="100%" />

### Coleções

Cada coleção tem uma identidade e uma narrativa, apresentadas como uma campanha publicitária, com fotos grandes e composição assimétrica:

- **Aurora**, a primeira luz.
- **Eterna**, o que permanece.
- **Giardino di Notte**, o jardim depois do sol.
- **Rosa di Milano**, delicadeza urbana.

### Fotografias de estúdio

As imagens foram produzidas por **path tracing** a partir dos próprios modelos 3D, com luz de estúdio, pedestais, mármore e sombras de janela. Assim a foto e o 3D de cada peça são sempre fiéis uma à outra.

---

## A experiência de compra

Uma loja completa, do primeiro clique à confirmação do pedido:

- **Catálogo** com filtros por categoria, material, coleção e preço, e ordenação.
- **Cartões** com zoom suave na foto, reflexo de luz ao passar o cursor e acesso rápido a favoritos, 3D e detalhes.
- **Página da peça** com galeria, metal, aro, quantidade, guia de tamanhos, informações técnicas e peças relacionadas.
- **Favoritos** e **carrinho lateral** com quantidades e resumo.
- **Checkout em etapas**: identificação, entrega com frete simulado, pagamento e revisão, com um aviso claro de que o pedido é de demonstração.
- **Conta**: cadastro, login e histórico de pedidos.
- **Confirmação** com número do pedido e resumo.
- **Busca** em tela cheia pelas peças.

<table>
  <tr>
    <td width="50%"><img src="docs/screens/carrinho.webp" alt="Carrinho lateral" /><br /><sub>Carrinho lateral com aviso de loja demonstrativa</sub></td>
    <td width="50%"><img src="docs/screens/sobre.webp" alt="Página A Maison" /><br /><sub>A Maison: "Più che gioielli. Opere d'arte."</sub></td>
  </tr>
</table>

Tudo é salvo no navegador, para que o projeto funcione sem servidor.

---

## A Maison

A página institucional apresenta a marca com a frase **"Più che gioielli. Opere d'arte."** e conta como a LUCE E LUSSO transforma materiais preciosos em peças de expressão, identidade e eternidade, com fotografias editoriais e textos que se revelam aos poucos conforme a rolagem.

---

## Performance e acessibilidade

A qualidade visual não pode custar velocidade.

- Cerca de **70 KB gzip** de JavaScript inicial, com cada página carregada sob demanda.
- **Modelos 3D e fotos carregados sob demanda**, com cache pelo navegador.
- **Qualidade 3D adaptativa**: a resolução e o número de reflexões das gemas se ajustam ao aparelho, e a animação pausa quando o 3D sai da tela.
- **Fontes otimizadas** em subconjuntos leves.
- **Movimento reduzido**: quem prefere menos animação no sistema recebe um site mais calmo.
- **Teclado e leitores de tela**: foco visível, rótulos nos controles e link para pular ao conteúdo.
- **Mobile pensado à parte**: menu, filtros, carrinho, visualizadores e seletor de temas foram desenhados para telas pequenas, e não apenas adaptados do desktop.
- **3D leve no celular**: celulares e tablets usam uma versão econômica do 3D (menos reflexões internas, sem suavização extra, resolução limitada). A página abre primeiro com a fotografia e o 3D entra logo depois.
- **Proteção contra travamentos**: se o aparelho não suportar o 3D, ou se a aba for encerrada pelo sistema durante o carregamento, o site passa a abrir com fotografias e mostra um botão "Ativar 3D" para tentar de novo. Sem WebGL, tudo continua funcionando com fotografias.

<table>
  <tr>
    <td width="25%"><img src="docs/screens/m-home.webp" alt="Início no celular" /></td>
    <td width="25%"><img src="docs/screens/m-menu.webp" alt="Menu no celular" /></td>
    <td width="25%"><img src="docs/screens/m-catalogo.webp" alt="Catálogo no celular" /></td>
    <td width="25%"><img src="docs/screens/m-prova.webp" alt="Prova virtual no celular" /></td>
  </tr>
  <tr align="center">
    <td><sub>Início</sub></td>
    <td><sub>Menu</sub></td>
    <td><sub>Catálogo</sub></td>
    <td><sub>Prova virtual</sub></td>
  </tr>
</table>

---

## Tecnologias

| | |
|---|---|
| **Interface** | React 18 e TypeScript |
| **Build** | Vite |
| **3D** | WebGL2 com motor próprio e modelos GLB |
| **Estilo** | CSS com variáveis e temas |
| **Dados** | Arquivos separados para produtos e coleções, pensados para troca futura |
| **Publicação** | GitHub Pages, com rotas por hash e deploy automático por GitHub Actions |

---

## Limites desta versão

Para ser transparente sobre o que o projeto é e o que não é:

- **Motor 3D próprio.** O projeto não usa Three.js, React Three Fiber, GSAP nem Framer Motion. Isso mantém o pacote pequeno e dá controle total sobre a refração das gemas.
- **Modelos e fotos de demonstração.** Os modelos foram gerados por código e as fotos foram renderizadas a partir deles. Não são peças nem fotografias reais.
- **Manequim escultórico.** O busto e a mão são esculturas estilizadas, não humanos fotorrealistas.
- **Sem rastreamento de AR.** O modo "Em mim" depende de ajuste manual.
- **Loja simulada.** Cadastro, login, frete e pedidos ficam no `localStorage`. Para vender de verdade seriam necessários um servidor e um meio de pagamento.
- **Textos legais.** As páginas de privacidade e termos são modelos e precisam de revisão jurídica antes de qualquer uso comercial.

## Executar e publicar

<details>
<summary>Comandos e publicação no GitHub Pages</summary>

<br />

Requer Node 18 ou superior.

```bash
npm install
npm run dev        # http://localhost:5173/luce-e-lusso/
npm run build      # verifica os tipos e gera dist/
npm run preview    # serve o dist/ localmente
```

O projeto já tem `base: '/luce-e-lusso/'`, rotas por hash e o workflow `.github/workflows/deploy.yml`.

1. Crie um repositório público chamado `luce-e-lusso` e envie o código com `git push` na branch `main`.
2. Em **Settings → Pages → Build and deployment**, escolha **Source: GitHub Actions**.
3. A cada push na `main`, a aba **Actions** compila e publica o site em `https://SEU_USUARIO.github.io/luce-e-lusso/`.

Produtos em `src/data/products.ts`, coleções em `src/data/collections.ts`, fotos em `public/images/` e modelos em `public/models/`.

</details>

---

<div align="center">

**LUCE E LUSSO — L'ELEGANZA È ETERNA.**

</div>
