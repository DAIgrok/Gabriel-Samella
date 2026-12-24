# Prompt + instruções: site para a namorada

## Como usar (instruções)

1. **Preencha os campos entre [colchetes]** no prompt abaixo (nome, datas, textos, paleta). Se não souber algo ainda, deixe como está: a IA vai usar um texto de exemplo e você troca depois.
2. **Escolha onde gerar o site.** Funciona bem em ferramentas de IA que escrevem código: Cursor, Claude, v0, Lovable, Bolt ou aqui comigo.
3. **Cole o prompt inteiro** de uma vez.
4. **Coloque as fotos** na pasta `public/fotos/` com os nomes `01.jpg`, `02.jpg`... e a música em `public/musica.mp3`.
5. **Peça ajustes por cena**, um de cada vez. Exemplo: "Na cena 3, deixe as fotos maiores e a transição mais lenta." Pedidos pequenos e específicos dão resultados melhores do que "melhora tudo".
6. **Teste no celular dela** (provavelmente é onde ela vai abrir). Peça: "Revise tudo para celular, 375px de largura, com toque no lugar do cursor."
7. **Publique** na Vercel ou na Netlify (grátis). Se quiser, compre um domínio como `nomedela.com.br` no Registro.br.
8. **Entregue com contexto:** mande o link numa data especial, ou mostre pessoalmente com o som ligado.

---

## O PROMPT (copie daqui para baixo)

```
Você é um desenvolvedor front-end criativo, premiado no Awwwards, no estilo de estúdios de web imersiva como Samana Studio e de criadores como @srii_tech_. Crie um site-presente romântico, de uma página, para minha namorada. Ele precisa parecer VIVO, cinematográfico, elegante e atual, com pouquíssimo texto e nada desnecessário.

## Dados
- Nome dela: [NOME]
- Apelido (para easter egg): [APELIDO]
- Data em que começamos a namorar: [DD/MM/AAAA HH:MM]
- Momentos da linha do tempo (data + frase curta + foto):
  1. [DATA] — [FRASE] — fotos/01.jpg
  2. [DATA] — [FRASE] — fotos/02.jpg
  3. [DATA] — [FRASE] — fotos/03.jpg
  4. [DATA] — [FRASE] — fotos/04.jpg
  5. [DATA] — [FRASE] — fotos/05.jpg
- Texto da carta: [TEXTO DA CARTA]
- Pergunta/surpresa final: [EX.: "Quer jantar comigo sábado?"]
- Música: public/musica.mp3

## Stack
- Vite + React + TypeScript + Tailwind CSS
- GSAP + ScrollTrigger + SplitText para animações guiadas pelo scroll
- Lenis para scroll suave
- React Three Fiber + Drei para o 3D
- Motion (Framer Motion) para microinterações
- Código organizado: um componente por cena em src/scenes/

## Direção visual
Paleta escolhida: [ESCOLHA UMA]
- "Noite romântica": fundo #0B0A10, texto #EDE8E0, destaque dourado #E8C27A
- "Editorial creme": fundo #F5F0E8, texto #1A1414, destaque vinho #6B1E2E
- "Rosa moderno": fundo #FFF6F4, texto #141010, destaque #D9777F

Tipografia: títulos em "Instrument Serif" (use itálico em palavras-chave) e textos em "Inter". Títulos enormes com clamp(48px, 9vw, 160px), letter-spacing -0.03em, line-height 1. Muito espaço vazio. Uma frase por tela.
Textura: granulado de filme sutil (3–5% de opacidade) sobre toda a página.
Proibido: gradiente roxo genérico, emojis, sombras pesadas, mais de 2 fontes, blocos de texto longos.

## Cenas (na ordem do scroll)

0. PRELOADER: tela cheia na cor de fundo. A frase "eu te amo" alterna rapidamente entre idiomas (I love you, je t'aime, ti amo, ich liebe dich, 愛してる, 사랑해, te quiero) e termina em "eu te amo". Embaixo, um contador de 0 a 100%. Ao terminar, aparece o botão "Entrar" e, ao lado, um link discreto "entrar com som". A saída é uma cortina que sobe com ease-out.

1. HERO: o nome "[NOME]" gigante, revelado letra por letra (SplitText, stagger de 0.04s). No centro, um coração 3D formado por ~8.000 partículas douradas/na cor de destaque que respira devagar. As partículas reagem ao cursor: se afastam perto do mouse e voltam suavemente. No celular, reagem ao toque. Indicador "role" pequeno no rodapé.

2. CONTADOR: frase "Juntos há" e um contador ao vivo de anos, meses, dias, horas, minutos e segundos desde [DATA]. Os números trocam com uma animação vertical suave (estilo odômetro).

3. LINHA DO TEMPO: seção fixada (pin) com scroll horizontal. Cada momento tem foto, data e frase. As fotos são reveladas com clip-path, com parallax leve e escala de 1.15 para 1 ao entrar.

4. GALERIA: as fotos flutuam em profundidade (camadas com velocidades diferentes no scroll). No hover, a foto se aproxima e ganha cor (começa levemente dessaturada).

5. CÉU DE ESTRELAS: fundo escuro com estrelas cintilando (canvas ou R3F). 5 a 7 estrelas mais brilhantes são clicáveis; cada uma abre um pequeno card de vidro (backdrop-blur) com uma lembrança. Linhas finas ligam as estrelas, formando uma constelação.

6. CARTA: um envelope que se abre no scroll (aba gira em 3D). A carta sobe e o texto aparece linha por linha, em Instrument Serif itálico.

7. FINAL: a pergunta "[PERGUNTA FINAL]" centralizada, grande. Dois botões: "Sim", que dispara uma chuva suave de pétalas/partículas e mostra "Eu sabia." em seguida, e "Não", que foge do cursor (ou do dedo) com uma animação spring.

## Interações globais
- Cursor personalizado: círculo de 8px que segue o mouse com atraso suave (lerp); cresce para 48px sobre elementos clicáveis e vira um pequeno coração sobre fotos. Desativado em telas de toque.
- Botão de som fixo no canto (ícone de ondas animadas). A música começa só se ela clicar, com fade-in de 2s até 40% do volume.
- Easter egg: digitar "[APELIDO]" no teclado faz o coração 3D explodir em partículas e se remontar.
- Barra de progresso fina no topo, acompanhando o scroll.

## Padrão de animação
- Interface (hover, clique): 150–300ms com cubic-bezier(0.23, 1, 0.32, 1).
- Entrada de cenas: 600–1200ms, ease-out, sem quiques exagerados.
- Botões: hover translateY(-1px) e clique com scale(0.97).
- Anime apenas transform e opacity. Mire em 60fps.
- Respeite prefers-reduced-motion (desligue partículas e parallax, mantenha fades).

## Qualidade
- Mobile-first: perfeito em 375px; troque cursor por toque e reduza as partículas para ~3.000 no celular.
- Imagens com lazy loading e object-fit: cover.
- Fontes via Google Fonts com display=swap.
- Sem erros no console. Deixe todos os textos editáveis num único arquivo src/content.ts.
- No final, explique como rodar (npm install, npm run dev) e como publicar na Vercel.
```

---

## Prompts de ajuste prontos (use depois)

- "Deixe o coração 3D mais denso e brilhante, e a reação ao cursor mais suave."
- "As transições estão rápidas demais; aumente em 30% só as entradas de cena."
- "Revise tudo para celular: tamanhos de fonte, espaçamentos e toques."
- "Otimize o desempenho: o scroll está travando no celular."
- "Troque a paleta para [OUTRA PALETA] mantendo todo o resto."
