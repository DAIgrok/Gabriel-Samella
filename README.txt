NOSSO MUNDO ♡ — CADERNO DE CONTINUIDADE DO PROJETO
Arquivo de passagem de contexto: README.txt
Repositório: DAIgrok/Gabriel-Samella
Branch de trabalho: redesign/nosso-mundo-evolucao
Última atualização deste documento: 05/12/2026
Responsável pelo projeto: Gabriel
Presente para: Samella
Prazo informado: entregar às 00:00 entre 23 e 24 de dezembro de 2026.

IMPORTANTE
Este arquivo reúne as decisões, requisitos, ideias, preferências, problemas conhecidos e alterações técnicas relatadas pelo usuário nas conversas de melhoria do Nosso Mundo, incluindo as conversas anteriores de construção livre e integração 3D e a conversa atual. É um registro de continuidade operacional e não uma transcrição literal palavra por palavra de todas as mensagens. Quando houver dúvida, preservar o projeto e perguntar antes de remover algo. Atualizar este arquivo sempre que uma mudança, teste, decisão ou pendência importante ocorrer.

============================================================
1. OBJETIVO CENTRAL E REGRAS DE TRABALHO
============================================================

O Nosso Mundo é um presente romântico e interativo de Gabriel para Samella. A intenção é entregar um site de nível premium, visualmente marcante, com animações refinadas, personalidade, conteúdo afetivo e recursos funcionais. O objetivo não é copiar a referência do buquê enviada pelo usuário; ela serve como referência de qualidade visual, animação, profundidade, composição e acabamento.

O usuário NÃO é programador. Não deve receber instruções que dependam de saber localizar pastas, editar código ou executar comandos manualmente, quando o assistente puder agir por ferramentas conectadas. Explicações devem ser curtas e objetivas. O usuário prefere ação contínua, sem mensagens longas de status e sem interromper o trabalho desnecessariamente.

REGRAS:
- Trabalhar na branch de teste 'redesign/nosso-mundo-evolucao'.
- NÃO alterar a branch principal/produção sem autorização explícita.
- Não criar novos projetos de Vercel ou cópias desnecessárias.
- Não reconstruir o site do zero: evoluir o projeto existente.
- Preservar funcionalidades, dados, fotos, músicas, histórico, moedas, loja, pets, árvore, chat, integrações e progresso.
- Não remover uma funcionalidade só porque está visualmente ruim; primeiro avaliar como melhorá-la.
- Fazer alterações pequenas, rastreáveis e verificáveis.
- Antes de editar arquivos, ler o código atual da branch e conferir os trechos reais.
- Não declarar uma função concluída só porque o código foi escrito ou compilou. Validar comportamento real, responsividade e integração.
- Evitar funcionalidades falsas, placeholders disfarçados, botões sem ação, demonstrações que não persistem e recursos que parecem funcionar mas não funcionam.
- Não deixar componentes, bibliotecas, assets ou código morto acumularem. Limpar somente após confirmar que não são usados.
- Preservar textos da branch de teste que Gabriel já aprovou; melhorar as demais escritas do site.
- Não sobrecarregar Gabriel com explicações. Quando outra IA for necessária, fornecer prompts prontos e completos para copiar/colar. Se forem necessárias várias IAs, entregar todos os prompts separados e indicar qual ferramenta recebe cada um. Gabriel retorna os resultados/códigos para revisão antes de integrar.
- O assistente deve revisar todo código externo recebido antes de integrá-lo, verificando se atende ao pedido, se preserva integrações e se não introduz bugs, duplicações ou código inútil.
- O usuário autorizou o uso das ferramentas conectadas disponíveis (GitHub, Vercel, Supabase, Lovable, v0, Figma, Blender Bridge, Spline, Meshy, Picsart e outras), desde que o trabalho seja seguro e preserve o projeto.
- Não depender de ferramentas pagas; orçamento apertado. Priorizar planos gratuitos, ferramentas locais/open-source e recursos já conectados.
- O usuário aceita que o assistente indique uma IA externa quando ela for claramente melhor para uma tarefa específica, mas quer receber o prompt pronto.
- Continuar o trabalho sem esperar novas referências. Novas referências enviadas por Gabriel serão avaliadas e incorporadas ao direcionamento visual.

============================================================
2. REFERÊNCIAS E DIREÇÃO VISUAL
============================================================

Referência principal de qualidade enviada em imagem: Reel mostrando uma página de buquê de flores em tons roxos, com composição editorial, flores em destaque, partículas delicadas, tipografia elegante, profundidade, detalhes animados e acabamento cinematográfico. Não copiar o site nem seu conteúdo; usar como referência de qualidade e execução.

Imagem do Nosso Mundo enviada pelo usuário mostra a Home atual: fundo com foto do casal/cachorro, mensagem de boas-vindas, player, contador de relacionamento, neve/partículas, Papai Noel, menu inferior e cards roxos. O usuário considera a Home básica e visualmente desorganizada em comparação à referência.

Identidade já estabelecida:
- Romântica, elegante, noturna/mágica.
- Roxo profundo, preto, azul-violeta, roxo luminoso, rosa/magenta como acento e amarelo/dourado.
- Cores da Samella incluem azul, roxo e amarelo, com preferência pelo amarelo mais dourado.
- Vidro/transparência/glassmorphism com moderação.
- Tipografia romântica nos títulos e tipografia muito legível no restante.
- Estrelas, brilhos, corações, pétalas e partículas pequenas, bem dosadas.
- Não usar excesso de emojis como decoração substituta de design.
- Não usar cards genéricos repetidos, aparência de dashboard, botões sem propósito ou efeitos pesados.
- A qualidade deve ser premium e consistente em todas as áreas, não apenas na Home.

O site deve parecer vivo, refinado e interativo. Animações devem ter ritmo, easing, antecipação, continuidade e acabamento. Não usar transições secas do tipo um número mudar instantaneamente de 1 para 2. Evitar efeitos rápidos demais, tremidos ou artificiais.

O fundo atual/loop parece antigo e foi comparado pelo usuário a um site governamental velho. Deve ser reformulado com profundidade, movimento discreto e boa performance. Não transformar obrigatoriamente o fundo inteiro em vídeo: vídeo pode ser recurso complementar, mas o fundo deve continuar responsivo e leve.

PARTÍCULAS:
- Flocos atuais estão grandes demais e artificiais.
- Partículas devem ser pequenas, delicadas, com profundidade e velocidades variadas.
- Efeitos sazonais devem mudar por evento/estação.
- Não atrapalhar leitura, interação, bateria ou desempenho.

ÍCONE E MICROINTERAÇÃO:
- Ícones atuais parecem apagados/invisíveis e sem presença.
- Melhorar desenho, contraste, hierarquia, estados hover/pressed/focus e microanimações.
- Ícones devem ter personalidade e clareza sem virar excesso de brilho.
- Elementos clicáveis precisam responder visualmente com suavidade.

============================================================
3. RESPONSIVIDADE: CELULAR, TABLET E DESKTOP
============================================================

Prioridade mobile-first, mas o site também deve ser excelente em computador e tablet.

CELULAR:
- Interface pensada para toque, telas estreitas e uso com uma mão.
- Não cortar textos, botões, fotos, modelos 3D ou controles.
- Evitar rolagem horizontal acidental.
- Respeitar safe areas e barras do sistema.
- Navegação deve continuar acessível em celular deitado.
- Não sacrificar qualidade visual para caber; reorganizar os elementos.

CELULAR DEITADO:
- Deve ser utilizável em landscape.
- Reorganizar componentes, não cortar conteúdo.
- Não presumir que o usuário sempre estará em portrait.

TABLET:
- Layout adaptativo, sem simplesmente esticar a versão de celular.

DESKTOP:
- O site deve aproveitar a tela inteira, não ficar preso em um retângulo estreito com aparência de celular.
- Ao mesmo tempo, NÃO esticar todos os cards, textos e botões até ficarem enormes ou desproporcionais.
- Usar layouts responsivos com colunas, grids, áreas de conteúdo, proporções e limites de largura apropriados.
- Aumentar fotos/elementos visuais quando fizer sentido e manter textos em linhas confortáveis.
- Não deixar a Home pequena e perdida no centro de um monitor grande.
- Não transformar a Home em uma tela gigantesca com opções e características minúsculas.
- Equilibrar escala, densidade, espaçamento e hierarquia.
- Nenhum conteúdo pode ficar cortado em resoluções comuns.

Objetivo: cada pixel deve ser considerado, sem perseguir números irreais de FPS. A meta é fluidez estável, carregamento rápido e alta qualidade visual dentro das capacidades reais de cada aparelho.

============================================================
4. HOME E NAVEGAÇÃO
============================================================

A Home atual é considerada básica demais. Reformular composição, espaçamento, hierarquia, cards, ícones, cores, tipografia e animações, preservando as informações e funcionalidades úteis.

Textos:
- Os textos da branch de teste que Gabriel aprovou estão bons e devem ser preservados.
- Melhorar o restante da escrita do site: rótulos, títulos, descrições, chamadas, nomes de botões, textos de jogos, loja, pets, aquário, casa, árvore e mensagens de interface.
- Evitar linguagem técnica voltada à Samella.
- Não exibir explicações óbvias como "clique aqui para..." ou tutoriais desnecessários.
- Não exibir opções como "Adicionar ZIP" ou termos técnicos na experiência da Samella.
- Textos devem ser naturais, bonitos, claros e sem formalidade excessiva quando o contexto pedir.

NAVEGAÇÃO:
- Há bug: ao entrar em uma página/opção e voltar, o site às vezes retorna para a Home em vez de manter a aba anterior.
- Corrigir o gerenciamento de rota/aba/estado e histórico de navegação.
- Ao fechar um visualizador de foto, chat, modal ou subpágina, retornar ao contexto de origem correto.
- Não perder scroll/estado de uma galeria ao abrir e fechar foto.
- Menu da branch de teste foi aprovado pelo usuário e deve ser preservado como base.
- A barra inferior atualmente apresenta travamentos nas transições; investigar e corrigir.
- Evitar transições que montem/desmontem desnecessariamente grandes árvores de componentes ou causem jank.
- Menu inferior e menu lateral devem se adaptar aos tamanhos de tela.

============================================================
5. PERSONAGENS INTERATIVOS / PAPAI NOEL / EVENTOS
============================================================

O Papai Noel atual parece um adesivo estranho, sem integração com o layout. O usuário quer um personagem vivo, com animações, intenções, humor e interações, como um personagem de jogo/app interativo ou mascote tipo "desktop pet"/vírus do pato, mas original e integrado ao Nosso Mundo.

IMPORTANTE: as ideias a seguir são exemplos de comportamento desejado; não precisam ser copiadas literalmente. O assistente pode propor soluções melhores, desde que preservem o espírito de personagem divertido, expressivo e interativo.

COMPORTAMENTO DO PAPAI NOEL:
- Caminhar por áreas seguras da Home e se posicionar em espaços do layout.
- Tamanho e hitbox adaptados aos espaços disponíveis.
- Não caminhar sobre texto importante, botões críticos ou áreas sem chão.
- Se chegar à borda, reagir como personagem de filme/jogo prestes a cair: braços para equilibrar, hesitar, escorregar ou cair em algumas situações.
- Pode cair quando Samella rolar a página e o chão mudar/desaparecer sob ele; a queda deve ter animação e consequência coerente.
- Pode cair em uma área/bioma de aterrissagem, ficar embaixo do próximo card, se recuperar e subir por escada com animação de escalada estilo Roblox.
- Pode mostrar reação física de dor, como esfregar o bumbum, ficar irritado ou mostrar expressão de surpresa.
- Pode andar sobre o cronômetro ou parar em cima de certas opções, desde que não bloqueie permanentemente seu uso.
- Pode ter casinha própria; à noite pode dormir e exibir balão de sono/pensamento, com animação.
- Pode interagir com pequeno lago/água, pular, nadar, cuspir água como chafariz ou até ter gag cômica de quase se afogar, se apropriado.
- Pode brincar com as partículas e construir boneco de neve (não emoji estático; boneco animado 2D/3D).
- Pode montar e decorar árvore de Natal. Se Samella balançar a tela, algumas peças podem cair/voar como blocos; ela pode arrastar peças até o Papai Noel para ele pegar e remontar.
- Pode ter animações de andar, correr, dançar, falar, apontar, olhar, sentar, dormir, rir, chorar, irritar-se, tropeçar, cair, recuperar-se, equilibrar-se e interagir com objetos.
- Diálogos com personalidade, humor, espontaneidade e variedade, no estilo de um assistente/personagem espirituoso como JARVIS (Homem de Ferro), mas não imitação literal.
- Pode usar placas, balões de fala/pensamento e emojis como parte da comunicação, sem depender só de emojis.
- A boca deve acompanhar o diálogo quando tecnicamente possível.
- Reações devem ser contextuais e não repetir as mesmas falas constantemente.
- Pode ter memória de ações da Samella: se ela clicar repetidamente, arrastar, derrubar, irritar ou ajudar o personagem, ele deve reagir de forma coerente mais tarde.
- Exemplo de brincadeira: após muitas provocações, ficar bravo e dizer que não vai deixar abrir uma aba; na tentativa seguinte, pular como goleiro para bloquear. Para liberar, Samella pode fazer carinho/afago e fazê-lo rir. É uma brincadeira, não pode realmente bloquear funcionalidades essenciais ou causar frustração.
- Pode cruzar os braços, chorar, ficar triste, irritado, com cabeça avermelhada/olhos expressivos, etc.
- A personalidade pode incluir humor informal e provocações leves. Gabriel citou exemplos de xingamentos informais fortes; usar bom senso, tom claramente cômico, sem agressividade abusiva ou ofensa real.
- Ações devem ser opcionais e nunca impedir a navegação real.
- Reações e falas devem variar e não ser repetitivas.

PERSONAGENS SAZONAIS:
- Cada evento/estação importante deve ter um personagem diferente, com funções equivalentes mas personalidade, humor, animações e falas próprias.
- Natal: Papai Noel.
- Dia dos Namorados: personagem coração com braços/pernas e rosto, estilo animação stickman 2D ou 3D, expressivo, com movimentos de boca, caretas e gestos. Exemplo de humor exagerado e gestos cômicos.
- O assistente pode propor personagens melhores para outras épocas.
- Primavera/verão/outono/inverno devem mudar ambiente, partículas, chão/bioma, personagem e decoração.
- A decoração deve ser integrada ao layout e não apenas sobreposta como adesivo.
- O personagem deve ter a mesma base de capacidades, mas variação de comportamento por temporada.
- Evitar IA generativa em tempo real para cada fala/movimento se isso gerar custo, lentidão ou risco. Pode haver sistema local de falas e comportamentos; IA conversacional opcional e controlada.

BIOMAS / CHÃO:
- Personagem deve ter sombra circular como em jogos antigos, mas com um chão/ilha/gramado próprio maior e integrado ao ambiente.
- O chão pode ser um pequeno morrinho com borda arredondada, com pedras, flores, grama e objetos interativos.
- Natal: grama pode virar neve; outras estações mudam o bioma.
- Pode ter lago pequeno, casa, escada, árvore, objetos e pontos de interação.
- Personagem só caminha onde existe superfície; ao perder o chão deve reagir à gravidade/queda.
- Física deve ser leve e limitada para não afetar performance.
- Não usar emoji como substituto do personagem 3D/2D.

============================================================
6. PLAYER E MÚSICAS
============================================================

O player atual precisa de reformulação visual e funcional:
- Mais animado e sofisticado, com controles personalizados.
- Animações de progresso, play/pause, troca de faixa, capa, transições, equalizador/visualizador se leve.
- Transições suaves entre faixas e estados.
- Integrar visual ao tema do site.
- Não causar travamentos.
- O personagem sazonal pode interagir com o player de forma contextual: ficar bravo e pausar/trocar música/avançar trecho como brincadeira, mas sem quebrar o controle do usuário.
- Personagem pode reagir à música, dançar, apontar ou fazer comentários.
- A música não deve tocar ou ser controlada de forma inesperada que prejudique a experiência.

Músicas mencionadas em conversas anteriores:
- "Te Vivo" — faixa principal anteriormente definida.
- "Tudo O Que Você Quiser".
- "Leal".
- "Amar Não É Pecado".
- Outras músicas de Henrique & Juliano foram discutidas, lista final ainda precisa ser confirmada.
- Gabriel disse que já enviou as músicas que Samella gosta e quer que sejam obtidas no Spotify ou YouTube.
- Verificar a lista real já presente no projeto/histórico antes de substituir ou inventar faixas.
- Usar fontes/integrações legais, links oficiais ou APIs/embeds permitidos; não baixar nem redistribuir áudio protegido sem autorização.
- Não esquecer de validar player em mobile e desktop.

============================================================
7. GALERIA E FOTOS
============================================================

- Há fotos usadas como imagens em cards/opções da Home, diferentes das fotos de fundo da galeria.
- O usuário quer que as miniaturas em determinadas opções tenham efeito de tela apagando, como um celular desligando.
- Quando Samella clicar e percorrer as fotos do Nosso Mundo, as miniaturas podem apagar/desvanecer.
- Ao tocar por cima, devem acender novamente.
- O efeito deve ser bonito, controlado e não prejudicar acessibilidade ou indicar que a imagem não está carregando.
- Reformular layout da galeria.
- Melhorar o formato e a apresentação das fotos na tela de visualização.
- Transições de abrir/fechar foto suaves, sem travamento.
- Ao fechar foto, retornar à mesma posição/galeria anterior, não à Home.
- Preservar todas as fotos originais e a estrutura de dados.
- Fotos de fundo da galeria não devem ser confundidas com imagens de miniaturas de opções da Home.

============================================================
8. LOJA E CATÁLOGO
============================================================

A loja está desorganizada e contém muitos sofás que são essencialmente o mesmo item em cores diferentes. Gabriel desistiu da ideia de uma loja com centenas de variações artificiais e quer catálogo mais coerente e itens realmente diferentes.

Diretrizes:
- Organizar catálogo por categorias e identidade visual premium.
- Evitar duplicatas que só mudam a cor.
- Exibir fotos/visualizações bonitas e informações úteis, sem cards genéricos.
- Separar itens cosméticos, móveis, acessórios de pet, decoração e outros tipos.
- Não remover dados/purchases/currency/progresso existentes.
- Loja deve parecer um catálogo de verdade, não um conjunto de botões.
- Não apresentar jargão técnico para Samella.

IDEIA DE CATÁLOGO DE CASA:
- Em vez de comprar todos os móveis em uma loja geral, pode existir um pequeno botão flutuante com símbolo de casa, movível/minimizável, que abre um painel compacto tipo catálogo/mod menu.
- Botão pode ficar em uma posição escolhida pelo usuário, mas não cobrir controles importantes.
- Painel aparece apenas quando solicitado; fechado por padrão.
- Categorias possíveis: Casa, Sofá, Tapete, Quadro, TV, decoração, plantas, iluminação, cama, mesa, cadeiras, etc.
- Cada categoria pode ter título e subtítulo bonitos.
- Fotos de produtos reais podem vir de fontes como Mercado Livre/Shopee ou outros catálogos, mas direitos de imagem, termos e disponibilidade devem ser considerados.
- Ideia ambiciosa: pesquisar produtos reais na web, filtrar, obter/gerar modelo 3D GLB e permitir posicionamento com o dedo dentro da casa.
- Não assumir que é automaticamente possível ou barato. Fazer prova de conceito pequena antes.
- Se um produto real não tiver modelo 3D, não fingir que foi convertido. Pode haver catálogo de assets 3D próprios e imagens de referência separadas.
- Evitar depender de conversão automática de cada produto, que pode ser pesada, custosa e difícil de licenciar.
- Móveis devem poder ser posicionados, girados, movidos, removidos e, quando o modelo permitir, ter cores/materiais alterados.
- Um sofá deve permitir personalização real por material/parte se houver malha/material separado, não apenas uma lista de sofás iguais.
- Casa precisa permitir posicionar móveis com toque, com painel compacto e opção de minimizar.
- A ideia é explorar e validar por etapas, sem prometer função que não foi testada.

============================================================
9. CASA / CONSTRUÇÃO 3D
============================================================

Histórico:
- Ideia inicial era um construtor livre inspirado em PK XD, Avakin Life, Brookhaven e inZOI.
- Gabriel queria ambiente 360°, construção de cômodos, paredes, chão, teto, materiais, móveis posicionáveis, redimensionáveis e editáveis.
- Rejeitou uma solução que adicionava parede em eixo X/Z com controles feios e pouco intuitivos.
- Queria botões visuais claros para parede/telhado e opções de personalização de paredes, chão e teto.
- Queria cenário ao redor da casa, vegetação, vizinhança, casas e vida no entorno.
- Queria interior realista, piso alterável (ex. madeira), móveis e decoração.
- Posteriormente desistiu de ampliar o construtor livre enquanto os GLBs não funcionassem; prioridade atual é primeiro integrar GLB completo, sem menus antigos de "Casa dos Sonhos" ou widgets não pedidos.
- Não reintroduzir menus antigos enquanto a fase de GLB estiver em validação sem perguntar.

IDEIAS DE EXPERIÊNCIA:
- Possibilidade de vários modelos de casa, não apenas um.
- Visualização externa em 360°.
- Ao aproximar/entrar na casa, transição de câmera para visão interna, possivelmente com tela de carregamento elegante.
- Visualização interna de diferentes áreas/andares, semelhante a sites de hotéis com visita por andar/quarto.
- Zoom não deve apenas aumentar a casa sem sentido; pode fazer transição de exterior para interior.
- Interior deve permitir mudar móveis de lugar e, se possível, personalizar cores/materiais.
- Ideia de NPC/robô aspirador ou personagem que anda pela casa, comenta móveis, reage e ocasionalmente move um objeto de forma cômica. A Samella sempre deve poder desfazer/mover os itens; NPC não pode sabotar permanentemente.
- Personagem da casa pode ter guarda-roupa/roupas personalizáveis, mas integração de roupas reais via internet é ideia futura, não requisito inicial.
- Casa deve ter layout coerente, sem portas que abrem para vazio ou modelos incompletos.

============================================================
10. ÁRVORE / AMBIENTE NATURAL
============================================================

- A árvore deve ser um modelo 3D bonito e completo, não três esferas verdes.
- Modelo pode ser uma grande árvore em uma ilha/morrinho arredondado, com fundo e cenário bem construídos.
- Um coração com "G + S" pode aparecer na árvore ou em detalhe natural.
- Ideia de casa na árvore.
- Pode ter macaco como NPC/personagem secundário, com animações e personalidade.
- Macaco pode pular de galho em galho, balançar, fazer cambalhotas, dormir na casa da árvore ou sobre um galho.
- Macaco pode provocar/xingar de forma cômica, mas somente NPCs da Home podem bloquear ações (e mesmo isso deve ser apenas uma brincadeira que nunca bloqueia recursos essenciais).
- Pedras, flores e plantas podem guardar mensagens.
- Ao clicar numa flor/pedra, abrir uma carta como mensagem em garrafa de pirata, com poema, texto, versículo, conselho ou mensagem bonita.
- Conteúdo pode vir de fontes públicas e conteúdo próprio; não repetir mensagens.
- Mensagens devem ser selecionadas aleatoriamente e mudar em intervalos variáveis, sem botão de rolar.
- O usuário quer mensagens completas, naturais e não apenas uma frase curta.
- Conteúdo não precisa ser exclusivamente romântico: pode incluir conselhos, reflexões, poemas e versículos.
- Não usar mensagens repetidas. Criar organização/IDs e deduplicação para impedir repetição no conjunto disponível.
- Árvore teve conceito de crescimento de três anos, de broto a adulta, com XP, níveis, cuidado e persistência. Não pode morrer permanentemente. Esse recurso é posterior à validação do GLB.
- Clima/efeitos podem incluir regar, chuva, neve, verão, outono, pétalas, vaga-lumes e dados meteorológicos reais (Open-Meteo como possível fonte gratuita).
- Prioridade imediata é o GLB completo e visualização 360°, sem overlays de fome/sede durante debug.

============================================================
11. PETS E ACESSÓRIOS
============================================================

- Há vários pets adicionados ao projeto, mas integração manual de GLB um por um é trabalhosa.
- Pet inicial desejado: gato realista, com animações múltiplas, não placeholder/cartoon plano.
- Referências de experiência: Talking Tom, Widgetable, Tender.
- Pets podem ter fome, sede, emoções, necessidades, reações e interações, mas não devem parecer widgets genéricos.
- Acessórios atuais são visualmente ruins, incluindo exemplos como coroa quadrada/chapada.
- Acessórios devem ser 3D reais ou imagens/recursos bem recortados e integrados ao corpo do animal, nunca um quadrado de cor sobreposto.
- Personalização de partes do corpo pode existir (ex. cor de patinhas/dedos), se o modelo permitir.
- Modelos devem ser compatíveis com acessórios e animações.
- Avaliar fluxo de importação/catalogação em lote, metadados e reuso de skeleton/rig/material para não exigir configuração manual repetitiva.
- Não prometer converter qualquer modelo automaticamente; validar pipeline e compatibilidade.
- Preservar acessórios, progresso e dados existentes.
- GLB do pet deve ser integrado ao site, não apenas um link solto de preview.

============================================================
12. AQUÁRIO
============================================================

- Aquário precisa de GLB e peixes mais realistas.
- Peixes atuais foram descritos como redondos demais.
- Melhorar proporções, movimento, animação e ambiente aquático.
- Corrigir rótulos e layout.
- Preservar funcionalidades existentes.
- Integração 3D deve ser nativa/limpa, sem embed externo com marca ou UI de plataforma.

============================================================
13. GLB / SKETCHFAB / VISUALIZAÇÃO 3D
============================================================

Prioridade recente anterior: GLBs são a parte urgente; depois de árvore e casa validadas, revisar e organizar o site oficial, que Gabriel considera bagunçado. A revisão do site não deve atrasar a validação dos GLBs.

GLBs desejados/prioridade:
1. Casa.
2. Árvore.
3. Aquário.
4. Pet.

Requisitos:
- Visualização GLB completa, em tela cheia ou ocupando a área principal.
- Não mostrar logo, marca, créditos, botões, menus, textos, "touch & drag", caixa de embed ou interface do Sketchfab.
- Não usar iframe/embed externo do Sketchfab como solução final.
- Se usar modelo do Sketchfab como origem, baixar/obter o arquivo autorizado e renderizar no próprio site com Three.js ou viewer próprio. Respeitar licença e atribuição legal quando aplicável; não remover atribuição obrigatória.
- O usuário quer apenas o modelo 3D limpo, sem detalhes de quem criou/plataforma visíveis na interface.
- Controles por toque semelhantes ao Sketchfab: um dedo orbita, dois dedos pan, pinch zoom, inércia.
- Câmera, enquadramento, background e modelo devem ser preservados.
- Sensação de foco/perda de foco near/far pode ser considerada, se leve.
- Não exibir overlays desnecessários como fome/sede no modo de debug da árvore.
- Não remover detalhes do GLB para otimizar; otimizar sem alteração visual perceptível.
- Alvo orientativo de tamanho leve para celular: idealmente até ~10 MB quando possível, mas preservar qualidade. Os modelos existentes são maiores e podem exigir compressão/LOD/streaming.

Arquivos GLB previamente mencionados na raiz/pasta glbbiel:
- forest-sided_a_peaceful_place_to_live_diorama.glb — 66,518,964 bytes (~63.44 MB), cabeçalho GLB válido.
- stylized_tree_diorama (1).glb — 44,805,396 bytes (~42.73 MB), cabeçalho GLB válido.
Gabriel suspeita de limitações GitHub/Vercel devido ao tamanho.
Possível armazenamento alternativo: Cloudinary ou Google Drive público; pasta Drive fornecida:
https://drive.google.com/drive/folders/1PuloLRkovYv9JnwYiLcwBwbutcHz6teA
O usuário disse que a pasta está pública e com permissão de editor.
Não assumir que um arquivo está no site só porque uma IA disse que baixou. Verificar arquivo, caminho, commit, carregamento real e renderização.

Modelos/estilos de referência discutidos:
- Moominhouse-snowglobe / treehouse / magical diorama.
- Forest-sided.
- Snowglobe (Yogurt_0).
- Snow Globe (dylanheyes).
- Magic Tree Island.
- Sakura Tree Diorama.
- Ancient Tree.
- Low Poly Treehouse (Ryze3D).
- "Spiral Tree with tree-houses" foi rejeitado por ser pago/ter ~102k triângulos.
Gabriel gostou de estilos de diorama mágico, mas prefere modelos completos e bonitos, não modelos simplificados sem detalhes.

Ferramentas 3D disponíveis ou mencionadas pelo usuário:
Blender, Blender Bridge, Spline, Meshy, Thrixel, Sketchfab, Blockade Labs/Skybox AI, Genie by Luma, Masterpiece X, InstantMesh, Trellis 3D, Kaedim/Alpha3D, Sloyd AI, 3D AI Studio, CSM AI, Tencent Hunyuan3D, glTF Report, Anything World, Mixamo, Rodin/Hyper3D, Tripo.
Priorizar opções gratuitas, leves e com export GLB. Ferramentas conectadas podem ser utilizadas, mas não criar modelos placeholders que se passem por assets finais.

============================================================
14. CHAT EM TEMPO REAL / PRIVACIDADE / PUSH
============================================================

O chat deve ser privado entre Gabriel e Samella, com mensagens em tempo real e visual WhatsApp/Discord/TikTok de alta qualidade.

REQUISITOS:
- Tela cheia quando clicar no ícone do chat da barra inferior.
- Mensagens em tempo real, estado online e última vez online.
- Indicador "digitando..." semelhante ao WhatsApp/Discord.
- Estados enviado/visto/lido com indicadores visuais.
- Envio de texto, fotos e áudio.
- Melhorar qualidade de gravação/reprodução de áudio, que atualmente é ruim.
- Chat sem mensagens pré-carregadas; começar vazio, exceto dados reais existentes.
- Fotos de fundo do chat devem ter estilo gibi/comic: fotos podem ser transformadas em visual de quadrinhos e exibidas em loop, sem confundir com as fotos da galeria.
- Acesso ao chat deve exigir senha.
- O usuário pediu criptografia "igual WhatsApp"; explicar tecnicamente e implementar de forma correta, preferencialmente criptografia ponta a ponta se compatível com arquitetura e dispositivos.
- Não afirmar que existe criptografia ponta a ponta se só houver HTTPS ou criptografia no banco.
- Revisar arquitetura Supabase/RLS, autenticação, chaves, sincronização e modelo de ameaças.
- Notificações push não devem mostrar o texto da mensagem; apenas aviso neutro de que chegou uma mensagem.
- A senha deve ser exigida também no visualizador flutuante/push da Home.
- Depois de autenticar, o push/visualizador pequeno deve mostrar as mesmas conversas e recursos do chat completo.
- O visualizador flutuante deve poder fechar com X ou arrastando para baixo.
- A tela de senha do chat e do visualizador também deve ter X para voltar diretamente à Home.
- Os três pontos devem oferecer:
  * ajustar escuridão/claridade do fundo;
  * mudar cor das caixas de mensagem com paletas;
  * opções de efeitos visuais nas caixas de mensagem, se leve;
  * apagar mensagem só para mim ou para todos.
- A senha deve proteger o conteúdo e não apenas esconder visualmente uma tela.
- Push deve ser seguro e não revelar texto, remetente sensível ou conteúdo na tela bloqueada além do necessário.
- As conversas do chat não devem aparecer no visualizador flutuante antes de digitar senha.
- Preservar chat real-time, mensagens, anexos, estados e dados atuais.
- O chat do casal é diferente das mensagens/poemas automáticos da Home e da árvore; não misturar fontes.

============================================================
15. JOGOS
============================================================

- Existem vários jogos, atualmente considerados secos, com animações mínimas ou quase inexistentes.
- Melhorar design, tipografia, controles, feedback e transições.
- Jogos podem abrir em tela cheia quando adequado.
- Em jogos com contagem/números, não trocar instantaneamente: animar contagem e transições.
- Rever emojis usados como ilustração principal; substituir por ilustrações/animações melhores quando possível.
- Garantir toque, teclado e orientação de tela conforme o jogo.
- Preservar mecânicas, progresso, recompensas e dados existentes.
- Não mudar as regras de jogo sem necessidade; primeiro melhorar experiência visual e interação.

============================================================
16. LOJA, MOEDAS E PROGRESSO
============================================================

- Preservar sistema de moedas/diamantes, compras, inventário e progresso.
- A loja precisa de hierarquia e organização.
- Evitar 1000 itens visualmente iguais.
- Itens devem ter diferenças reais e imagens/preview consistentes.
- Melhorar acessórios de pets e móveis.
- Não alterar saldo, compras ou regras de economia sem necessidade.
- Testar persistência no Supabase/local storage conforme arquitetura existente.

============================================================
17. FERRAMENTAS DE IA E FLUXO COLABORATIVO
============================================================

Ferramentas citadas:
- ChatGPT (coordenação, análise, código, revisão).
- Claude/Claude Code (análise de arquitetura, código e correções complexas).
- Google AI Studio Build Mode (prototipação/implementação e edição do projeto).
- Gemini (análise visual, código e protótipos).
- Lovable (criação e refinamento de aplicação).
- v0 (interfaces, componentes e design).
- Perplexity (pesquisa, comparação de ferramentas, documentação e referências).
- Spline (3D interativo).
- Kling AI (vídeos e recursos visuais).
- Higgsfield (vídeos e recursos visuais).
- Blender/Blender Bridge (modelagem, otimização e animação).
- Meshy e outras IAs de 3D listadas acima.
- Playwright (testes automatizados de browser; não é IA por si só, mas pode ser operado por agentes).

FLUXO COM OUTRAS IAs:
- Assistente identifica a tarefa que outra IA executa melhor.
- Prepara prompt pronto, específico e com contexto suficiente.
- Se forem necessárias várias ferramentas, fornecer todos os prompts, separados por IA e com ordem de execução.
- Gabriel copia/cola e retorna código/resultado.
- Assistente revisa o resultado antes de integrar.
- Não pedir a Gabriel para escolher ferramentas tecnicamente sem explicar; recomendar a ferramenta e o motivo de forma breve.
- Evitar usar ferramentas pagas se existir alternativa gratuita adequada.
- Não deixar outra IA reescrever o projeto inteiro sem controle.
- Prompts devem instruir a IA a preservar funcionalidades, dados, banco, rotas, estilos, integrações e branch.
- Código recebido deve ser analisado quanto a dependências, segurança, responsividade, performance, acessibilidade, duplicações e compatibilidade.
- Usar Perplexity para pesquisa de documentação/recursos quando for útil.
- Usar Spline para objetos/experiências 3D quando houver ganho real; não colocar um Spline pesado em toda a Home sem avaliar mobile.

============================================================
18. TESTES, AUDITORIA E QUALIDADE
============================================================

Gabriel nunca teve uma rodada abrangente de testes de bugs/código morto no projeto. Isso precisa ser corrigido antes da entrega.

Duas auditorias diferentes:
A) Visual/UX:
- consistência visual;
- responsividade;
- espaçamento;
- contraste;
- legibilidade;
- estados dos botões;
- animações;
- acessibilidade;
- qualidade mobile/desktop;
- layout em landscape;
- qualidade de fotos, player, ícones e cards.

B) Funcional/técnica:
- erros TypeScript/build;
- console errors;
- rotas e navegação;
- botões e ações;
- formulários;
- persistência;
- Supabase e RLS;
- sincronização em tempo real;
- chat e autenticação;
- push;
- upload/visualização de fotos;
- player e fontes de música;
- carregamento GLB;
- responsividade real;
- memória, CPU/GPU, rede, bateria e performance;
- dependências desnecessárias;
- componentes não usados;
- código morto;
- assets duplicados ou não utilizados;
- vulnerabilidades e segredos expostos.

Ferramentas possíveis:
- Playwright para testes E2E e navegação em Chromium/Firefox/WebKit.
- Lighthouse e Web Vitals para performance e acessibilidade.
- TypeScript e build de produção.
- Testes mobile com viewport e, se possível, dispositivos reais.
- Auditoria Supabase e políticas de segurança.
- Testar tanto branch de teste quanto, no momento apropriado, a versão final antes de produção.

Não afirmar que o site está totalmente testado apenas porque TypeScript e build passaram.

============================================================
19. CRONOGRAMA / PRAZO
============================================================

Prazo informado por Gabriel: entregar às 00:00 de 23 para 24/12/2026.
Na conversa de 03/12/2026, restavam aproximadamente 20 dias.

Cronograma inicialmente sugerido:
- 03–06/12: diagnóstico, arquitetura e escolha visual.
- 07–11/12: Home e navegação.
- 12–15/12: player, animações, contador e elementos interativos.
- 16–18/12: GLBs, loja e correções prioritárias.
- 19–21/12: testes visuais e funcionais em Android.
- 22/12: correções finais.
- 23/12: congelamento do projeto e preparação da entrega.

É uma meta de organização, não garantia de que todos os recursos ambiciosos estarão concluídos. Priorizar o essencial e não adicionar escopo novo sem avaliar o prazo.

============================================================
20. ESTADO TÉCNICO E ALTERAÇÕES REALIZADAS NESTA SESSÃO
============================================================

Repositório:
https://github.com/DAIgrok/Gabriel-Samella

Branch de trabalho:
redesign/nosso-mundo-evolucao

Versão principal informada:
https://gabriel-samella-bmfs.vercel.app

Histórico de URLs anteriores:
- https://nossomundota.netlify.app
- https://nosso-mundo-ecrwl8i80-daigrok.vercel.app
- https://gabriel-samella-bmfs.vercel.app

Usuário removeu a tela de login temporariamente e pretende recolocá-la depois.

Ações confirmadas na branch de teste nesta sessão:
1. Em src/App.tsx, o contêiner principal foi alterado de uma largura máxima fixa max-w-5xl para largura flexível com max-w-[1840px], centralizado e com espaçamento responsivo. Objetivo: usar tela cheia no desktop sem esticar conteúdo indefinidamente.
2. Em src/App.tsx, transição de página foi suavizada: duração aumentada de 0.22 para 0.38 e easing refinado.
3. Em src/components/Sidebar.tsx, breakpoint do menu lateral mudou de md para lg para preservar navegação de toque em tablet/celular deitado.
4. Em src/components/Navigation.tsx, menu inferior passou de md:hidden para lg:hidden, mantendo-o disponível em telas menores que lg.
5. Em src/components/HomeView.tsx, padding inferior foi ajustado para telas lg para reduzir espaço vazio sem esticar a Home.

Commits conhecidos nesta sequência:
- 13ee0be (melhoria inicial de layout/transição; commit completo SHA deve ser recuperado no histórico se necessário).
- f1f995c84b013065e35dc97383bc6f226bf0b845 — "Balance full-width desktop layout without stretching content" (primeiro ajuste max-width).
- 07afaafea554c88474686cca4739e4f7ef191d18 — "Keep touch navigation on mobile landscape and tablets".
- 6e739332aceecd88ce3f9c473d1e7897c3a93ef7 — "Balance home spacing for desktop viewport".
Observação: o commit 6e739... foi usado para acionar uma nova implantação de preview e GitHub Actions.

Arquivos lidos durante as alterações:
- src/App.tsx
- src/index.css
- src/components/Sidebar.tsx
- src/components/Navigation.tsx
- src/components/HomeView.tsx
- src/components/SeasonalDecorOverlay.tsx
- src/context/AppContext.tsx
- package.json

Validação do commit 6e739...:
- GitHub Actions workflow "Validate Nosso Mundo", run ID 47182131390.
- Etapas Set up job, Checkout, Setup Node, Install dependencies, TypeScript check, Production build e Complete job terminaram com success.
- Isso confirma TypeScript/build para aquele commit, não testes visuais nem funcionamento completo.
- Vercel deployment criado: dpl_5DyR1CKQKexFuwUQQgY6AkakdGSs.
- URL: https://gabriel-samella-bmfs-dwbbl919h-daigrok.vercel.app
- Alias da branch reportado: https://gabriel-samella-bmfs-git-redesign-nosso-mundo-evolucao-daigrok.vercel.app
- No último estado consultado, deployment estava QUEUED; confirmar estado atual antes de dizer que está pronto.
- Outro deployment para o commit anterior estava READY: dpl_BBzMm8Aq1zRLe8uc4vJWmkk57TwC, URL https://gabriel-samella-bmfs-itqyewfc4-daigrok.vercel.app.
- Produção não foi alterada.

Atenção:
- Houve uma tentativa de consulta a Vercel e alguns retornos inconsistentes/queued. Não assumir que preview mais recente foi publicado sem reconsultar.
- A branch deve ser reconsultada antes da próxima alteração para recuperar HEAD e evitar usar SHA antigo.
- Não assumir que as URLs de deployment mais antigas representam o código mais recente.

============================================================
21. PRÓXIMAS ETAPAS DE TRABALHO
============================================================

Continuar sem esperar novas mensagens, usando branch de teste.

Ordem sugerida:
1. Verificar HEAD atual da branch e deployment atual.
2. Fazer auditoria do layout Home, CSS global, componentes de navegação, transições e breakpoints.
3. Testar o layout em desktop grande, laptop, tablet, celular portrait e celular landscape.
4. Refinar proporção e hierarquia da Home sem alterar textos aprovados.
5. Auditar player, galeria e opções que exibem miniaturas.
6. Corrigir a navegação que retorna indevidamente à Home e investigar travamentos da barra inferior.
7. Fazer inventário de personagens/decoração sazonal e desenhar arquitetura de mascote com estados, animações, memória local e hitboxes.
8. Criar protótipo controlado do personagem sazonal; não implementar todos os comportamentos complexos de uma vez.
9. Auditar loja e inventário; mapear itens duplicados e acessórios.
10. Retomar GLBs e validar modelos completos e visualização 3D nativa.
11. Auditar pets, aquário, árvore, chat e jogos.
12. Rodar testes automatizados, auditoria de performance, segurança e limpeza de código.
13. Validar em aparelho Android real e desktop.
14. Só depois preparar produção.

A prioridade visual deve ser consistência e acabamento. A prioridade técnica deve ser preservar dados e garantir que cada recurso realmente funcione.

============================================================
22. DECISÕES AINDA ABERTAS / NÃO CONFIRMADAS
============================================================

- Design final não foi escolhido. Gabriel ainda enviará outras referências.
- Não decidir agora que o site do buquê é o design final; é apenas referência de qualidade.
- Personagens sazonais além do Papai Noel e coração do Dia dos Namorados ainda podem ser escolhidos.
- Não foi decidido se o catálogo de móveis usará somente GLBs próprios, produtos externos com imagens ou algum pipeline de conversão.
- Não foi provado que qualquer produto de Mercado Livre/Shopee possa ser convertido em GLB automaticamente.
- Não foi decidido qual ferramenta de vídeo será usada; Kling e Higgsfield são possibilidades, não dependências obrigatórias.
- Perplexity foi lembrado pelo usuário como ferramenta disponível/recomendada; usar para pesquisa quando fizer sentido. Não há conector Perplexity direto confirmado nesta sessão.
- Spline está conectado; avaliar uso quando houver benefício concreto. Não inserir cena pesada sem medir.
- Claude, v0, Lovable, Google AI Studio, Gemini e outras ferramentas podem ser usadas conforme tarefa e disponibilidade, mas não presumir acesso direto a sessões externas.
- Criptografia ponta a ponta real no chat ainda não foi projetada ou implementada. Não anunciar que existe.
- O prazo é apertado: priorizar entregáveis que possam ser testados e concluídos.

============================================================
23. CONTEXTO PESSOAL/DE PRODUTO QUE NÃO PODE SER PERDIDO
============================================================

- Gabriel está criando o site como presente de aniversário/Natal para Samella, com QR Code planejado.
- A entrega tem forte valor afetivo; não tratar como dashboard genérico.
- Gabriel não programa e tem orçamento limitado.
- Quer que o assistente aja diretamente nas ferramentas conectadas quando possível.
- Não quer explicações longas nem que o trabalho pare para cada decisão estética pequena.
- Quer liberdade criativa do assistente para propor melhorias, mas sempre preservando o que já existe e sem fazer alterações destrutivas.
- Gabriel enviará mais referências visuais e quer ajuda para decidir o design.
- Ele autoriza usar outras IAs para tarefas específicas e quer prompts prontos, não instruções vagas.
- O usuário quer nível máximo de qualidade em cada detalhe, mas entende que é necessário organizar e priorizar.
- O site precisa continuar sendo utilizável e bonito em múltiplas plataformas, com foco no mobile.

FIM DO REGISTRO.
Atualizar este arquivo após cada etapa relevante, incluindo:
- data;
- branch e commit;
- arquivos modificados;
- descrição das alterações;
- ferramentas/IA utilizadas;
- testes executados e resultados;
- bugs conhecidos;
- próximos passos.


============================================================
24. AUDITORIA INICIAL DA ESTRUTURA (03/12/2026)
============================================================

HEAD da branch imediatamente antes desta atualização do README:
694883fcb254c87756a09a1fd6249e7aaa035d11 (commit de criação do README.txt).
Os arquivos de código foram lidos novamente após a criação do README. SHAs observados:
- src/App.tsx: 70f213f8b0fe3da43ff548588e9ee0b11458a544
- src/index.css: 2178b7faada1784f269ec781c46d10a7f389ba9d
- src/components/HomeView.tsx: 45358cc38d3cf3c1bf56f368acf2182c24776fe2
- src/components/Navigation.tsx: dfb07ac2a06988ca458b18768934c67b0f71b74b
- src/components/Sidebar.tsx: 40d9c43c8db2fe26dd92ce096cc25a5e2e86d6c9
- src/context/AppContext.tsx: 59d62ebbc5f1b719b86dfb44236e3ad33d9404c5

CONSTATAÇÕES:
- App.tsx já possui um histórico interno de navegação com window.history, pushState, popstate e um botão Voltar. Não reescrever antes de testar os fluxos; há lógica existente que precisa ser validada com subpáginas, abas, modais e visualizadores.
- App.tsx usa AnimatePresence com mode="wait" e transição de 0.38s; transição atual é mais suave, mas precisa ser testada em Android real para confirmar que não gera travamentos.
- Contêiner principal em App.tsx está com largura flexível e max-width 1840px, centralizado, com padding responsivo.
- Sidebar.tsx tem 96px de largura, aparece a partir de lg, é sticky e contém uma lista vertical rolável. Testar em laptops com baixa altura vertical e monitores menores.
- Navigation.tsx mantém menu inferior abaixo de lg. Isso preserva toque em tablets/celulares deitados, mas precisa ser validado com viewports reais.
- HomeView.tsx já usa grids responsivos: 1 coluna, 2 colunas a partir de md, e 3 colunas em áreas selecionadas a partir de lg. Portanto, desktop full-width não deve ser implementado apenas aumentando tamanhos; revisar densidade, largura dos cards e limites de leitura.
- HomeView.tsx tem várias seções, cards e modais. Refatoração visual deve preservar ações e estados.
- index.css tem 514 linhas e várias camadas/definições repetidas de cores e superfícies (incluindo definições iniciais roxo/rosa e sobrescritas posteriores azul/violeta/dourado). Antes de limpar, mapear seletores e verificar o impacto em todas as páginas.
- index.css já possui algumas animações utilitárias e regras prefers-reduced-motion, mas não existe ainda um sistema de movimento completo e consistente.
- Ícones da navegação usam lucide-react e alguns ícones customizados; há contraste baixo em estados inativos (ex.: text-white/40 e text-sky-200/70). Revisar sem aplicar brilho excessivo global.
- AppContext.tsx tem setActiveTab e setExtendedView. Ambos atualizam o estado de navegação; setExtendedView também trata config e chat. Não alterar o contrato sem revisar todos os consumidores.
- A navegação customizada não prova que o problema de retorno à Home esteja resolvido. Reproduzir fluxos reais: Home > Galeria > Foto > fechar; Home > submenu > voltar; menu lateral > página > voltar; chat modal/push; reload e botão voltar do Android/browser.
- A seleção de foto/visualizador e outros modais usam estado separado do extendedView. Verificar se o histórico de browser deve fechar modal primeiro antes de voltar de página.

PRÓXIMA AUDITORIA:
1. Verificar componentes de foto/visualizador e fluxo de fechar/retornar.
2. Verificar comportamento da barra inferior em Android, principalmente AnimatePresence e montagem das views.
3. Verificar header e dimensões de conteúdo em desktop ultrawide e laptop.
4. Mapear todas as classes de cores e superfícies antes de consolidar tokens.
5. Criar um sistema de motion consistente e respeitar prefers-reduced-motion.
6. Revisar contraste/visibilidade dos ícones sem comprometer o estilo aprovado.
7. Não fechar identidade visual definitiva antes de Gabriel enviar as próximas referências.


============================================================
25. CORREÇÃO DE PRIVACIDADE NAS NOTIFICAÇÕES (03/12/2026)
============================================================

Foi encontrada uma exposição de conteúdo privado que contradizia um requisito explícito de Gabriel:
- O popup interno da Home mostrava nome do remetente e prévia do texto/foto/áudio.
- A notificação nativa do navegador também mostrava remetente e conteúdo da mensagem.

Correções realizadas na branch de teste:
1. src/App.tsx: popup interno agora mostra somente "Nova mensagem" e "Você recebeu uma mensagem privada.", sem nome, texto, tipo de mídia ou conteúdo.
   Commit: 8a9dcb2f42f59a9cebcbd69652d8f942108fc9d5.
2. src/context/AppContext.tsx: notificação nativa do navegador agora usa título genérico "Nosso Mundo" e corpo "Você recebeu uma nova mensagem privada.", sem remetente ou prévia.
   Commit: 0aeeec3d820355a1359838a8a53600313933144d.

Atenção:
- Isso corrige a exposição de prévias no popup interno e nas notificações nativas do navegador.
- Isso NÃO implementa senha no chat, senha no visualizador flutuante, criptografia ponta a ponta ou push via service worker.
- Não declarar essas funções de segurança concluídas.
- Validar o comportamento em Android e desktop após a publicação.
- Verificar se notificações antigas ainda podem ser exibidas por outro caminho (service worker/servidor/integração externa). Até agora não foi localizado service worker/pushManager no código inspecionado.


============================================================
26. REFINOS DE EXPERIÊNCIA E RESPONSIVIDADE (03/12/2026)
============================================================

Alterações adicionais na branch de teste:
- src/components/Header.tsx: o botão de abrir menu passou de md:hidden para lg:hidden. Motivo: em tablets e larguras intermediárias (768–1023px), a Sidebar já está oculta, então o botão não podia desaparecer antes de o menu lateral aparecer.
  Commit: 8a100c37b5ace67c293d25c4e050fe4903b69882.
- src/components/HomePhotoLoopCard.tsx: o estado vazio não menciona mais ZIP/formato técnico. O texto agora convida a preencher o espaço com lembranças favoritas.
  Commit: 5d7bbda28c8f54a3c4030270679b243369d1af9e.
- src/components/views/PhotosView.tsx: textos visíveis foram simplificados para "Adicionar fotos"/"Escolher fotos", sem apresentar ZIP como recurso técnico. Mensagens de progresso também ficaram mais naturais. O suporte técnico interno a arquivos compactados foi preservado; somente a linguagem da interface foi alterada.
  Commits sequenciais: af6f179c60e87c14a39d77deca0776f30eb8327f, 15c5a067d892b34fdf5eece7bca0e7a060196483, 12fc849af8f0a7e2316d5f3412a401e326252413, 3bf85e2c3912d1a881c369111fd86d0df0b501cc, 5bbc90a7e7744048592b6c05a63a6526d4a5d6e3, fecd8877dad10238916bc8ccfe4050c57598c981, e07b7d696ed16beb5d0bccec071cf8b3ed139a11.
- src/components/MiniMusicPlayer.tsx: capa do álbum ganhou movimento vertical/rotacional muito sutil enquanto a música toca, respeitando prefers-reduced-motion. Um pequeno equalizador animado aparece ao lado do título durante a reprodução.
  Commit: b3349f43392856f578db6f005fbc4c9db04b679e.
- src/index.css: barras do equalizador ficaram mais lentas e suaves, sem movimentos secos.
  Commit: 1b180dd2b2e5816feec916014e2f8b8ba0112c1b.

PRIVACIDADE:
- Notificações internas e nativas não mostram mais texto, remetente ou tipo de mídia da mensagem; somente um aviso genérico de nova mensagem privada.
- Ver seção 25 para os commits específicos.

VALIDAÇÃO:
- As alterações de UI acima foram gravadas sequencialmente na branch.
- A execução do workflow após a correção de notificações estava em andamento no último registro (run 47216844228). Verificar novamente os workflows após o último commit antes de considerar a compilação confirmada.
- Ainda não foi feita validação visual em aparelho real, browser desktop, tablet ou landscape.
- A implementação de movimento do player é apenas um primeiro refinamento; não é a reformulação final do player.


============================================================
27. AJUSTE APÓS TESTE DE TYPESCRIPT (03/12/2026)
============================================================

O workflow run 47217123603 (commit e07b7d696ed16beb5d0bccec071cf8b3ed139a11) falhou no passo TypeScript check.
Causa exata: a propriedade 'renotify' não existe no tipo NotificationOptions configurado pelo projeto.
Correção:
- Removida somente a propriedade 'renotify' de NotificationOptions em src/context/AppContext.tsx.
- Título, corpo genérico e tag da notificação privada foram mantidos.
- Commit corretivo: 48d501fd640602f57b95c1d4474c3068a5c12eea.
Aguardando/consultar novo workflow para confirmar TypeScript e build após a correção.
Não considerar o erro resolvido até a validação passar.


VALIDAÇÃO APÓS A CORREÇÃO:
- Novo workflow: run 47217242593.
- TypeScript check: SUCCESS.
- Production build: SUCCESS.
- Deployment Vercel do commit 48d501fd640602f57b95c1d4474c3068a5c12eea: READY.
- Deployment ID: dpl_6XW2DsyD3K4SKKHVp9MrFYqqdYsY.
- URL direta: https://gabriel-samella-bmfs-3vv8cfit1-daigrok.vercel.app
- Alias da branch: https://gabriel-samella-bmfs-git-redesign-nosso-mundo-evolucao-daigrok.vercel.app
- Produção continua intacta.


============================================================
28. HISTÓRICO DO VISUALIZADOR DE FOTOS (03/12/2026)
============================================================

Foi identificado um caso que poderia quebrar a navegação desejada:
- O visualizador de fotos é um modal global controlado por selectedPhoto, não uma extendedView.
- O botão Voltar do navegador/Android antes poderia mudar a página do app enquanto o visualizador continuava aberto, em vez de fechar primeiro a foto.

Correção aplicada:
- src/App.tsx: o listener popstate agora verifica selectedPhoto. Se o visualizador estiver aberto, fecha primeiro a foto e restaura uma entrada de histórico para a view atual. A ação Voltar seguinte pode então navegar para a view anterior.
- Commit: 86a32120147767f930dca7f1e68ec19dd1fdec5d.

Atenção:
- Essa mudança precisa ser testada em Android real e desktop.
- Testar: Home > miniatura > abrir foto > botão voltar do navegador; Galeria > abrir foto > botão voltar; fechar com X/Escape; próximo/anterior foto; voltar depois para a página anterior.
- Não considerar a navegação totalmente resolvida até testar esses fluxos.


============================================================
29. CHAT EM TELA AMPLA (03/12/2026)
============================================================

- src/components/views/ChatView.tsx: removido o limite estreito max-w-xl. O chat agora usa toda a largura disponível do contêiner principal (que por sua vez é limitado e centralizado em App.tsx), com max-w-none.
- Altura passou a usar 100svh e recebeu uma compensação menor de padding inferior em desktop, já que a barra inferior mobile fica oculta em telas lg.
- Objetivo: aproximar o chat de uma experiência de tela cheia em desktop, sem transformá-lo num cartão estreito.
- Commit: 303fb937d70a29865cce63ebd54b0cc025ff40a8.
- Validar teclado, rolagem das mensagens, composer, painel de chamada, mobile portrait/landscape e desktop antes de considerar concluído.


VALIDAÇÃO DO CHAT EM LARGURA TOTAL:
- Workflow run 47217527010 (commit 303fb937d70a29865cce63ebd54b0cc025ff40a8): TypeScript check SUCCESS e Production build SUCCESS.
- Vercel deployment dpl_9HL8bw3NRFfjkD5xAZmeoqprGetz: READY.
- URL: https://gabriel-samella-bmfs-kjgkpgol4-daigrok.vercel.app
- Alias da branch: https://gabriel-samella-bmfs-git-redesign-nosso-mundo-evolucao-daigrok.vercel.app
- A confirmação é de compilação e publicação, não de teste visual em dispositivo real.


============================================================
30. FUNDO CINEMATOGRÁFICO E MICROINTERAÇÕES DA HOME (03/12/2026)
============================================================

Objetivo:
Aproximar a home de uma experiência premium, sem trocar as fotos reais do casal, sem alterar conteúdo/textos já aprovados e sem introduzir efeitos pesados para celular.

Alterações:
- src/components/BackgroundSlideshow.tsx:
  - Troca de foto do fundo passou de 8,5 s para 12 s, com transição de opacidade de 2,8 s.
  - Movimento Ken Burns lento e discreto (escala e deslocamento horizontal) em loop de 30 s.
  - Respeita prefers-reduced-motion: sem troca automática e sem movimento de escala/deslocamento quando a preferência de movimento reduzido está ativa.
  - Sobreposições foram refinadas com vinheta horizontal/vertical, luz ambiente violeta e dourada muito suave e sombra interna; objetivo é dar profundidade sem esconder as fotos.
  - Não adiciona vídeo, biblioteca, partículas extras ou requisições externas.
  - Commit: 0f9c4068d7c4606252d60dac175b005b08a343af.
- src/components/HomeView.tsx:
  - Hero de boas-vindas recebe entrada suave de opacidade e deslocamento vertical, respeitando prefers-reduced-motion.
  - Cards da Roleta Diária, Lista de Desejos e Calendário receberam classe de interação compartilhada.
  - Commit de aplicação inicial: 249905492572033df355310c12e4fc406b1a6714.
  - Commit de correção dos atributos JSX antes da validação: 3ebc3a33b21f58e5499db5ef22a868a2072f7926.
- src/index.css:
  - Nova classe .nm-home-card com elevação de 3px, transição longa e suave, sombra violeta discreta, estado ativo e foco visível.
  - Hover só é ativado em dispositivos com hover e sem preferência de movimento reduzido.
  - Commit: 94b3f1a12b922c44455aea870021e9b32a02149e.

Cuidados:
- Não chamar isso de redesign final da home; é uma primeira camada de refinamento visual e movimento.
- Conferir no preview a legibilidade das fotos de fundo, contraste do hero, animação no Android e em desktop.
- Validar se o intervalo de 12 s e a duração de 30 s não causam mudanças visuais desconfortáveis.
- Produção permanece sem alterações; trabalho somente na branch redesign/nosso-mundo-evolucao.


Complemento da seção 30:
- src/components/HomeView.tsx: os ícones das ações Roleta Diária, Lista de Desejos e Calendário receberam a classe nm-home-card-icon.
  Commit: 2111a9a4e11a3bc15bf30e342ad832e22ba46d29.
- src/index.css: movimento curto e lento dos ícones em hover, com sombra discreta; desativado quando prefers-reduced-motion está ativo.
  Commit: 39cfd086117c1a136d8a22469d4148625f3d955f.

Histórico de validação intermediária:
- O deployment dpl_2PquknZXgmdggJ8kcjcRDxBZ47tf do commit 94b3f1a12b922c44455aea870021e9b32a02149e falhou porque os atributos className dos cards estavam malformados no primeiro patch.
- O JSX foi corrigido no commit 3ebc3a33b21f58e5499db5ef22a868a2072f7926 e conferido diretamente no arquivo.
- O deployment do commit fd88bfe93693157ebdc63d15e7c3f209e78b58b6 foi criado, mas estava QUEUED na última consulta. As alterações seguintes (ícones e CSS) ainda precisam de uma publicação/validação atualizada.
- Não marcar a tarefa como concluída até o TypeScript/build e o deployment mais recente estarem READY.


============================================================
32. TRANSIÇÃO ENTRE TELAS E RESPOSTA DA NAVEGAÇÃO (03/12/2026)
============================================================

Problema:
- O roteador visual em src/App.tsx usava AnimatePresence mode="wait", aguardando a saída completa da tela anterior antes de montar a próxima. Isso podia parecer uma pausa/travamento ao tocar na barra inferior.

Correção:
- Troca para mode="sync", permitindo a sobreposição curta necessária para um crossfade contínuo.
- Removido deslocamento vertical de entrada/saída; agora a transição usa somente opacidade.
- Duração reduzida de 0,38 s para 0,22 s.
- useReducedMotion passou a ser respeitado: duração zero e sem animação inicial para quem prefere movimento reduzido.
- Arquivo: src/App.tsx.
- Commit: 3f0bdcc632c89a40faa914a56a3a9bce296dfc12.

Validação necessária:
- Alternar repetidamente entre Início, Fotos, Música e Chat no Android.
- Verificar se não há flash branco, sobreposição de conteúdo ou clique duplicado durante a troca.
- Testar navegação pelo menu lateral no desktop.


============================================================
33. PLAYER: CONTROLE DE PROGRESSO E TEXTO MAIS NATURAL (03/12/2026)
============================================================

- src/components/MiniMusicPlayer.tsx:
  - A barra de progresso clicável foi substituída por input type="range", com rótulo acessível, suporte a teclado e toque, e seek via realAudio.seek.
  - O controle mantém a posição atual limitada à duração disponível.
  - O estado vazio deixou de falar em YouTube/MP3 e agora usa a frase "As músicas que fazem parte da nossa história ficam reunidas aqui."
  - O botão passou a dizer "Explorar músicas".
  - Commit: b435b7b4fe878bd28ec13845ff8b6d73589ce753.
- src/index.css:
  - Estilo personalizado do controle com trilha gradiente, indicador branco, foco visível e compatibilidade WebKit/Firefox.
  - Commit: 079ad5ccc20b6599da1d594cdedfb1ed6afb6cdb.

VALIDAR:
- Arrastar o controle com o dedo no Android.
- Usar setas do teclado e Tab no desktop.
- Confirmar seek durante reprodução, pausado, música recém-carregada e duração ainda não conhecida.
- Verificar que o controle não dispara a abertura da página de Música nem interfere no play/pause.
- Esse é um refinamento funcional/visual inicial, não o redesenho completo do player.


============================================================
34. LOJA: DIFERENCIAR VISUALMENTE OS MODELOS DE SOFÁ (03/12/2026)
============================================================

Diagnóstico:
- A lista HOUSE_FURNITURE_CATALOG já continha modelos diferentes (sofá 3 lugares, sofá em L, namoradeira, puff e chaise), cada um com modelVariant/targetId próprio.
- O componente StoreItemArtwork.tsx, porém, desenhava todos os itens da categoria sofas com a mesma ilustração genérica. Assim, a loja parecia mostrar o mesmo sofá repetido com cores diferentes.

Correção:
- Criadas ilustrações SVG distintas conforme targetId:
  - house-sofa-lshape: sofá em L.
  - house-loveseat: namoradeira compacta.
  - house-beanbag: puff arredondado.
  - house-chaise: chaise longue.
  - house-sofa: mantém o sofá de três lugares.
- Não foram apagados produtos, IDs, preços, compras ou dados salvos.
- Não foram alterados os modelos GLB nem alegado que essas ilustrações 2D sejam modelos 3D.
- Arquivo: src/components/store/StoreItemArtwork.tsx.
- Commits: 554dcaa6bdf48c5eb7e360ddbeca4d788356a3af e 704aae3851f5b482cc97b2c9f40835d4691c7d71.

VALIDAR:
- Loja > Casa 3D > Sofás & Puffs.
- Conferir se os cinco produtos aparecem com silhuetas realmente diferentes em card e modal.
- Conferir se a personalização de cor ainda altera a cor do modelo ilustrado e se compra/equipamento continuam iguais.


============================================================
35. LOJA RESPONSIVA PARA MONITORES GRANDES (03/12/2026)
============================================================

- src/components/views/StoreView.tsx:
  - Grid da loja agora usa 1 coluna no mobile, 2 em telas pequenas/médias, 3 em telas XL e 4 em 2XL.
  - Mantém a área de conteúdo dentro do limite global da aplicação; não cria cards gigantes nem estica a interface inteira.
  - Animação hover dos cards ficou um pouco mais perceptível, mas continua curta e discreta.
  - useReducedMotion agora desativa a animação de hover quando necessário.
  - Commit: 0ed3b3effeea276f075facd34518b15d4bc9cb7d.

VALIDAR:
- Loja em 360–430px, tablet, notebook 1366px e desktop 1920px.
- Confirmar legibilidade dos títulos, arte, preços e botões em 3/4 colunas.
- Confirmar que filtros, pesquisa, modal, compra, personalização e saldo continuam funcionando.


============================================================
36. PARTÍCULAS SAZONAIS MAIS DELICADAS E LEVES (03/12/2026)
============================================================

- src/components/AmbientParticlesCanvas.tsx:
  - Reduzida a quantidade de partículas em todos os modos; no modo neve, de 42 para 22 no mobile e de 78 para 38 no desktop.
  - Flocos ficaram menores e menos opacos; raio visual reduzido.
  - Pétalas, brasas e confetes também tiveram a quantidade moderada para evitar excesso sobre o conteúdo.
  - Loop de desenho limitado a 30 FPS no mobile e 45 FPS em telas maiores, com ajuste pelo tempo decorrido para manter velocidade visual consistente.
  - Não foi removido o canvas nem os eventos sazonais.
  - Commit: ecbe2724c39dc5a0f6001ce10a5b4094c470ed54.

VALIDAR:
- Ativar evento de Natal/neve e conferir que os flocos não cobrem texto, botões, fotos ou o personagem.
- Testar mobile de entrada e desktop.
- Verificar se não há salto de velocidade ao redimensionar a janela e se o canvas permanece atrás dos controles.
- Comparar fluidez e consumo de bateria em aparelho real.


============================================================
37. ARMÁRIO DOS PETS: PRÉVIAS VISUAIS DOS ACESSÓRIOS (03/12/2026)
============================================================

Problema identificado:
- O armário dos pets mostrava um ícone genérico de 40x40 para cada item. Chapéus, óculos, roupas e acessórios ficavam representados por símbolos pouco informativos, mesmo quando a loja já possuía ilustrações próprias.

Alteração:
- src/components/views/KittenView.tsx:
  - Importa StoreItemArtwork, o mesmo componente de arte de produto usado pela loja.
  - Substitui o ícone genérico por uma prévia maior em painel com fundo profundo, brilho radial discreto, textura pontual e moldura fina.
  - A prévia recebe a cor salva do acessório (accessoryColors/defaultColor), mantendo o seletor de cor e o estado de equipamento existentes.
  - Mantidos filtros, IDs, preços, compras, permissões de espectador e ações de equipar.
  - Commit: f7e43fabfb059898b0bd6bb03f38cf2a1590dc6d.

Limite conhecido:
- As ilustrações continuam sendo artes SVG 2D de catálogo; esta mudança não cria acessórios GLB nem altera a geometria real do pet.
- Próxima evolução visual deve diferenciar os desenhos por tipo/modelo (ex.: coleira, gravata, laço, mochila, coroa, chapéu) e depois ligar acessórios 3D reais ao esqueleto/slots do pet quando houver assets compatíveis.

VALIDAR:
- Abrir Pets > Armário em mobile e desktop.
- Conferir prévias de chapéus, óculos, roupas, coleiras e acessórios.
- Trocar cor, equipar/remover, alternar pet e confirmar que os dados persistem.
- Confirmar que a grade não fica alta demais no celular e que o botão de equipar continua visível sem rolagem excessiva.


============================================================
38. ILUSTRAÇÕES INDIVIDUAIS PARA ACESSÓRIOS DO PET
============================================================

Data: 03/12/2026
Arquivo alterado: src/components/store/StoreItemArtwork.tsx
Commit: 9d279d6f09eb6c3158e90064b7137ecf27540dfd

Ajuste:
- Substituídas ilustrações genéricas repetidas por desenhos SVG específicos para os itens do guarda-roupa, identificados pelos IDs já existentes.
- Chapéus agora diferenciam chapéu de mago, cowboy, gorro, boina, festa, tiara floral e boné.
- Óculos diferenciam armação de coração, redonda e aviador.
- Coleiras diferenciam gravata borboleta, gravata social, cachecol, pérolas e coleira com pingente.
- Roupas diferenciam vestido, smoking, pijama, jaqueta, suéter e peças casuais/moletom.
- Acessórios diferenciam asas, mochila, fones e capa.
- Mantidos os IDs, slots, cores personalizadas e o fluxo existente de compra/equipamento; nenhuma alteração foi feita nos dados persistidos.

Validação pendente:
- Conferir visualmente a grade do guarda-roupa no preview mobile e desktop.
- Confirmar que cada ilustração aparece corretamente com cores personalizadas e que equipar/remover continua funcionando.
- A alteração é arte SVG de catálogo; não representa ainda acessórios 3D aplicados ao modelo GLB.


============================================================
38. REFINO DOS DESENHOS DO GUARDA-ROUPA DOS PETS — 03/12/2026
============================================================

Arquivo alterado:
- src/components/store/StoreItemArtwork.tsx

O que mudou:
- O laço de cetim agora tem ilustração própria, com duas alças, nó e pontas, em vez de cair no desenho genérico de coroa.
- A Coroa Imperial ganhou uma silhueta de coroa com pontas e detalhes dourados, separada dos demais chapéus.
- A Camiseta Love 12/06 ganhou desenho próprio com gola, coração e a data do casal, em vez de compartilhar a arte genérica de moletom/camiseta.

Preservação:
- Nenhum item foi removido ou renomeado.
- Nenhum preço, compra, saldo, cor salva, equipamento ou regra de inventário foi alterado.
- As alterações são apenas de apresentação SVG no preview do guarda-roupa/loja.

Commit:
- 941db457bbedf26355721cb3af919ba762c61d6d

Validação pendente:
- Conferir visualmente no preview os três itens em celular e desktop.
- Confirmar que a cor personalizada continua aplicada e que equipar/desquipar mantém o comportamento atual.
- O desenho é uma prévia 2D; não representa ainda acessórios 3D aplicados ao modelo GLB do pet.


============================================================
39. ACESSÓRIOS EXCLUSIVOS DO PET — 03/12/2026
============================================================

Arquivo alterado:
- src/components/store/StoreItemArtwork.tsx

O que mudou:
- Óculos Aviador VIP agora têm lentes em formato aviador, ponte e hastes próprias; não reutilizam a arte dos óculos redondos.
- Coleira com Pingente Coração agora mostra uma coleira curva e medalha dourada com coração, distinta de gravatas, cachecóis e colares de pérolas.

Preservação:
- Nenhum item, identificador, preço ou regra de inventário foi alterado.
- A cor escolhida continua alimentando a arte do acessório.
- Alteração somente visual; ainda não aplica esses acessórios como geometria 3D no pet.

Commit:
- 3ee76af23e0e362fdd7412a4b8d3f47c6312ef4e

Validação pendente:
- Conferir no preview os dois itens e a troca de cores.
- Verificar responsividade da grade do guarda-roupa.


Ajuste de integração no mesmo refinamento (commit 977b2c8283a176a768a81c286d221cd51e12d05b):
- A conferência do catálogo mostrou que StoreItemArtwork usa os IDs reais (item.id), não os títulos.
- Corrigidos os seletores para reconhecer item-cat-sunglasses e item-pet-heart-collar. Assim, as duas ilustrações específicas são acionadas pelos itens existentes no catálogo.

============================================================
40. REFINO RESPONSIVO DO ARMÁRIO DOS PETS — 03/12/2026
============================================================

Arquivos alterados:
- src/components/views/KittenView.tsx

O que mudou:
- Grade do armário passa de duas colunas fixas para duas no celular e três em telas maiores.
- Área de ilustração ganha um pouco mais de espaço para facilitar a leitura dos acessórios.
- Títulos podem ocupar duas linhas sem cortar nomes longos.
- Filtro de slot “Gravatas” passa a “Coleiras”, nome mais coerente com os itens que aparecem nessa categoria.
- Botão de equipamento ganha estado visual mais claro e atributo aria-pressed ligado ao estado equipado.

Preservação:
- Nenhum ID, preço, saldo, item comprado, cor, filtro de inventário ou regra de equipamento foi removido.
- As ações existentes de equipar e acesso à loja foram mantidas.

Validação pendente:
- Conferir o armário em celular estreito, celular em paisagem e desktop.
- Testar filtros, seletor de cor, compra na loja e equipar/desquipar.
- A prévia permanece 2D; acessórios 3D no modelo ainda dependem de identificar o renderer e os pontos de encaixe do GLB.

============================================================
41. CORREÇÃO DE COLISÃO NO CATÁLOGO DE ACESSÓRIOS — 03/12/2026
============================================================

Arquivo alterado:
- src/components/store/StoreItemArtwork.tsx

Correção:
- O identificador item-pet-heart-collar contém “heart” e estava sendo capturado antes da condição específica da coleira. Isso podia exibir a ilustração de óculos de coração no item de coleira.
- A condição dos óculos de coração agora exclui IDs com “collar”, permitindo que o pingente/coleira seja tratado pela condição própria.
- O chapéu de mago já possui ID item-pet-wizard-hat e encontra a condição wizard existente; não foi necessário alterar essa arte.

Preservação:
- Nenhum ID, preço, inventário, compra ou regra de equipamento foi alterado.

Validação pendente:
- Conferir visualmente os cards do armário e da loja na prévia após a implantação.


============================================================
42. DIAGNÓSTICO REAL DA INTEGRAÇÃO GLB — PET, CASA E AQUÁRIO (04/12/2026)
============================================================

Pedido retomado por Gabriel:
- O menu de pets separado por categorias foi aprovado e deve ser preservado exatamente como base de navegação/armário. O problema não é o menu: é o modelo do animal exibido, que ainda não corresponde ao GLB real solicitado.
- A casa pode manter o ambiente ao redor que já existe, mas Gabriel prefere um GLB completo no centro da cena.
- O aquário também deve priorizar um GLB central, em vez de depender apenas da composição 3D procedural atual.
- A árvore continua entre as prioridades de integração GLB.

Inspeção feita diretamente na branch redesign/nosso-mundo-evolucao:
1. PET
- src/data/initialData.ts define DEFAULT_PET_GLB_URLS.cat como https://skfb.ly/pQwNL. Isso é um link curto do Sketchfab, não um arquivo .glb direto.
- src/components/pets/ModelViewerPetStage.tsx contém isLikelyHtmlPageUrl(), que rejeita links skfb.ly/sketchfab.com como fonte GLB direta.
- src/components/views/KittenView.tsx passa resolvePetGlbUrl(currentPetType, config) ao ModelViewerPetStage e usa PetCanvas3D como fallback.
- src/components/3d/PetCanvas3D.tsx constrói uma representação 3D procedural por espécie. Ela não é o GLB original do pet.
- Consequência: o fluxo atual não comprova nem entrega o GLB do gatinho. O fallback procedural explica por que a prévia pode continuar mostrando um pet que não parece o modelo solicitado, mesmo com o armário melhorado.
- O armário categorizado e as artes de catálogo 2D são uma camada separada; não devem ser confundidos com o modelo 3D do animal nem tratados como integração GLB.

2. CASA
- src/components/views/DreamHouseView.tsx usa DreamHouseWorld3D e DreamHouseCanvas3D. Não foi localizada referência a um GLB central da casa na configuração atual.
- O objetivo de Gabriel é preservar o entorno aproveitável e substituir/adicionar o elemento central por um modelo GLB completo, sem reintroduzir menus antigos de cômodos como substituto do modelo pedido.

3. AQUÁRIO
- src/components/views/AquariumView.tsx usa src/components/3d/AquariumCanvas3D.tsx.
- A cena atual é construída pelo canvas 3D do próprio app; não foi localizado um GLB de aquário conectado ao visualizador.
- Objetivo: GLB central completo, mantendo os recursos de cuidado/interação existentes quando compatíveis e sem usar peixes redondos/cartoon como substitutos visuais.

4. ASSETS E BLOQUEIO
- A árvore de arquivos da branch foi inspecionada; não há arquivos .glb/.gltf versionados no repositório neste momento.
- O histórico anterior registra os arquivos otimizados forest_house_mobile.glb e stylized_tree_diorama_mobile.glb (casa e árvore), mas não registra um arquivo pet GLB com nome ou URL confirmados.
- O histórico registra que o bucket Supabase pet-assets foi criado, porém o GLB do pet ainda não havia sido carregado/conectado na última tentativa documentada.
- Portanto, não inventar URL, não apontar o Sketchfab como se fosse o GLB, não substituir por outra ilustração e não declarar a integração concluída sem localizar/validar os arquivos binários reais.

Próxima execução técnica:
- Localizar/reobter os binários GLB reais já enviados por Gabriel e verificar seus nomes, tamanho, validade glTF, animações e compatibilidade mobile.
- Conectar o GLB do pet como fonte real no ModelViewerPetStage; manter PetCanvas3D apenas como fallback de contingência, nunca como apresentação final declarada.
- Investigar pontos de encaixe/estrutura do modelo antes de implementar acessórios 3D; não fingir que os SVGs 2D do armário estão aplicados ao corpo do pet.
- Integrar o GLB central da casa e do aquário sem apagar as interações e estados já existentes que possam ser preservados.
- Manter todas as alterações na branch de trabalho; não publicar na produção.

Arquivos inspecionados nesta análise:
- src/components/pets/ModelViewerPetStage.tsx
- src/components/views/KittenView.tsx
- src/components/3d/PetCanvas3D.tsx
- src/data/initialData.ts
- src/components/views/DreamHouseView.tsx
- src/components/3d/DreamHouseWorld3D.tsx
- src/components/3d/DreamHouseCanvas3D.tsx
- src/components/views/AquariumView.tsx
- src/components/3d/AquariumCanvas3D.tsx

Status desta seção:
- Diagnóstico de arquitetura concluído.
- Nenhuma alteração visual foi feita nesta etapa, pois ainda não foi localizado o binário GLB real do pet/casa/aquário na branch. Evitar um novo fallback visual que apenas repita o problema relatado.
- Integração real e validação visual continuam pendentes.


============================================================
43. PET GLB REAL LOCALIZADO E CONECTADO À BRANCH (04/12/2026)
============================================================

Descoberta que corrige a pendência descrita na seção 42:
- O arquivo do gatinho estava no projeto Supabase separado chamado "Cat.gls", ref nigimqjplcczxcbygjba, e não no bucket pet-assets do projeto principal.
- Bucket público: Cat.
- Objeto confirmado em storage.objects: cat__toon_animated.glb.
- Tipo MIME: model/gltf-binary.
- Tamanho registrado no Storage: 1.005.628 bytes (aprox. 0,96 MiB).
- URL pública direta usada no app:
  https://nigimqjplcczxcbygjba.supabase.co/storage/v1/object/public/Cat/cat__toon_animated.glb

Arquivos alterados na branch redesign/nosso-mundo-evolucao:
1. src/data/initialData.ts
- DEFAULT_PET_GLB_URLS.cat agora aponta para o arquivo GLB direto no Supabase Storage.
- INITIAL_COUPLE_CONFIG.customGlbModels.pets.cat também passa a usar a URL direta.
- resolvePetGlbUrl valida fontes remotas como .glb/.gltf ou uploads locais idb://.
- Se uma configuração antiga salva ainda contiver o link curto skfb.ly do Sketchfab, ela deixa de bloquear o modelo padrão válido: o resolver ignora a URL que não é arquivo GLB direto e usa o fallback oficial.

2. src/components/pets/ModelViewerPetStage.tsx
- O fallback padrão do visualizador foi trocado do link Sketchfab para o GLB público direto.
- Nome da constante atualizado para DEFAULT_CAT_GLB_URL.
- O visualizador nativo <model-viewer> continua sendo o renderer; não foi adicionado iframe, branding ou controles externos do Sketchfab.

Commits:
- f79c30d6b829fe60ae9b04a1af98d3cb30229554 — conectar URL GLB e validar fontes antigas.
- 7640d4ca7e690efe2fa129810e32abc5fede7aea — atualizar a fonte padrão do visualizador.

Validação disponível:
- Confirmado via metadados do Supabase Storage que o objeto existe, é público, tem MIME model/gltf-binary e tamanho aproximado de 0,96 MiB.
- A URL é um endpoint público direto de arquivo GLB e não um link de página Sketchfab.

Validação ainda pendente:
- O binário não foi inspecionado localmente nesta etapa; não afirmar ainda que todas as animações, materiais e enquadramento foram visualmente aprovados.
- Conferir carregamento real no browser e nomes dos clips disponíveis no modelo.
- Conferir a prévia Vercel após nova implantação. O limite diário de criação de deployments já havia bloqueado a atualização anterior; commits GitHub não equivalem a deployment publicado.

Importante:
- O menu do pet por categorias continua aprovado e não foi alterado nesta integração.
- Nenhum item, preço, saldo, compra, progresso, estado de cuidado ou cor foi modificado.
- Acessórios ainda não foram anexados geometricamente ao GLB; o armário mantém as artes de catálogo existentes até a inspeção da hierarquia e dos pontos de encaixe do modelo.
- Esta integração não conclui ainda casa, aquário ou árvore. Eles continuam pendentes de localizar e conectar seus GLBs centrais.


============================================================
44. FALLBACK PROCEDURAL NÃO DEVE OCULTAR FALHA DO PET GLB (04/12/2026)
============================================================

Arquivo alterado:
- src/components/views/KittenView.tsx

Mudança:
- Na visualização principal de design do pet, o fallback antigo renderizava PetCanvas3D quando o GLB ainda não estava resolvido ou falhava ao carregar.
- Esse fallback fazia o usuário continuar vendo um animal procedural, sem distinguir a falha de carregamento do GLB verdadeiro.
- O fallback da visualização principal agora é um estado discreto de carregamento/indisponibilidade, sem desenhar outro animal no lugar do modelo solicitado.
- PetCanvas3D continua preservado no modo 3D separado já existente; não foi removido do projeto nem das interações que pertencem a esse modo.
- O menu do armário por categorias e suas ações não foram alterados.

Commit:
- 3e62a80d7f30af821aa604b44f4c53bf8a0b3091

Validação pendente:
- Abrir a prévia e confirmar que o GLB carrega de fato; caso não carregue, a tela deixa de mascarar a falha com um gato procedural.
- O texto de estado é temporário e não representa a validação visual do modelo.


Correção técnica adicional da seção 43 (04/12/2026):
- O validador de URL GLB em src/data/initialData.ts foi simplificado para evitar ambiguidades de escape em regex.
- Agora aceita uploads locais idb:// e URLs HTTP(S) cujo caminho termina em .glb ou .gltf, ignorando query strings e fragmentos ao validar a extensão.
- Commit: 81b8bfbf680134907281ab7ad7bd7ab5cde7e6d0.


============================================================
45. BRIEF MESTRE DE CONTINUIDADE E ORDEM DE ENTREGA (04/12/2026)
============================================================

Objetivo do projeto:
Entregar Nosso Mundo ♡ como experiência romântica interativa premium, responsiva e fluida, sem custo adicional, preservando os dados e recursos existentes. O usuário não é programador; alterações devem ser feitas diretamente na branch de trabalho e registradas neste README.txt.

Restrições obrigatórias:
- Trabalhar somente na branch redesign/nosso-mundo-evolucao; nunca publicar mudanças diretamente na produção.
- Não criar novos projetos Vercel de teste.
- Não remover funcionalidades, histórico, compras, saldo, pets, árvore, player, fotos, chat ou integrações sem autorização explícita.
- Não substituir modelos GLB pedidos por ilustrações, geometrias procedurais ou páginas externas. Visualizador 3D nativo, sem iframe, logos, marcas d'água ou controles do Sketchfab.
- O armário de pets separado por categorias foi aprovado: preservar sua organização e navegação.
- Não alterar a tela de login até Gabriel enviar a captura da referência desejada. A tela de login foi temporariamente removida e poderá voltar depois.
- Não pedir ao usuário para copiar código de outra IA sem antes analisar arquitetura, código e compatibilidade. Se uma IA externa for necessária, fornecer prompt pronto e nome da ferramenta; revisar integralmente a resposta antes de integrar.
- Toda mudança relevante deve ser registrada aqui com arquivos, comportamento, commit, validação real e pendências.

Direção visual aprovada como objetivo, não como cópia de referência:
- Qualidade de site premium, animações suaves e deliberadas, transições consistentes, ícones com presença visual e tipografia/copy bem acabadas.
- Mobile-first, mas desktop deve ocupar a tela com composição editorial equilibrada, sem esticar o layout móvel nem transformar os cards em blocos gigantes. Paisagem mobile e desktop não podem cortar conteúdo.
- Melhorar home, player, loja, galeria, jogos, cronômetro, navegação inferior, mascote sazonal, neve/partículas, microinterações e textos de interface.
- Remover textos instrucionais óbvios e rótulos técnicos confusos para Samella (ex.: “Adicionar ZIP”).
- O mascote da home deve ser um NPC com personalidade, humor, animações contextuais e memória de interações, respeitando limites de área clicável e sem bloquear abas fora da home. Personagens e biomas podem mudar por evento/estação; efeitos precisam ser leves para celular.
- Fotos em cards da home podem usar efeito de repouso/escurecimento e despertar por toque/rolagem. A galeria e seu visualizador precisam de composição própria e navegação que preserve a seção anterior.
- Loja: eliminar sensação de catálogo inflado por duplicatas que só mudam de cor; itens devem ter identidade visual e variantes significativas. A ideia de móveis editáveis por GLB permanece como direção futura, sem prometer integração automática de modelos da web.

Prioridade técnica de modelos 3D:
1. PET: GLB cat__toon_animated.glb encontrado no Supabase público Cat.gls e já conectado na branch. Confirmar visualmente o carregamento e clips; depois investigar encaixes reais de acessórios. Não voltar a mascarar falha com PetCanvas3D no modo principal.
2. CASA: preservar entorno aceitável e integrar GLB completo como foco central; não reintroduzir antigos menus extensos de cômodos como substituto do modelo.
3. AQUÁRIO: integrar GLB central de aquário e peixes proporcionais/realistas, preservando interações compatíveis.
4. ÁRVORE: GLB de diorama com morrinho/base natural, árvore protagonista e coração G+S; mensagens em elementos naturais sem repetição.

Ordem de execução para prazo curto:
A. Fechar e validar o pet GLB real na prévia.
B. Localizar e conectar GLBs reais da casa, aquário e árvore, priorizando o que já existe antes de criar assets novos.
C. Fazer passes de qualidade de alto impacto: home/mascote/partículas, player, loja, galeria, jogos e navegação, sem refazer a arquitetura inteira.
D. Quando chegar a referência da tela de login, desenhar e implementar a nova tela mantendo autenticação/fluxos existentes que serão reativados.
E. Executar QA por rota e viewport: celular estreito, paisagem, tablet e desktop; testar navegação, áudio, fotos, estado persistente, compras, pets, árvore, chat e console/build.

Prompt mestre preparado para eventual IA externa (usar somente quando houver tarefa visual específica e depois de fornecer as referências):
“Analise primeiro a arquitetura e os componentes existentes deste projeto React/Vite. Não crie um projeto novo, não remova recursos, não altere banco de dados, autenticação, estado persistente ou integrações. Preserve a identidade e os textos já aprovados. Implemente somente a tarefa visual solicitada, com acabamento premium, animações suaves, acessibilidade, reduced-motion, responsividade mobile/desktop/paisagem e desempenho em dispositivos móveis. Não use placeholders genéricos para modelos GLB. Antes de propor código, identifique os arquivos e dependências reais; entregue alterações pequenas e compatíveis, explique riscos e como validar. Não invente assets nem URLs. Não faça deploy nem toque na produção.”

Status desta seção:
- Diretrizes reunidas para orientar as próximas conversas e ferramentas de IA.
- Login intencionalmente aguardando a imagem de referência de Gabriel.
- O trabalho técnico continua na branch de teste; nenhum deploy de produção autorizado.


============================================================
46. RETOMADA E VERIFICAÇÃO DA PRÉVIA / BUSCA DOS GLBs (04/12/2026)
============================================================

Retomada após o envio das duas referências visuais:
- Referência do site de buquê: usar somente como referência de qualidade profissional, profundidade, animações fluidas, partículas e acabamento. Não copiar a composição ou o conteúdo.
- Captura do Nosso Mundo: preservar a identidade romântica roxa e os módulos existentes; aprimorar a Home sem substituir por dashboard genérico.
- As duas imagens devem acompanhar o brief mestre quando houver migração para outra conversa.

README e branch:
- README.txt foi relido diretamente da branch redesign/nosso-mundo-evolucao.
- O arquivo contém as seções anteriores até a seção 45; nenhuma seção anterior foi substituída.
- HEAD/preview verificado no Vercel: commit 3d5465e89d0bb8202158b6cd53055ef694137dc1.
- Deployment: dpl_44TXCQAMSLzHmg1ETiRgsVuiK98D.
- Estado: READY (preview).
- URL direta: https://gabriel-samella-bmfs-4qmn1fa6v-daigrok.vercel.app
- Alias da branch: https://gabriel-samella-bmfs-git-redesign-nosso-mundo-evolucao-daigrok.vercel.app
- Esse deployment é de preview e não altera a produção.

Busca adicional de assets:
- Pesquisa no repositório por arquivos .glb não retornou arquivos versionados.
- Pesquisa pelos nomes forest_house_mobile.glb e stylized_tree_diorama_mobile.glb também não retornou arquivos correspondentes no índice do GitHub.
- Isso não prova que os binários não existam no Drive, em armazenamento externo, em outra branch ou em outro projeto Supabase.
- A URL pública do cat__toon_animated.glb continua registrada na seção 43, mas o navegador de pesquisa não conseguiu abrir o binário e o ambiente de execução não conseguiu resolver o domínio para baixá-lo nesta etapa.
- Portanto, nesta retomada não foi possível validar visualmente o gato, listar seus clips diretamente do binário ou confirmar que casa/árvore estão no mesmo bucket.
- Não foram inventadas URLs nem enviados arquivos novos ao Storage.

Limitação de inspeção visual:
- A ferramenta de leitura do navegador conectado não estava disponível nesta sessão por falta do contexto de navegador de origem.
- A abertura direta da URL da prévia e do binário GLB pela ferramenta web retornou erro de acesso.
- O estado READY confirma que a implantação de preview foi concluída; não substitui QA visual e funcional no navegador.

Próximos passos sem alterar produção:
1. Abrir a prévia READY e confirmar o carregamento do gato GLB no fluxo principal.
2. Inspecionar os objetos do bucket Cat e verificar se ele aceita armazenar os GLBs da casa e da árvore, sem sobrescrever o gato.
3. Procurar os arquivos anteriores também no Drive compartilhado e em possíveis branches/armazenamentos externos.
4. Só depois de localizar os binários, validar cabeçalho, tamanho, estrutura glTF, materiais e animações e integrar os modelos reais.
5. Manter o login intocado até Gabriel enviar a referência específica dessa tela.

Status:
- Prévia de branch confirmada READY.
- Busca GitHub por GLBs não encontrou os arquivos de casa/árvore.
- Inspeção do binário e validação visual do pet continuam pendentes.
- Nenhuma alteração de código ou produção foi feita nesta retomada.


============================================================
47. INSPEÇÃO DIRETA DO STORAGE SUPABASE — CAT / PET-ASSETS (04/12/2026)
============================================================

Consulta somente de leitura realizada diretamente em storage.objects e storage.buckets nos dois projetos Supabase acessíveis.

Projeto separado:
- Nome: Cat.gls
- Ref: nigimqjplcczxcbygjba
- Bucket Cat: público (public=true).
- Limite de tamanho do bucket: não definido (file_size_limit=null).
- Lista de MIME permitidos: não definida (allowed_mime_types=null).
- Objeto GLB localizado: Cat/cat__toon_animated.glb.
- MIME registrado: model/gltf-binary.
- Tamanho: 1.005.628 bytes.
- Os outros objetos desse projeto são arquivos de chat no bucket chat-media; não há GLBs adicionais listados.

Projeto principal:
- Nome: Gabriel-samella
- Ref: nwwvqudztjhxwxovhsjt
- Bucket pet-assets: público (public=true).
- Limite: 5.242.880 bytes (5 MiB).
- MIME permitidos: model/gltf-binary e application/octet-stream.
- Não há objetos armazenados em nenhum bucket deste projeto no momento da consulta (storage.objects retornou lista vazia).

Conclusão prática:
- SIM: tecnicamente o bucket público Cat pode armazenar também os GLBs da casa e da árvore, pois é um bucket de objetos e não está limitado ao nome do gato; o bucket não declara limite de tamanho nem lista restritiva de MIME.
- Cada modelo deve receber um nome de objeto próprio, por exemplo house/<nome-real>.glb e tree/<nome-real>.glb, sem sobrescrever cat__toon_animated.glb.
- Isso é uma possibilidade técnica confirmada pela configuração atual, não significa que casa e árvore já estejam armazenadas ou que os arquivos tenham sido encontrados.
- Como o projeto Cat.gls é separado do projeto principal, antes de upload é necessário decidir se manteremos os assets 3D nesse projeto separado ou se os colocaremos no bucket pet-assets do projeto principal após conferir o limite de 5 MiB. Não mover nem duplicar dados sem localizar os arquivos e validar tamanho/compatibilidade.
- Não foram feitas gravações, alterações de buckets, policies, tabelas ou configurações. A consulta foi somente leitura.

Próximo passo:
- Localizar os binários reais de casa e árvore no Drive/branches/arquivos anteriores. Depois verificar tamanho e integridade. Se forem maiores que 5 MiB, o bucket Cat é tecnicamente mais adequado entre os dois buckets inspecionados, sujeito à confirmação de acesso de upload e à decisão de manter o projeto separado.
- Validar o GLB do gato no navegador quando houver contexto de browser disponível. A existência e os metadados estão confirmados; animações e aparência continuam sem validação visual.



============================================================
48. INVESTIGAÇÃO DE BRANCHES ANTIGAS E PASTA GLBBIEL (04/12/2026)
============================================================

Foi feita uma busca adicional nas branches do repositório, pois o histórico mencionava arquivos anteriormente colocados em glbbiel/.

Branches encontradas:
- feat/dream-house-wall-openings — HEAD 83cdb4814aa7bf2b5267f3755deb1dea877a5a78.
- feat/tree-love-glb-integration — HEAD 13476e9c55b03dd7ea969321fbb7852acf28b0ad.
- main — HEAD 682937f3ae3d2ab4853c1c1e7d0ba93689089be0.
- redesign/nosso-mundo-evolucao — HEAD c6e2d5db81c601d856cce3ae62c148dd132d006c.

Inspeção:
- A árvore Git recursiva da branch feat/dream-house-wall-openings contém public/glbbiel/, mas a pasta contém apenas ATTRIBUTION.txt (816 bytes); nenhum .glb/.gltf.
- A árvore Git recursiva da branch feat/tree-love-glb-integration não retornou arquivos .glb/.gltf nem pasta glbbiel correspondente.
- Busca de commits pelos nomes forest_house_mobile e stylized_tree_diorama não retornou resultados.
- Busca pelo histórico do caminho public/glbbiel não retornou commits associados.
- Não foi feito checkout, merge, cherry-pick ou alteração dessas branches; apenas leitura.

Conclusão:
- A referência histórica a public/glbbiel não permite recuperar os binários: no snapshot da branch antiga inspecionada, a pasta contém somente o arquivo de atribuição.
- Os GLBs de casa e árvore ainda não foram recuperados do GitHub.
- Continuar procurando no Drive compartilhado e em fontes externas que Gabriel já forneceu. Não pedir reenvio antes de esgotar essas possibilidades.



============================================================
49. RECUPERAÇÃO DOS GLBs DA BIBLIOTECA CHATGPT (04/12/2026)
============================================================

Gabriel forneceu dois links diretos de arquivos da Biblioteca ChatGPT:
- libfile_5d6d4ce82bcc8191a5172a1fcedb5e71
- libfile_5b83a271e0a48191836e11fb7464847e

Ambos foram localizados na Library e materializados com sucesso no ambiente de trabalho. Também foi localizado e materializado o ZIP otimizado da mesma série.

Arquivos originais recuperados:
1. Árvore original:
   stylized_tree_diorama (1)(1).glb
   Tamanho: 44.805.396 bytes (~42,73 MiB).
   GLB 2.0 válido; cabeçalho e comprimento declarados conferem.
   Estrutura: 16.905 nodes, 8.414 meshes, 8 materials, 13 textures, 0 animations.
   Metadados internos: título Stylized Tree Diorama; autor TheCrownLP99; licença CC-BY-4.0.
2. Diorama da casa/floresta original:
   forest-sided_a_peaceful_place_to_live_diorama(1).glb
   Tamanho: 66.518.964 bytes (~63,44 MiB).
   GLB 2.0 válido; cabeçalho e comprimento declarados conferem.
   Estrutura: 129 nodes, 60 meshes, 46 materials, 44 textures, 0 animations.
   Metadados internos: título Forest-sided, a peaceful place to live: Diorama; autora Cleuza Costa; licença CC-BY-4.0.

Pacote otimizado recuperado:
- nosso-mundo-modelos-otimizados(3)(1).zip
- Tamanho ZIP: 22.063.312 bytes.
- Conteúdo:
  public/glbbiel/forest_house_mobile.glb — 22.184.436 bytes.
  public/glbbiel/stylized_tree_diorama_mobile.glb — 4.583.652 bytes.
  public/glbbiel/ATTRIBUTION.txt — 739 bytes.
- Ambos os GLBs extraídos para inspeção e validados como GLB 2.0 com tamanho declarado correto.
- Casa mobile: 129 nodes, 60 meshes, 46 materials, 44 textures, 0 animations.
- Árvore mobile: 9 nodes, 8 meshes, 8 materials, 16 textures, 0 animations.
- A atribuição informa CC BY 4.0 para os dois modelos e descreve as otimizações: geometria repetida combinada por material na árvore e redimensionamento/compressão de texturas para entrega mobile. Os originais não foram sobrescritos.

Caminhos locais temporários no ambiente desta sessão:
- /mnt/data/recovered_glbs/forest_house_mobile.glb
- /mnt/data/recovered_glbs/stylized_tree_diorama_mobile.glb
- Originais e ZIP em /mnt/data/files/
Esses caminhos pertencem ao ambiente de trabalho e não são URLs públicas do site nem arquivos versionados no Git.

Análise técnica:
- A versão mobile da árvore tem cerca de 4,58 MB e é candidata para upload no Cloudinary, cujo limite informado nesta conta é 10 MiB para imagens e 10 MiB para raw. O upload foi tentado por caminho local, mas o conector rejeitou o caminho com "Unsupported source URL"; nenhum arquivo foi enviado.
- A versão mobile da casa tem cerca de 22,18 MB e excede o limite de 10 MiB informado pela conta Cloudinary. Não tentar forçar upload nem fragmentar o GLB.
- Cloudinary usage consultado: plano Free; uso de créditos 0,23/25 (0,92%). Storage usage 202.702.459 bytes; bandwidth 48.236.362 bytes. A consulta não indica custo adicional por tentativa, mas o limite individual de upload permanece.
- Bucket Supabase Cat, no projeto nigimqjplcczxcbygjba, é público e não declara file_size_limit nem allowed_mime_types. É o destino mais promissor para os dois GLBs; contudo, a integração MCP disponível nesta sessão só permite consulta SQL e não oferece operação direta de upload Storage. Não usar SQL para tentar ler arquivos locais ou forçar upload.
- Bucket pet-assets do projeto principal nwwvqudztjhxwxovhsjt tem limite de 5 MiB, portanto não comporta a casa e fica no limite/sem margem para a árvore de 4,58 MB.

Limitações dos modelos:
- Os dois modelos de árvore e casa não contêm animações GLB embutidas (animations=0). Qualquer movimento ambiental ou de NPC deverá ser implementado separadamente no Three.js, sem afirmar que o GLB já possui animações.
- A árvore mobile otimizada reduziu drasticamente a estrutura em relação à árvore original (16.905 nodes / 8.414 meshes para 9 nodes / 8 meshes). Preservar a versão original na Library e comparar visualmente antes de decidir a versão final.
- A casa mobile manteve a contagem de nodes/meshes/materials/textures em relação ao GLB original; a otimização relatada está nas texturas.
- O modelo "Forest-sided..." é um diorama de floresta/casa, não foi confirmado como casa interiorizável. Não prometer transição para interior ou personalização de cômodos com esse asset.

Estado:
- Recuperação dos arquivos: CONCLUÍDA.
- Validação estrutural dos quatro GLBs: CONCLUÍDA.
- Inspeção visual no viewer: PENDENTE.
- Upload dos modelos para hospedagem pública: PENDENTE.
- Integração dos GLBs de casa e árvore no projeto: PENDENTE.
- Nenhum binário foi enviado ao Cloudinary/Supabase nesta etapa.
- Nenhuma alteração no código de runtime ou produção foi feita nesta etapa.

Próximas ações prioritárias:
1. Hospedar os dois GLBs mobile no bucket Cat do Supabase ou em outra origem pública que aceite os tamanhos reais.
2. Confirmar por HTTP que as duas URLs servem os bytes corretos com MIME model/gltf-binary ou application/octet-stream e CORS adequado.
3. Configurar a árvore no visualizador 3D existente e a casa no visualizador central da área da casa, sem substituir o modelo por cômodos procedurais.
4. Comparar visualmente a versão mobile da árvore com a original para decidir se a redução de geometria preserva o aspecto desejado.
5. Validar controles touch, enquadramento, carregamento, iluminação e desempenho em celular.
6. Manter a atribuição CC BY 4.0 visível no local apropriado do app/README, conforme os créditos dos autores.



============================================================
50. ARQUITETURA DE INTEGRAÇÃO E BLOQUEIO SEGURO DE UPLOAD (04/12/2026)
============================================================

Inspeção da arquitetura atual na branch:
- src/components/views/LoveTreeView.tsx usa FantasyTreeCanvas para o modo 3D, com LoveTree2D e LoveTreeDesign como alternativas. A árvore GLB deve entrar como visualizador/estágio no modo 3D, preservando watering, sun, pruning, ribbons, fruit, level/XP, seasonal decorations e callbacks.
- src/components/3d/FantasyTreeCanvas.tsx é uma cena procedural Three.js. Não contém a árvore GLB recuperada.
- src/components/views/DreamHouseView.tsx usa DreamHouseCanvas3D e DreamHouseWorld3D, com menus de cômodos, móveis, pisos e paredes. A integração da casa GLB precisa ser feita sem remover estado persistente e interações existentes, e respeitando o pedido atual de priorizar o modelo completo em vez de reconstruir a casa com cômodos genéricos.
- src/components/3d/DreamHouseCanvas3D.tsx e DreamHouseWorld3D.tsx são os componentes 3D atuais da casa; a arquitetura tem uma cena procedural, portanto não basta alterar o catálogo de móveis para mostrar a casa GLB completa.
- src/data/initialData.ts mantém DEFAULT_PET_GLB_URLS apontando para o gato no bucket Cat e DEFAULT_FURNITURE_GLB_URLS vazio. Não há ainda configuração de URL padrão para casa ou árvore.
- Nenhum arquivo de runtime foi modificado nesta etapa, para evitar gravar URLs inválidas ou quebrar os visualizadores sem uma hospedagem real.

Verificação de política do bucket Cat:
- Consultadas as políticas RLS de storage.objects no projeto nigimqjplcczxcbygjba.
- Há política SELECT pública apenas para bucket chat-media e INSERT anon/authenticated apenas para chat-media.
- Não existe política INSERT para o bucket Cat.
- O bucket Cat é público para leitura, mas isso não concede permissão de upload.
- Não criar política INSERT pública ampla para Cat: isso permitiria que visitantes anônimos carregassem arquivos no bucket e poderia ser abusado.
- Não foi feita alteração de política, credencial, bucket ou banco de dados.

Cloudinary:
- A conta conectada é Free e informa limite máximo de 10 MiB por asset de imagem e 10 MiB por asset raw.
- A árvore mobile de 4.583.652 bytes cabe no limite; a casa mobile de 22.184.436 bytes excede o limite.
- Tentativa de upload da árvore via caminho local foi recusada pelo conector como "Unsupported source URL"; nenhum upload ocorreu.
- Não inventar URL Cloudinary nem colocar referências no app até um upload ser confirmado.

Plano técnico restante:
A. Hospedagem:
   - Escolher caminho seguro de upload para bucket Cat (por exemplo, upload autenticado com permissão restrita ou serviço server-side seguro) ou armazenamento público já conectado que aceite 22,18 MB.
   - Não criar policy pública de escrita nem expor service_role.
   - Subir ambos os GLBs mobile com nomes separados e preservar originais.
   - Confirmar URL, status HTTP, tamanho exato, MIME e CORS.
B. Árvore:
   - Substituir somente a malha procedural central por GLB, preservando estado/cuidado/progresso/ações e decoração sazonal.
   - Comparar árvore mobile com original (a mobile reduz nodes/meshes drasticamente) antes da escolha final.
   - Testar câmera, framing, órbita, pan, pinch e desempenho.
C. Casa:
   - Definir visualização inicial do diorama completo em primeiro plano.
   - Não apresentar o diorama como casa com interior navegável: o asset atual não tem interiores/ambientes comprovados.
   - Preservar os estados existentes de móveis/cômodos, mas não mostrá-los como se fossem parte do GLB.
   - Validar se a cena procedural atual deve ficar como modo secundário, sem roubar a prioridade do GLB completo.
D. QA:
   - Verificar gato, árvore, casa e aquário em Android real e viewport desktop.
   - Testar carregamento lento, erro de rede, fallback explícito, reduced-motion, navegação e persistência.
   - Verificar licenças/atribuição dos autores dos dioramas.
E. Melhorias gerais após GLBs:
   - Home e mascote/NPC, animações, player, contador, galeria, loja, jogos, chat, navegação e revisão final visual.
   - Login permanece intocado até receber a referência do usuário.

Status desta etapa:
- Recuperação e materialização dos originais + versões mobile: concluída.
- Validação estrutural: concluída.
- Arquitetura atual dos visualizadores de casa e árvore identificada.
- Upload seguro: bloqueado pela ausência de uma operação Storage upload no conector e pela ausência de policy INSERT no bucket Cat; Cloudinary rejeitou o caminho local e a casa excede o limite.
- Nenhuma alteração de runtime, RLS, dados ou produção foi feita.


============================================================
51. RETOMADA — ESTADO DA PRÉVIA E TESTE DE UPLOAD (04/12/2026)
============================================================

- Deployment dpl_D37yrepcDpzGZPjA7hgdtwWrnma5 foi consultado novamente e agora está READY.
- Commit: 7d3ffee8a1826703ac7cf92e34a25cc9b1c9f0a9.
- URL direta: https://gabriel-samella-bmfs-5rk84660e-daigrok.vercel.app
- Alias da branch: https://gabriel-samella-bmfs-git-redesign-nosso-mundo-evolucao-daigrok.vercel.app
- É preview, não produção. O commit contém documentação; não inclui integração nova dos GLBs.

Novo teste Cloudinary:
- Repetida tentativa de upload da árvore mobile como resource_type=raw usando o caminho local /mnt/data/recovered_glbs/stylized_tree_diorama_mobile.glb.
- Resultado: "Unsupported source URL".
- Nenhum asset foi criado no Cloudinary.
- Isso confirma que o conector não consegue acessar diretamente os caminhos do container, mesmo com resource_type raw. Não repetir a mesma tentativa.
- A casa permanece acima do limite de 10 MiB do Cloudinary Free, portanto não tentar por esse serviço.

Próximo bloqueio operacional:
- Precisamos de um canal de upload que aceite os bytes locais para o Supabase Storage Cat (ou Vercel Blob). A ferramenta Supabase disponível não tem operação Storage upload e a policy do bucket Cat não permite INSERT anônimo.
- Não criar policy pública de escrita, não expor service_role e não alterar segurança para contornar a limitação.
- Avaliar um fluxo seguro com token de upload restrito/temporário, ou solicitar ao usuário um upload manual somente se não existir fluxo executável via ferramentas.
- Não alterar os visualizadores até haver URLs públicas reais e verificadas; evitar deixar no código referências quebradas.

Estado:
- Recuperação dos GLBs: concluída.
- README seções 49–51: atualizado.
- Prévia atual: READY.
- Hospedagem dos binários e integração runtime: pendentes.
- Produção e runtime do app: sem alteração nesta retomada.


============================================================
52. ESPECIFICAÇÃO DO GERENCIADOR DE GLBs E DIAGNÓSTICO DO GATO (04/12/2026)
============================================================

Pedido de Gabriel:
- Criar/organizar uma área "GLBs" nas configurações do criador.
- Três slots independentes: Pet, Árvore e Casa.
- Cada slot deve permitir enviar, substituir, restaurar versão anterior e limpar/reverter para padrão.
- Somente Gabriel/criador pode alterar os modelos; Samella e visitantes apenas usam os modelos ativos.
- Ao enviar, o arquivo deve permanecer disponível no site entre sessões e nos dois celulares, mesmo depois de fechar navegador ou trocar de aparelho.
- Manter o modelo ativo e versões anteriores até o usuário confirmar a substituição.
- Não confundir persistência com memória do navegador: IndexedDB local não é armazenamento permanente compartilhado.
- A senha deve ser validada por mecanismo seguro de servidor/autorização, não somente comparação de PIN no bundle público do frontend. Não aceitar PIN padrão de fallback como acesso secreto.
- A área pode preservar o controle de acesso já existente, mas revisar bypass por isSpectator e fallback de senha fixa antes de considerar proteção exclusiva do dono.

Diagnóstico confirmado no código atual:
1. AdminSettingsModal.tsx já tem aba "modelos3d" e seletores para pet e móveis.
2. O upload de GLB do pet chama saveMediaBlob(...) e grava a referência idb:// na configuração; isso salva somente no IndexedDB do navegador que fez o upload.
3. persistGlbDrafts() salva customGlbModels dentro de updateConfig, mas o binário não é transferido para o storage compartilhado. Em outro aparelho a configuração pode sincronizar, porém o arquivo idb:// não existe naquele aparelho.
4. O seletor de móveis não equivale a slots para árvore e casa.
5. A configuração customGlbModels atualmente declara pets e furniture; ainda não há campos de árvore e casa.
6. A UI do criador verifica PIN localmente: expectedCreatorPin ou fallback literal '2010'. O estado isSpectator pode iniciar a área desbloqueada. Isso precisa ser corrigido para garantir que só o dono altere assets.
7. O catálogo de modelos e o código de upload estão no AdminSettingsModal.tsx; o visualizador do pet está em ModelViewerPetStage.tsx.

Diagnóstico do gato branco/animação:
- ModelViewerPetStage.tsx usa <model-viewer autoplay camera-controls> e define shadow-intensity=1.2 e exposure=1.05, mas não declara uma base/plano de chão nem calibra o enquadramento do modelo.
- No evento load, o código tenta achar clip por nome e, se não encontra, toca automaticamente list[0]. O autoplay do componente também pode iniciar a animação padrão antes do controlador do app decidir a ação.
- playClipOnViewer também usa fallback avail[0]. Isso pode executar uma animação inadequada em vez de Idle/Stand/Walk selecionada explicitamente.
- O código de pintura pode aplicar tint geral quando hasWholeColor está ativo. A aparência branca pode ser material/tint do GLB ou configuração de cor; precisa ser isolada comparando materiais originais e props reais do pet antes de mudar.
- O visualizador usa altura fixa de 270/320px, mas não configura explicitamente camera-orbit, camera-target, field-of-view ou orientação do modelo. Isso pode explicar framing estranho; a orientação lateral e posição flutuante exigem inspeção do GLB em cena e ajuste de transform/ground contact.
- Não afirmar ainda a causa definitiva do gato branco/flutuante/andando de lado sem inspeção visual e props reais.
- Não modificar o arquivo original do GLB para corrigir aparência sem preservar cópia e comparar.

Arquitetura de persistência pretendida:
A. Upload binário:
   - Autenticar o criador no servidor.
   - Solicitar URL/token de upload temporário, restrito ao bucket e ao caminho de asset específico.
   - Enviar arquivo diretamente ao Supabase Storage (ou armazenamento equivalente) sem expor service_role no cliente.
   - Validar tamanho, MIME, magic bytes GLB/glTF, nome e hash; rejeitar HTML e formatos inválidos.
   - Manter versão anterior até confirmar novo arquivo.
B. Registro de modelos:
   - Persistir no backend os slots pet/tree/house com storage path, URL pública/assinada, tamanho, hash, versão, data e ativo.
   - Guardar metadados no registro compartilhado do casal, não só em IndexedDB.
   - Carregar os três modelos de forma idêntica em todos os dispositivos.
C. Segurança:
   - Remover fallback de PIN fixo e evitar armazenar segredo em config pública.
   - Validar sessão/role do criador no servidor para upload, substituição e exclusão.
   - Não expor chaves service_role, não abrir INSERT anônimo em storage.objects.
D. UI:
   - Renomear/organizar a aba para "GLBs".
   - Cards Pet, Árvore, Casa com estado (ativo, enviando, validando, erro), tamanho e última atualização.
   - Ações: Enviar, Substituir, Restaurar versão, Remover modelo personalizado.
   - Pré-visualização antes de confirmar, sem ativar arquivo inválido.
E. Runtime:
   - Pet: restaurar materiais originais por padrão, evitar tint geral involuntário, escolher animações por estado sem fallback arbitrário para primeiro clip, validar eixo/orientação e chão.
   - Árvore: inserir o GLB na cena de LoveTreeView preservando cuidados, níveis, XP, decorações e efeitos.
   - Casa: mostrar o diorama GLB completo no estágio principal, sem fingir que ele tem interior navegável; preservar os outros estados do app.

Não feito nesta etapa:
- Nenhuma alteração de código, schema, autenticação, Storage, RLS ou produção.
- O gerenciador descrito ainda é uma especificação; a implementação precisa ser feita em mudanças pequenas e testadas.
- Upload de binários continua bloqueado até existir uma operação autenticada e segura.

Critérios de aceite:
1. Upload dos três tipos disponível apenas para o criador.
2. O binário permanece no Storage e carrega em pelo menos dois dispositivos após fechar/reabrir o site.
3. Trocar um GLB não apaga a versão anterior até confirmação.
4. Gato sem material lavado/branco, apoiado no chão, orientação correta e animações de estado apropriadas.
5. Árvore e casa exibem os GLBs completos, sem regressões de progresso e navegação.
6. README atualizado a cada etapa, incluindo arquivos, commit, validação real e pendências.


============================================================
53. PRIMEIRA IMPLEMENTAÇÃO DO GERENCIADOR GLB + CONTROLE DE ANIMAÇÃO (04/12/2026)
============================================================

Implementado na branch redesign/nosso-mundo-evolucao:
1. src/types.ts
   - CustomGlbModelsConfig agora aceita campos tree e house, além de pets e furniture.
2. src/components/views/AdminSettingsModal.tsx
   - A aba de modelos 3D agora apresenta campos separados para URL direta da Árvore e da Casa.
   - Os valores são carregados de config.customGlbModels e persistidos ao salvar.
   - Slots existentes de Pet e móveis foram preservados.
3. src/components/pets/ModelViewerPetStage.tsx
   - Removido autoplay nativo do model-viewer.
   - Removido fallback arbitrário para o primeiro clipe quando não há correspondência com as animações candidatas.
   - O controlador do app passa a iniciar apenas clipes explicitamente reconhecidos pelo nome/estado solicitado; se não encontrar, não dispara um clipe aleatório.

Limitações explícitas:
- Os campos Árvore e Casa armazenam URLs, mas os componentes de visualização da árvore e casa ainda precisam consumir esses campos. A integração visual runtime permanece pendente.
- O envio binário atual do slot Pet ainda usa IndexedDB local; não foi apresentado como upload permanente compartilhado.
- Os novos campos de URL não enviam arquivos binários e não solucionam, por si só, a hospedagem.
- A autenticação do criador continua sendo a implementação antiga no frontend; a senha não foi promovida a autorização segura server-side nesta etapa.
- Não afirmar que a senha está protegida contra inspeção do bundle ou que só o dono pode alterar com segurança até implementar verificação server-side.
- Nenhuma alteração de RLS, Storage, autenticação Supabase, banco de dados ou produção.

Validação:
- Alterações gravadas na branch:
  - src/components/pets/ModelViewerPetStage.tsx — commit b197d6619b1bc7a783c93799fa6023587c91c0b5
  - src/types.ts — commit 2ad762d038db6b00674aa7fe64b32276f9fa8366
  - src/components/views/AdminSettingsModal.tsx — commit c63d707a0a91a7f5220121cdd1f1ab72f89e2ce5
- Não houve execução local de typecheck/build nesta sessão. A prévia Vercel deve ser consultada e validada antes de considerar a alteração aprovada.
- Não houve teste visual em Android nem inspeção do gato carregado.

Próxima sequência:
1. Fazer os visualizadores da árvore e casa lerem config.customGlbModels.tree/house.
2. Adicionar upload real para os três slots com armazenamento persistente em nuvem e versionamento.
3. Implementar autorização do criador no servidor, remover bypass/fallback fixo e proteger as ações de alteração.
4. Corrigir material branco, chão, orientação e framing do gato após testar o GLB real.
5. Testar build, prévia, dois dispositivos e persistência após reload.


============================================================
54. INTEGRAÇÃO DOS SLOTS DE ÁRVORE/CASA COM VISUALIZADOR GLB (04/12/2026)
============================================================

Implementado nesta continuação, somente na branch de trabalho:

1. Novo arquivo src/components/3d/GlbModelStage.tsx
   - Visualizador nativo Three.js com GLTFLoader; não usa iframe nem embed externo.
   - OrbitControls com rotação por arrasto, pan por gesto de dois dedos e zoom por pinça/roda, damping e limites de distância.
   - Ajusta automaticamente enquadramento e centralização do modelo usando seu bounding box, apoiando a base do modelo no plano de chão.
   - Iluminação ambiente, luz principal e luz de recorte; fundo noturno coerente com a identidade do app.
   - Exibe estados de carregamento e erro; trata redimensionamento e libera recursos Three.js ao desmontar.
   - Reproduz animações incluídas no arquivo, quando existirem.

2. src/components/views/LoveTreeView.tsx
   - Quando config.customGlbModels.tree contém uma URL, o estágio 3D usa o GLB configurado.
   - Quando o campo está vazio, mantém o visualizador procedural anterior como fallback.
   - Cuidados, XP, níveis, promessas, colheita e demais controles existentes foram preservados.

3. src/components/views/DreamHouseView.tsx
   - Quando config.customGlbModels.house contém uma URL, a tela passa a priorizar o visualizador do modelo completo, sem abrir os menus antigos de cômodos/móveis/construção.
   - Mantém a captura de foto virtual.
   - Quando o campo está vazio, mantém a experiência anterior sem alterações.

4. src/components/views/AdminSettingsModal.tsx
   - Corrigido o salvamento para que alterações automáticas de Pet/móveis também preservem os campos Árvore e Casa.
   - O salvamento geral agora grava os slots em uma única atualização de configuração, evitando a sequência anterior de duas atualizações.
   - Rascunhos de Árvore/Casa não são descartados quando um slot de Pet ou móvel é salvo.

Limitações e validação:
- A integração de runtime está implementada, mas nenhum URL de GLB da Árvore ou Casa está atualmente configurado/confirmado como hospedado. Portanto, não declarar os modelos visíveis até inserir URLs públicas válidas.
- O binário dos GLBs recuperados ainda não foi enviado para um Storage compartilhado. Upload persistente, versionamento e restauração continuam pendentes.
- A autenticação exclusiva do criador ainda não foi corrigida no servidor. O PIN antigo do frontend não deve ser considerado proteção segura.
- O gato ainda precisa de inspeção visual real para corrigir material branco, contato com o chão, orientação e animações.
- Não houve build/typecheck local nesta etapa; a validação de build depende da prévia Vercel. Não houve teste visual em Android.
- Nenhuma alteração foi feita em produção, no banco, no Storage ou em políticas RLS.

Commits desta etapa:
- d92c07a3752093599531c249057524914e1f1207 — novo visualizador GLB.
- cc78c1d08927135766fdd6ce9073c2ddf8e6636f — integração do GLB na Árvore.
- 80d87a8b130db608af7130b2ccef8ebdbea4f2bb — integração do GLB na Casa.
- 51c4159f4931a36add815e49784c9c8995d8043a — preservação dos slots ao salvar modelos.
- 258cdb5f636baeb57074184090bcd40b9440014d — preservação dos rascunhos durante salvamentos automáticos.
- 8d4ff21e67af3d41b95520bd6730e27c0c748535 — tela focada no GLB completo da Casa.
- 12c134c67655391d05a79d4b78edc17594ef8409 — captura de foto no visualizador da Casa.

Próximas pendências reais:
1. Publicar os GLBs recuperados em armazenamento compartilhado e preencher os slots.
2. Validar build, carregamento, escala/orientação e controles no Android.
3. Corrigir o gato com base no arquivo real e nos materiais/nomes de animação efetivos.
4. Implementar upload autenticado no servidor, versionamento e autorização segura do criador.


============================================================
55. UX PET TIPO SIMULADOR + GLBs IMERSIVOS (04/12/2026)
============================================================

Implementado na branch redesign/nosso-mundo-evolucao:

1. Experiência do Pet:
   - Ações de comida foram retiradas do painel fixo da cozinha e movidas para um botão flutuante "Comida", acessível sobre a navegação inferior.
   - O botão abre um painel compacto de alimentos e água com animação, estados de cooldown e visual premium.
   - Ao abrir comida, o cômodo muda para Cozinha; após alimentar/beber, o painel fecha.
   - Mantidos os quatro cômodos (Sala, Cozinha, Banheiro e Quarto), com ações próprias por cômodo, cuidados, sono, banho, brinquedos, carinho, XP, moedas, reações e acessórios.
   - Mantida a referência de mecânicas de pet virtual: cômodos temáticos, necessidades, interação direta, alimentação, banho, sono e brincadeiras. Não foi copiada identidade visual, personagens, assets ou telas proprietárias de Talking Tom.

2. Árvore GLB:
   - Visualização em tela cheia por padrão (100dvh), com botões flutuantes de foto, expandir/recolher, regar, sol, podar e colher quando desbloqueado.
   - Mantidos os limites de cooldown e o bloqueio de ações para espectador.

3. Casa GLB:
   - Visualização em tela cheia por padrão (100dvh), com controles discretos para foto e expandir/recolher.
   - A experiência antiga de construção não é mostrada quando existe uma URL de Casa GLB, conforme pedido de priorizar o modelo completo.

Limitações e validação:
- Os slots precisam conter URLs públicas válidas para que os modelos apareçam. Os GLBs recuperados ainda não foram publicados em armazenamento compartilhado.
- A aba de Pet ainda usa o arquivo GLB de gato já configurado, que requer inspeção visual real para resolver material branco, flutuação, orientação e correspondência das animações.
- As interações de comida continuam sujeitas às regras atuais de cooldown e ao estado de cozinha/pote; nenhum sistema de economia ou progressão foi removido.
- A implantação Vercel desta revisão precisa terminar antes da validação visual em Android.
- Não foi alterada produção, nem banco, Storage ou políticas de acesso.

Commits desta etapa:
- 02f5085cccbc0f86e198613027af5852ebfbac94 — botão flutuante de comida e painel de alimentos.
- b2235b7aebd768c765a31d2e9e66eceb55722c13 — Casa GLB em tela cheia.
- 91c22a38544e070ef503a577d092c50708d622ba — Árvore GLB em tela cheia com ações preservadas.

Pendências seguintes:
1. Publicar os arquivos GLB da árvore e da casa no armazenamento compartilhado e configurar URLs.
2. Ajustar o palco GLB do Pet para ocupar a área imersiva, revisar câmera, escala, materiais e chão.
3. Testar todas as quatro salas, o botão de comida, cooldowns e persistência em dois dispositivos.
4. Validar build e prévia Vercel antes de qualquer promoção para produção.



============================================================
56. RETOMADA COM VERIFICAÇÃO DO REPOSITÓRIO, PRÉVIA E STORAGE (04/12/2026)
============================================================

Retomada realizada a partir do README completo e dos arquivos existentes. Nenhuma arquitetura foi reiniciada e nenhuma alteração de produção foi feita.

1. REPOSITÓRIO E BRANCH
- Repositório: DAIgrok/Gabriel-Samella.
- Branch confirmada: redesign/nosso-mundo-evolucao.
- README.txt foi lido integralmente (1.772 linhas antes desta seção). As seções anteriores, inclusive 55, foram preservadas.
- Arquivos reabertos diretamente na branch:
  - src/components/views/KittenView.tsx
  - src/components/views/LoveTreeView.tsx
  - src/components/views/DreamHouseView.tsx
  - src/components/pets/ModelViewerPetStage.tsx
  - src/data/initialData.ts
- A lógica atual da Árvore usa config.customGlbModels.tree quando há URL e treeViewMode está em 3D; a Casa usa config.customGlbModels.house quando há URL. Os dois ramos de GLB já estão preparados para tela cheia.
- O botão flutuante "Comida" e o painel compacto continuam presentes em KittenView.tsx; os quatro cômodos permanecem no componente. Esta leitura de código não substitui teste de interação no navegador.

2. PRÉVIA VERCEL
- Projeto existente: gabriel-samella-bmfs (prj_Cw46pg6l5PaGGKFWFHulkWHN4P3r).
- Deployment verificado: dpl_CbbVVKWy6DKyvRqGaJt521tB9aoz.
- Estado real: READY.
- Commit implantado: eeace5e9909ca9747fbfb5593677d1602d28b448.
- Branch reportada pelo Vercel: redesign/nosso-mundo-evolucao.
- Alias da branch: https://gabriel-samella-bmfs-git-redesign-nosso-mundo-evolucao-daigrok.vercel.app
- A URL da prévia respondeu HTTP 200 e entregou o HTML do app.
- O build transformou 2.237 módulos e concluiu com "built in 10.36s"; deployment completado.
- Aviso do build: bundle principal index JS de aproximadamente 3.174 kB (gzip 853 kB), acima do aviso de 500 kB. É uma oportunidade futura de code-splitting; não foi alterado nesta retomada.
- READY + HTTP 200 confirmam implantação e entrega do HTML, não comprovam renderização visual, funcionamento do GLB ou QA em Android.
- O HTML contém canonical apontando para https://nosso-mundo-gs.vercel.app; isso não foi alterado nesta retomada.

3. PET GLB — STORAGE REVALIDADO
- Projeto Supabase separado: Cat.gls (ref nigimqjplcczxcbygjba).
- Bucket Cat: público; file_size_limit=null; allowed_mime_types=null.
- Objeto encontrado: cat__toon_animated.glb.
- Metadados atuais: MIME model/gltf-binary; 1.005.628 bytes.
- URL pública configurada no código permanece:
  https://nigimqjplcczxcbygjba.supabase.co/storage/v1/object/public/Cat/cat__toon_animated.glb
- A consulta confirmou existência e metadados no Storage. O download direto do binário e a inspeção visual no navegador não foram possíveis nesta sessão; materiais, animações e orientação ainda não estão aprovados visualmente.
- Políticas atuais em storage.objects no projeto Cat.gls: SELECT público e INSERT para anon/authenticated estão limitados ao bucket chat-media. Não há política de upload para o bucket Cat. Portanto, o bucket tem capacidade/tipo compatíveis, mas não aceita upload pelo fluxo atual sem uma autorização específica.

4. BUCKET DO PROJETO PRINCIPAL
- Projeto Supabase Gabriel-samella (ref nwwvqudztjhxwxovhsjt).
- Bucket pet-assets: público, limite de 5.242.880 bytes (5 MiB), MIME permitido model/gltf-binary e application/octet-stream.
- Nenhum objeto foi encontrado nesse bucket.
- Política atual de INSERT está restrita ao caminho pets/cat__toon_animated.glb; a leitura pública é limitada ao bucket pet-assets.
- O limite de 5 MiB comporta a árvore mobile (4.583.652 bytes), mas não a casa mobile (22.184.436 bytes). A policy de INSERT atual também não autoriza os dois caminhos da árvore/casa.
- Não foi alterado limite, bucket, política RLS ou permissão nesta retomada. Não abrir escrita anônima ampla nem expor service_role para contornar o bloqueio.

5. GLBs DA CASA E DA ÁRVORE — ARQUIVOS RECUPERADOS E REVALIDADOS
- A busca na Library confirmou novamente os arquivos originais e um ZIP de derivados mobile.
- ZIP: Nosso-Mundo-GLBs-mobile-recuperados.zip, 22.063.312 bytes, recuperado da Library e extraído no ambiente de trabalho.
- Conteúdo:
  - public/glbbiel/forest_house_mobile.glb — 22.184.436 bytes.
  - public/glbbiel/stylized_tree_diorama_mobile.glb — 4.583.652 bytes.
  - public/glbbiel/ATTRIBUTION.txt — créditos e licença.
- Validação binária realizada nos dois derivados:
  - Cabeçalho glTF GLB 2.0 válido.
  - Comprimento declarado no cabeçalho corresponde ao tamanho real.
  - Casa: 129 nodes, 60 meshes, 46 materials, 44 textures, 0 animations.
  - Árvore: 9 nodes, 8 meshes, 8 materials, 16 textures, 0 animations.
- SHA-256 da casa mobile: de916f305de1c1ee5b30e995b3b08392a8bc88918127119e002a12d9398f9564.
- SHA-256 da árvore mobile: 3426265dd0258e67232f467dbad4f45b7b8da4e4b7c73e429b54dbc6a23b5a0b.
- A árvore mobile é significativamente menor; a casa mobile mantém os 60 meshes e 46 materiais, com texturas reduzidas/comprimidas.
- Nenhum arquivo foi enviado ao Storage ou ao GitHub nesta retomada.
- Créditos mantidos no ATTRIBUTION.txt:
  - Casa: "Forest-sided, a peaceful place to live: Diorama", Cleuza Costa, CC BY 4.0.
  - Árvore: "Stylized Tree Diorama", TheCrownLP99, CC BY 4.0.
- Os dois arquivos não contêm animações; interações futuras deverão ser implementadas na cena, não atribuídas aos GLBs.

6. DRIVE E LIMITAÇÃO DE ACESSO
- A pasta compartilhada fornecida por Gabriel foi tentada novamente:
  https://drive.google.com/drive/folders/1PuloLRkovYv9JnwYiLcwBwbutcHz6teA
- A ferramenta web e o download externo do ambiente retornaram falha de acesso. Não foi possível listar os arquivos do Drive nesta sessão.
- A recuperação da Library funcionou e confirmou os binários mobile; portanto, não é necessário pedir os arquivos novamente neste momento.

7. DECISÃO DE ARMAZENAMENTO / PRÓXIMO BLOQUEIO
- Tecnicamente, o bucket Cat é o candidato com capacidade mais adequada: público, sem limite de tamanho configurado e sem filtro MIME.
- Operacionalmente, ele não permite upload de novos GLBs pelas policies atuais. Não foi criada permissão aberta.
- O bucket pet-assets do projeto principal não serve para a casa no estado atual: limite 5 MiB e policy de upload restrita a um único caminho do gato.
- Próximo passo seguro: definir um canal de upload autenticado e limitado a estes assets, com autorização real do criador, sem chave service_role no navegador; depois enviar para paths independentes, validar HTTP/MIME/bytes e configurar os slots de Casa e Árvore.
- O conector Supabase disponível nesta sessão expõe SQL e Edge Functions, mas não oferece uma ação direta de upload de Storage nem gerenciamento de secrets nesta lista de ferramentas. Não improvisar upload via policy pública.
- A integração da Casa e da Árvore no runtime está pronta para receber URLs, mas os slots continuam sem URLs configuradas; não declarar os modelos visíveis até o upload e o teste no browser.

8. ESTADO FINAL DESTA RETOMADA
Concluído:
- README e branch rechecados.
- Deployment da branch confirmado READY e HTML da prévia respondendo HTTP 200.
- Metadados e policies dos dois buckets reconsultados.
- ZIP mobile recuperado novamente da Library e os dois GLBs validados estruturalmente.
- Código atual dos componentes de Pet, Casa e Árvore relido.

Pendente:
- Upload seguro dos GLBs mobile para armazenamento compartilhado.
- Teste visual real do gato e correções de material, orientação, contato com o chão e animações.
- Configurar e testar Casa/Árvore GLB em 360° no Android.
- Corrigir/planejar code-splitting do bundle principal acima de 3 MB.
- QA das quatro salas do Pet, botão de comida, cooldowns e persistência em dois dispositivos.
- Testes visuais e funcionais de todas as rotas continuam pendentes.

Commits de código anteriores permanecem preservados; esta retomada registra apenas novas verificações e não altera código do app, banco, Storage, RLS, autenticação ou produção.


============================================================
57. INSPEÇÃO ESTRUTURAL DO GLB DO GATO — ANIMAÇÕES, MATERIAL E ORIENTAÇÃO (04/12/2026)
============================================================

O arquivo original cat__toon_animated.glb foi recuperado novamente da Library e inspecionado localmente, sem modificar o binário nem o projeto.

Arquivo:
- Nome: cat__toon_animated.glb.
- Tamanho: 1.005.628 bytes.
- Cabeçalho: GLB / glTF 2.0 válido; comprimento declarado igual ao tamanho real.
- SHA-256: 9dbf42dc3b8b7c6b598263ed910cb411e88725f6d470fe9692807aabfaf37a9d.
- Estrutura: 31 nodes, 1 mesh, 1 material, 1 texture e 13 animações.
- Material: C_Cat_Mixed; usa KHR_materials_pbrSpecularGlossiness.
- Textura embutida: PNG de 40.562 bytes, atlas 256x256.
- Nó raiz de malha: A_Cat, escala uniforme aproximada 0,016.
- Eixos/bounds locais da geometria indicam Y como eixo vertical e Z como maior dimensão longitudinal. Isso é uma pista para investigar a orientação percebida no visualizador, não uma confirmação visual do lado correto da câmera.

Clips encontrados dentro do arquivo:
- Dig
- Eat
- Feeding
- Happy
- Idle
- Jump
- Run
- Sit
- SitIdle
- SitStandUp
- Stand
- Walk
- Walk_2

Conclusões:
- O GLB realmente possui animações variadas para descanso, caminhada, corrida, alimentação, salto, sentar e reações. O arquivo não é um modelo estático.
- O código ModelViewerPetStage.tsx reconhece a lista de animações e seleciona clips por intenção/estado; não há motivo para substituir o arquivo por outro modelo só para obter animações.
- O material original tem textura e não é um simples material branco sem textura. A aparência muito clara observada pelo usuário ainda precisa ser reproduzida no navegador para distinguir exposição/iluminação, configuração de cor salva ou interpretação do material KHR_materials_pbrSpecularGlossiness.
- A análise estrutural não determina sozinha se a câmera, a escala visual, o contato com o chão e o sentido da caminhada estão corretos.

Licença identificada nos metadados GLB:
- Título: Cat – Toon Animated.
- Autor: ToonWorks.
- Fonte: https://sketchfab.com/3d-models/cat-toon-animated-17cd582cfacf474b8555bdcb935f719b
- Licença: CC-BY-NC-4.0 (Creative Commons Attribution-NonCommercial 4.0).
- Atribuição e respeito ao uso não comercial são necessários. Não remover os metadados nem apresentar o modelo como criação própria.

Arquivos do projeto consultados para cruzar o diagnóstico:
- src/components/pets/ModelViewerPetStage.tsx: carregamento, snapshot de materiais, seleção de animações, cérebro autônomo e tint por parte/cor geral.
- src/components/views/KittenView.tsx: resolvePetGlbUrl, currentWholeColor, currentPartColors e props enviadas ao ModelViewerPetStage.
- src/data/initialData.ts: URL padrão do GLB do gato.

Próxima validação:
1. Abrir a tela do Pet na prévia em um navegador real e confirmar que o arquivo carrega.
2. Testar cada clip relevante e observar se há root motion ou deslocamento lateral.
3. Comparar a textura original com o resultado renderizado e verificar se currentWholeColor/partColors estão vazios ou ativos.
4. Ajustar câmera, exposição, orientação e contato com o chão com base na cena real; preservar uma cópia do GLB original e não editar o binário sem comparação.
5. Exibir atribuição adequada no app ou no local de créditos.

Nenhuma alteração de código, asset, configuração, banco, Storage, RLS, autenticação ou produção foi realizada nesta inspeção.


============================================================
58. DEPLOYMENT DA ATUALIZAÇÃO DO README (04/12/2026)
============================================================

A atualização documental das seções 56 e 57 gerou o deployment automático de preview da branch, sem criar outro projeto e sem promover produção.

- Commit documental: eb1d8e361197424dddbfe92ea554e464413e84e5.
- Mensagem: docs: record verified branch, deployment and GLB storage status.
- Deployment: dpl_2A2NdMft7mLpQxYfiP8EEokqA56a.
- Projeto existente: gabriel-samella-bmfs.
- Branch: redesign/nosso-mundo-evolucao.
- Estado verificado após a conclusão: READY.
- Alias da branch: https://gabriel-samella-bmfs-git-redesign-nosso-mundo-evolucao-daigrok.vercel.app
- O deployment contém apenas a atualização do README; nenhum código de runtime ou asset foi alterado neste commit.
- O deployment anterior de código (eeace5e) também foi confirmado READY.
- Nenhum deployment de produção foi criado/promovido.

Build:
- Vite transformou 2.237 módulos e concluiu.
- O bundle principal continuou em aproximadamente 3.174 kB (gzip 853 kB), com aviso de chunk maior que 500 kB.
- O aviso de tamanho não impediu a compilação, mas deve ser tratado em uma etapa própria de desempenho/code-splitting.

Estado de validação:
- Deployment READY verificado.
- A inspeção visual no navegador e os testes funcionais em Android continuam pendentes.


============================================================
59. CORREÇÃO DE FLUXO VISUAL DA ABA PET, CASA E ÁRVORE (05/12/2026)
============================================================

Solicitação retomada:
- A aba Pet deve se aproximar do fluxo de jogo de My Talking Tom, sem copiar personagens, arte proprietária ou telas exatas.
- O pet deve estar em ambientes visualmente distintos (Sala, Cozinha, Banheiro e Quarto).
- A barra inferior deve ser um menu de ações de jogo, não apenas um seletor de cômodos.
- O GLB do gato está aparecendo branco; o usuário exige cor real e personalização funcional.
- A Casa e a Árvore não devem ser substituídas por cenários procedurais/2D enquanto os GLBs reais não estiverem integrados.

REFERÊNCIA DE JOGABILIDADE CONSULTADA
- A página oficial de suporte de My Talking Tom Friends explica a navegação entre áreas da casa, atribuição de atividades aos personagens e seleção de personagem pela área inferior da tela.
- Referência: https://mytalkingtomfriends.com/support/
- Pesquisa de interface de My Talking Tom identificou a barra inferior clássica com cinco funções: loja, diversão, alimentação, higiene e sono.
- Referência acadêmica que descreve os cinco ícones inferiores: https://cgi.br/media/docs/publicacoes/2/tic_kids_online_2017_livro_eletronico.pdf (figura do aplicativo My Talking Tom).
- A implementação usa esse padrão de interação em linguagem visual própria do Nosso Mundo.

ALTERAÇÕES REALIZADAS
1. src/components/views/KittenView.tsx
- Adicionada barra inferior fixa com cinco ações: Loja, Brincar, Comida, Banho e Dormir/Acordar.
- A ação Loja abre a loja existente.
- Brincar abre a Sala e o menu radial de brincadeiras existente.
- Comida abre a Cozinha e o painel de alimentos existente.
- Banho abre o Banheiro e preserva esponja/chuveiro.
- Dormir/Acordar abre o Quarto e usa a ação persistente existente de sono.
- Painel de alimentação foi reposicionado acima da barra inferior, centralizado e dimensionado para telas pequenas.
- Removido o antigo dock inferior de quatro cômodos, que foi substituído pelo dock de ações de jogo. A navegação entre cômodos permanece disponível pelos controles anterior/próximo no cabeçalho do palco e pelas ações de cuidado.
- Adicionadas camadas decorativas diferentes para Sala, Cozinha, Banheiro e Quarto (janela/sofá/luminária; armários/geladeira/balcão; azulejos/banheira/chuveiro; janela noturna/cama/luminária). As decorações são apenas de fundo e não bloqueiam o toque no pet.
- Mantidos indicadores de necessidades, cooldowns, alimentação, água, banho, sono, carinho, brincadeiras, cores, acessórios, fotos, permissões de espectador e estado persistente.
- Commit inicial da barra inferior: f1720716386e3a6f5ffd6f4f01d643db1b50ef2b.
- Commit das cenas dos quatro cômodos: d6c6a970567788ecdccc4c58786abeb2f6d0c14c.
- Commit de limpeza do dock antigo: 3cbd0e0e7da25e892f0f6507d7edecf6cf1871f9.

2. src/components/views/LoveTreeView.tsx
- Removidos os seletores visíveis "Novo", "3D" e "2D" da experiência padrão.
- A experiência padrão fica em modo 3D, sem alternância visual para o antigo desenho 2D.
- Quando não existe URL de GLB configurada, o palco exibe um estado explícito de modelo pendente, em vez de apresentar uma árvore procedural como se fosse o arquivo GLB escolhido.
- Mensagem informa que o GLB não está conectado e confirma visualmente o nível/XP mantidos.
- Cuidados, XP, níveis, cooldowns, fitas e histórico permanecem no componente.
- Commits: 637bf557d4595dfbc148a2590cdfaa929ebbfd0a; 8e61bca8c0cafef0aed62a59021acf7c65da4e9a; 3ce5d9dc8724c8809a63d15e4ceeb699d44e437e.

3. src/components/views/DreamHouseView.tsx
- Quando não existe URL de GLB da Casa, o componente deixa de apresentar a casa procedural como substituta do arquivo pedido.
- Exibe estado visual premium e honesto de GLB pendente.
- Mensagem informa que cômodos, móveis e progresso continuam preservados.
- Quando uma URL válida for configurada, o ramo existente abre o visualizador GLB em tela cheia.
- Commit: f9df628468279b7ec3266fd44485c907fdbd7c5d.

DIAGNÓSTICO DO GATO GLB
- A estrutura do arquivo cat__toon_animated.glb foi inspecionada anteriormente: possui 13 clips de animação e extensão KHR_materials_pbrSpecularGlossiness no material C_Cat_Mixed.
- Tentativa de renderização de diagnóstico no visualizador de modelos Picsart foi recusada com a mensagem: "The model requires 'KHR_materials_pbrSpecularGlossiness', which a 3D scene does not draw."
- A documentação atual do Three.js registra a remoção do suporte legado KHR_materials_pbrSpecularGlossiness do GLTFLoader e recomenda conversão lossless para metal/rough.
- Referências:
  - https://threejs.org/docs/pages/GLTFLoader.html
  - https://github.com/mrdoob/three.js/wiki/Migration-Guide
  - https://gltf-transform.dev/modules/functions/functions/metalRough
- Isso identifica uma incompatibilidade concreta com ferramentas de preview modernas e um forte candidato para o problema de material branco; ainda não comprova sozinho a causa exata no navegador do Nosso Mundo.
- A conversão do arquivo para metallic-roughness ainda NÃO foi feita. Não alterar o arquivo original nem remover sua textura.
- Próximo caminho técnico a avaliar: conversão offline do GLB com glTF Transform metalRough, mantendo o original, verificando a textura e as 13 animações, e só então substituir a URL do gato após validação visual.

VALIDAÇÃO E LIMITAÇÕES
- Os commits foram gravados na branch redesign/nosso-mundo-evolucao.
- Não foi realizado teste automatizado de build nesta sequência de commits.
- Não foi realizado teste visual no navegador Android; a ferramenta Browser conectada não estava disponível nesta sessão porque faltava o contexto do navegador de origem.
- O novo dock e as quatro cenas são alterações de código confirmadas, mas precisam de QA visual e de toque em Android.
- A Casa e a Árvore GLB ainda não foram enviados ao Storage e, portanto, ainda não aparecem como modelos reais.
- O gato continua sem aprovação visual até conversão/compatibilidade de material e inspeção no navegador.
- Nenhuma alteração de produção, banco de dados, Storage, RLS, autenticação, moedas, inventário ou permissões foi realizada.
- README atualizado sem apagar as seções anteriores.


============================================================
60. COMPATIBILIDADE DO MATERIAL DO GATO GLB (05/12/2026)
============================================================

Arquivo original recuperado:
- cat__toon_animated.glb (1.005.628 bytes).
- Estrutura confirmada: GLB 2.0, 31 nós, 1 mesh, 1 material, 1 textura/imagem e 13 animações.
- Animações preservadas: Dig, Eat, Feeding, Happy, Idle, Jump, Run, Sit, SitIdle, SitStandUp, Stand, Walk e Walk_2.
- Material C_Cat_Mixed exigia KHR_materials_pbrSpecularGlossiness.
- O material original possui diffuseTexture index 0, diffuseFactor branco, specularFactor preto e não possui specularGlossinessTexture.

Conversão criada:
- Novo script: scripts/prepare-pet-glb.mjs.
- O script busca o arquivo original público durante o build e valida cabeçalho, versão, extensão, propriedades do material, quantidade de animações e textura.
- Como o specularFactor original é preto e não há mapa especular/glossiness, a conversão preserva a diffuseTexture como baseColorTexture, mantém metallicFactor 0 e converte glossinessFactor 0.2236068 em roughnessFactor 0.7763932.
- Remove apenas a extensão legada do material já convertido. Os chunks binários, imagem/textura e dados de animação são mantidos.
- Se a estrutura encontrada for diferente da esperada, o script interrompe o build em vez de descartar dados silenciosamente.
- Saída gerada no build: public/glbbiel/cat_toon_animated_pbr.glb.
- O arquivo original remoto não é sobrescrito.
- O build do Vite agora executa o script de preparação antes da compilação.
- URL padrão do gato alterada para /glbbiel/cat_toon_animated_pbr.glb.
- Configurações antigas que ainda apontem exatamente para a URL legada conhecida são redirecionadas para o arquivo convertido local; URLs personalizadas diferentes continuam respeitadas.
- Atribuição incluída em public/glbbiel/CAT_ATTRIBUTION.txt: ToonWorks, Cat – Toon Animated, CC BY-NC 4.0, fonte Sketchfab. O uso permanece não comercial.

Validação local do arquivo:
- A conversão de teste foi executada sobre o arquivo recuperado.
- Resultado: 1.005.472 bytes.
- Cabeçalho GLB 2.0 válido.
- 13 animações mantidas.
- 1 textura e 1 imagem mantidas.
- O material C_Cat_Mixed agora possui baseColorTexture index 0, metallicFactor 0 e roughnessFactor 0.7763932.
- Esta validação confirma a estrutura do arquivo convertido, mas ainda não substitui a inspeção visual no navegador.

Commits desta correção:
- Script inicial: 7ed3f6753f1e734622f6f3378dfa2dea71c883a1.
- Atribuição: 5be31f556b5a97e797c3fbb3c2c4a6ae1a08ce40.
- Build prévio: 2b0a71301d52295ee6885f5d0ce0e349d2a70cf9.
- URL padrão no visualizador: 321bdecd3773e63284bf1e76fff19a333685d786.
- Migração de configurações antigas: 0878b57395ef6a5f49693e00319b409d3b93515d.
- Parsing seguro do JSON GLB: 6dd74baceb13279ce03b8583539a89cef5bf2f01.

Próxima verificação automática:
- Acompanhar o deployment de preview gerado pela branch e confirmar se o script consegue buscar o original, gerar o GLB compatível e concluir o Vite build.
- Depois, abrir a aba Pet em navegador Android e validar textura, orientação, escala, chão, câmera, cores por parte e animações.
- Não marcar o gato como visualmente aprovado antes desse teste.

Limites mantidos:
- Nenhuma alteração em produção, autenticação, banco, RLS, moedas, inventário ou progresso.
- A correção está restrita à branch redesign/nosso-mundo-evolucao.


============================================================
62. REFINO DA INTERAÇÃO 360°, STATUS E NAVEGAÇÃO (05/12/2026)
============================================================

- Correção adicional do gesto 360°: o componente diferencia arraste de toque simples; arrastar para girar não dispara carinho/pulo acidentalmente.
- O modelo gira pelo eixo vertical através da orientação do próprio GLB. Os controles de órbita da câmera permanecem desativados.
- O painel de status agora é aberto pelo botão de atividade no cabeçalho; reúne Fome, Sede, Higiene, Energia, Diversão e XP. Os indicadores deixaram de ocupar a tela do palco.
- O menu lateral foi agrupado em Nossa História, Nosso Lar, Nossas Conquistas e Conta e Loja.
- O botão de atualizar/substituir GLB foi removido da interface normal do Pet.
- A tela Pet usa viewport fixa de 100svh e esconde a navegação global, sidebar e chat flutuante enquanto ativa, para não duplicar a barra inferior.
- A identidade visual foi revisada para ameixa noturna, lavanda e champanhe, inclusive no login. A foto real do casal e o fluxo de PIN foram mantidos.
- Build Vercel desta sequência ainda pendente de conclusão.
- A posição física real das patas no chão ainda exige inspeção visual em Android. A sombra reforçada é visual; não representa um motor de física com gravidade/colisão.
- O GLB e as animações continuam intactos; não houve alteração de banco, RLS, autenticação, PIN, compras, moedas ou progresso.


============================================================
63. DESATIVAÇÃO DO MOVIMENTO AUTÔNOMO ALEATÓRIO (05/12/2026)
============================================================

- Removido o temporizador/cérebro autônomo que trocava aleatoriamente entre clips do gato.
- O GLB não inicia mais caminhadas, corridas, escavações ou poses aleatórias por conta própria. As animações são acionadas por ações explícitas de cuidado/brincadeira; o estado neutro permanece no clip Idle.
- A rotação 360° continua sendo aplicada ao próprio modelo pelo gesto horizontal; a câmera não recebe controles de órbita.
- Commit: a0d4c564fd3aad82ce3ce1a22b1a3b84e4597c21.
- Esta alteração evita movimento aleatório do modelo, mas não substitui medição de bounding box/ajuste de origem do GLB para confirmar contato real das patas com o piso. Essa validação permanece pendente de inspeção visual do preview.


============================================================
64. AJUSTE FINAL DO PALCO E LIMPEZA DO PET (05/12/2026)
============================================================

- Removido o fluxo de upload/substituição manual do GLB da tela Pet e seus estados/imports sem uso. O modelo ativo é o GLB preparado pelo build.
- Adicionada sombra de contato visual no piso, alinhada ao palco fullscreen.
- O GLB publicado foi consultado diretamente no deployment pronto: resposta HTTP 200, arquivo GLB 2.0; o accessor principal apresenta limite inferior Y de aproximadamente -0,0089 e superior de 1,2492, indicando que a geometria base já alcança praticamente o plano Y=0. Isso ajuda a descartar um grande deslocamento vertical intrínseco na malha principal; não substitui inspeção de renderização.
- Commits: 9de949c6d301ccc6de054ff4fda712d205fd4841; b837fe7bf26c690ac87d81b5b21edf79026cc76b.
- O deployment pronto dpl_8DVozmRukn93kmiA2Xu5RSAodFAr (READY) compilou o código até o commit dbac8ce39d115df1fa676055bf8fa1356d08381c. O build concluiu com 2.236 módulos transformados e Vite concluído em 12,26 s.
- Os commits posteriores (remoção do cérebro autônomo, limpeza do upload e sombra de contato) permanecem gravados na branch, mas não foram publicados neste deployment.
- Uma nova publicação manual foi bloqueada pelo limite diário gratuito da API do Vercel (código api-deployments-free-per-day; retry em 24 horas). Não repetir tentativas nem alterar plano/faturamento.
- A URL de preview pronta representa o commit dbac8ce, não os commits posteriores. A branch GitHub contém as correções mais recentes.


============================================================
65. REVISÃO DE PET, ESTATÍSTICAS E IDENTIDADE VISUAL (05/12/2026)
============================================================

- Removido o cooldown de carinho: tocar no pet pode ser repetido sem bloqueio; cada toque continua registrando carinho, XP, afeto e progresso normalmente.
- As ações de carinho do palco e do botão agora não exibem temporizador.
- A reprodução de clips do GLB força loop=false para que uma reação não fique repetindo continuamente.
- Indicadores de Fome, Sede, Banho, Energia e Diversão foram redesenhados como pequenas bolhas com ícones, números e contorno verde.
- A identidade global foi revisada para tons confortáveis de linho, oliva, areia e madeira clara; login recebeu cartão claro e acolhedor, preservando o fluxo de PIN e as fotos reais.
- Cenários de sala, cozinha, banheiro e quarto estão em produção visual; a geração Picsart foi recusada por saldo de API insuficiente. Não foi criada nem publicada imagem de fundo a partir desse pedido ainda.
- Física real de colisão/gravidade ainda não foi implementada nesta alteração; não declarar concluída.
- Branch de trabalho: redesign/nosso-mundo-evolucao. Nenhuma alteração em produção.


============================================================
66. CENÁRIOS 3D E INTERAÇÕES LIVRES DO MASCOTE (05/12/2026)
============================================================

- Substituídos os desenhos CSS planos dos quatro cômodos por um componente Three.js dedicado: sala, cozinha, banheiro e quarto têm geometria 3D, paredes, piso, móveis, materiais, iluminação hemisférica/direcional, sombras e câmera fixa.
- O cenário é renderizado em uma camada atrás do GLB do mascote; o modelo do gato continua sendo o GLB existente e não foi substituído por imagem.
- Os cenários têm luz ambiente suave e variação discreta de iluminação. O centro do piso fica livre para manter o pet legível.
- A geração de fundos no Picsart foi tentada em lote de quatro ambientes, mas a execução foi recusada por saldo de API insuficiente. Não houve cobrança nem assets gerados; por isso a solução implementada é geometria 3D local, sem dependência paga.
- Removidos cooldowns de carinho, alimentação, água, banho, sono e brincadeiras/danças. As ações continuam respeitando espectador, estado de sono, pet ativo/morto, disponibilidade de cômodos e requisitos de pote/cozinha/banheiro.
- O GLB não recebe autoplay; os clips só são acionados por ação explícita e a reprodução força loop=false.
- Estatísticas agora aparecem em pequenas bolhas com ícone, valor numérico e contorno verde. O painel detalhado de cuidados continua acessível pelo botão de status.
- A identidade global foi ajustada para oliva profundo, linho, areia e madeira clara, com login claro e confortável. O PIN e a autenticação não foram alterados.
- Física real do corpo do pet (gravidade, colisão com móveis, empurrar/brincar com objetos e resposta física ao chão) ainda precisa ser implementada e testada. As sombras e a cena 3D não devem ser confundidas com um motor de física.
- Próxima etapa: revisar visualmente os quatro cenários no Android, completar o sistema de física e continuar o refinamento do mascote e das animações individuais sem loop.
- Branch: redesign/nosso-mundo-evolucao. Nenhuma alteração em produção.


============================================================
67. RETOMADA DA AUDITORIA, LOCALIZAÇÃO DOS GLBs E CORREÇÃO DO BUILD (05/12/2026)
============================================================

CONTINUIDADE E HISTÓRICO VISUAL
- O README.txt foi lido integralmente antes de qualquer alteração. Versão consultada: 2.159 linhas, blob SHA 5662a17ee614d6f1cf9eba8088b7ace15f72660e.
- Foram recuperadas as decisões das conversas “Melhorar design interativo (1)” e “Melhorar design interativo (2)”: branch de trabalho redesign/nosso-mundo-evolucao; commit visual de referência 13ee0be52f3757cbeaa527f57ed5c1ca9b208abe; menu da branch de teste aprovado; textos existentes aprovados devem ser preservados; prioridade mobile-first com composição responsiva própria para tablet, desktop e celular landscape; desktop deve ocupar a tela sem esticar elementos ou deixar a Home pequena; animações suaves e design premium em todas as áreas.
- Referência do buquê é apenas padrão de qualidade visual (profundidade, composição, movimento e acabamento), não conteúdo a copiar. Identidade do Nosso Mundo permanece romântica e mágica; não converter em dashboard genérico.
- Login explicitamente congelado até o usuário enviar nova referência. Não alterar login, senhas, usuários, PINs, permissões ou autenticação nesta etapa.

ESTADO DO REPOSITÓRIO
- Repositório: DAIgrok/Gabriel-Samella.
- Branch confirmada por Git ref: redesign/nosso-mundo-evolucao.
- HEAD consultado antes desta correção: 7595c49e28c24a41b56ee513b93f4f5b7bb9acd7 (05/12/2026).
- O commit 13ee0be de 03/12/2026 continua no histórico da branch.
- Árvore Git recursiva da branch: 200 entradas, sem arquivos .glb versionados. Existe public/glbbiel/, mas contém apenas CAT_ATTRIBUTION.txt; também existem scripts/prepare-pet-glb.mjs e componentes GLB.
- O projeto Lovable “Project Revival” (a36598d5-d14f-4a73-a86a-180a34dde2ed) não é prova de que a branch de trabalho está sincronizada: seu último commit observado era d2d7ce9c1d70b2906a49b1f1a1ddcffab7af63c7, distinto do HEAD desta branch. Não usar esse projeto para escrever nesta branch nem criar outro projeto.

GATO GLB E SUPABASE STORAGE
- Projeto Supabase confirmado: nigimqjplcczxcbygjba, status ACTIVE_HEALTHY.
- Bucket Cat confirmado como público. Consulta read-only a storage.objects retornou exatamente um objeto: cat__toon_animated.glb, 1.005.628 bytes, MIME model/gltf-binary, HTTP status registrado 200.
- Nenhum GLB de casa ou árvore foi encontrado no bucket Cat; não foi presumida a presença desses arquivos.
- Bucket Cat não tem limite de tamanho nem restrição de MIME configurados no registro consultado. Portanto, estruturalmente pode armazenar também outros GLBs; o upload real dos modelos ainda não foi feito.
- O bucket público adicional chat-media tem limite de 10 MB e tipos de mídia de chat; não é o destino indicado para GLBs.
- O script scripts/prepare-pet-glb.mjs busca o gato no bucket Cat e converte o material legado KHR_materials_pbrSpecularGlossiness para metallic-roughness, mantendo textura e 13 animações. O log real do Vercel no deployment dpl_CTuFEDCpA1ND4JWF8hYbUtke4p2V confirmou: GLB preparado, 1 material convertido, 13 animações e textura preservada. Isso valida a etapa de obtenção/conversão no build, não a renderização visual no navegador.
- A validação visual do gato no navegador Android continua pendente. Browser conectado não estava disponível nesta sessão por falta do contexto de origem.

CASA E ÁRVORE
- A árvore recursiva do Git não contém os nomes forest-sided_a_peaceful_place_to_live_diorama.glb ou stylized_tree_diorama (1).glb, nem qualquer arquivo .glb.
- Foram localizados na Biblioteca do ChatGPT os arquivos stylized_tree_diorama (1)(1).glb (~44,8 MB), forest-sided_a_peaceful_place_to_live_diorama(1).glb (~66,5 MB) e Nosso-Mundo-GLBs-mobile-recuperados.zip (~22 MB), conforme listagem de arquivos da conversa anterior.
- A tentativa de anexar os arquivos da Biblioteca diretamente ao Lovable foi bloqueada por BLOCKED_FILE_REFERENCE. Não houve transferência nem integração.
- A pasta Google Drive informada pelo usuário foi tentada anteriormente, mas não ficou acessível pelo conector disponível nesta sessão. Não afirmar que seu conteúdo foi verificado.
- Os modelos da Biblioteca precisam ser transferidos para o bucket Cat ou outro storage compatível; nenhum upload de casa/árvore foi realizado.
- A casa no pacote é descrita como diorama/cenário; não declarar que possui interiores de mansão sem inspecionar a geometria.

DEPLOYMENT E CAUSA DO BUILD FALHO
- Projeto Vercel existente confirmado: gabriel-samella-bmfs, conectado ao repositório DAIgrok/Gabriel-Samella.
- Último deployment de preview observado: dpl_CTuFEDCpA1ND4JWF8hYbUtke4p2V, branch redesign/nosso-mundo-evolucao, commit bb942d028c5cb0da5eff8e1e171529e07c4f4301, estado ERROR.
- Log do build confirmou que o script do gato terminou com sucesso; o Vite falhou em src/components/pets/RoomEnvironment3D.tsx:167:8 por declaração duplicada do identificador frame. A causa era a colisão entre const frame (material da moldura) e let frame (contador da animação), no mesmo escopo.
- Correção mínima aplicada: renomeado apenas o contador para animationTick, mantendo o cálculo e o comportamento da luz ambiente.
- Arquivo modificado: src/components/pets/RoomEnvironment3D.tsx.
- Commit da correção: 0084cd77a1a5a4ad503f0f0f1aa4bb33fbdd1ba1.
- Não foi iniciado deployment manual. A correção ainda precisa de build/preview automático para confirmar que o erro foi eliminado; não declarar build aprovado antes dessa validação.
- Não houve alterações em produção, banco de dados, Storage, RLS, autenticação, PINs, permissões, moedas, inventário, fotos, chat ou progresso.

TESTES E PRÓXIMOS PASSOS
1. Verificar se a integração Git → Vercel gerou preview automático para o commit 0084cd77a1a5a4ad503f0f0f1aa4bb33fbdd1ba1. Não repetir deploy manual se houver limite diário gratuito.
2. Quando o build automático estiver disponível, abrir a prévia em navegador real e validar visualmente o gato: textura, escala, orientação, enquadramento, toque, animações e responsividade Android.
3. Transferir os GLBs de árvore e casa recuperados da Biblioteca para o Storage público após obter um caminho de transferência aceito; registrar URL e tamanho reais. Não substituir os originais.
4. Verificar licença/atribuição de cada modelo antes de publicar. Não presumir que licenças são iguais entre arquivos.
5. Integrar os GLBs em visualizadores nativos fullscreen e validar os gestos; não usar iframe/Sketchfab.
6. Depois de os GLBs estarem funcionando, retomar Home, NPC sazonal, player, galeria, loja, jogos, chat e demais áreas conforme prioridades do usuário.
7. Login continua aguardando a nova referência visual do usuário.

VALIDAÇÃO DESTA ETAPA
- README consultado integralmente antes da edição.
- Git branch, HEAD, árvore recursiva, bucket, objeto do gato e logs de build consultados.
- Correção do conflito de identificador registrada em commit.
- Nenhum teste local foi executado nesta sessão; a confirmação do build corrigido depende do próximo preview automático.


============================================================
68. AUDITORIA DE ARQUIVOS 3D, STORAGE E PRÉVIA ATUAL (05/12/2026)
============================================================

ESTADO ATUAL DO GIT E DA PRÉVIA
- Branch confirmada: redesign/nosso-mundo-evolucao.
- HEAD consultado: a44bc53cfb7bb0bc2a8912e284a985a4abc0577b (commit "docs: record GLB audit, branch state and build fix").
- Commit 0084cd77a1a5a4ad503f0f0f1aa4bb33fbdd1ba1 existe no histórico e renomeia corretamente o contador de animação para animationTick em src/components/pets/RoomEnvironment3D.tsx; o commit seguinte a44bc53 registra a auditoria.
- GitHub Actions "Validate Nosso Mundo", run 47502671338, no commit a44bc53, estado completed/success. A confirmação detalhada dos passos deve ser consultada no run se necessário.
- Projeto Vercel existente: gabriel-samella-bmfs. Deployment dpl_DRNSYyBof3B9zKRsAKAtFisS2jBu, commit a44bc53, estado READY. O alias da branch aponta para este deployment: https://gabriel-samella-bmfs-git-redesign-nosso-mundo-evolucao-daigrok.vercel.app.
- Deployment antigo dpl_CTuFEDCpA1ND4JWF8hYbUtke4p2V, commit bb942d028c5cb0da5eff8e1e171529e07c4f4301, permanece ERROR e não representa o HEAD atual. Não repetir tentativa manual nem criar outro projeto.
- Nenhum commit desta etapa foi aplicado em main/produção.

ARQUIVOS RECUPERADOS NA BIBLIOTECA
- Listagem recursiva da Biblioteca encontrou:
  - stylized_tree_diorama (1)(1).glb — 44.805.396 bytes.
  - forest-sided_a_peaceful_place_to_live_diorama(1).glb — 66.518.964 bytes.
  - Nosso-Mundo-GLBs-mobile-recuperados.zip — 22.063.312 bytes.
  - Duplicatas dos originais e de pacotes ZIP também existem; os arquivos listados têm tamanhos idênticos.
- O ZIP foi materializado para inspeção e contém:
  - public/glbbiel/stylized_tree_diorama_mobile.glb — 4.583.652 bytes.
  - public/glbbiel/forest_house_mobile.glb — 22.184.436 bytes.
  - public/glbbiel/ATTRIBUTION.txt.
- Validação binária: ambos os arquivos do ZIP têm cabeçalho GLB 2.0 válido e comprimento declarado igual ao tamanho real.
- stylized_tree_diorama_mobile.glb: 9 nós, 8 meshes, 8 materiais, 16 texturas, sem animações e sem extensões obrigatórias. Nomes dos nós incluem Tree, Base, Bank1 e grupos de Grass; portanto é o candidato mobile mais próximo do diorama de árvore pedido. Os atributos das meshes listadas incluem POSITION e TEXCOORD_0; não foi observado atributo NORMAL na inspeção inicial, então iluminação/renderização precisa ser validada no navegador antes de aprovar visualmente.
- Original stylized_tree_diorama (1)(1).glb: 16.905 nós, 8.414 meshes, 8 materiais, 13 texturas e sem animações. O tamanho e a quantidade de objetos tornam o original inadequado como primeira opção para Android sem otimização adicional.
- forest_house_mobile.glb: 129 nós, 60 meshes, 46 materiais, 44 texturas, sem animações e extensão KHR_materials_clearcoat opcional. A geometria/nomeação inclui groundplane, água, árvores, varanda, exterior, porta, doghouse, sofá, almofadas, scooter, plantas, lampião e outros objetos externos. É um diorama exterior detalhado; não há evidência de interior de mansão/cômodos internos no arquivo inspecionado.
- Original forest-sided_a_peaceful_place_to_live_diorama(1).glb: 66.518.964 bytes, 129 nós, 60 meshes, 46 materiais e 44 texturas. O derivado mobile reduz o tamanho para 22.184.436 bytes, preservando a estrutura geral da cena e as texturas.
- ATTRIBUTION.txt do pacote declara CC BY 4.0:
  - House diorama — "Forest-sided, a peaceful place to live: Diorama", Cleuza Costa, https://sketchfab.com/3d-models/forest-sided-a-peaceful-place-to-live-diorama-01bde51946244b9db917bf9370ef605b.
  - Tree diorama — "Stylized Tree Diorama", TheCrownLP99, https://sketchfab.com/3d-models/stylized-tree-diorama-bf809101703b402ca12e5c3591febeb4.
  - O arquivo de atribuição descreve os derivados mobile como combinações de geometria repetida e redimensionamento/compressão de texturas; os originais não foram sobrescritos.

ASSETS RAW JÁ EXISTENTES NO CLOUDINARY
- Conta Cloudinary consultada em modo somente leitura; quatro modelos raw foram encontrados:
  - "Árvore do Amor — modelo 3D", public_id nosso-mundo/models/tree-love, URL https://res.cloudinary.com/r3vmqjwx/raw/upload/v1795514824/nosso-mundo/models/tree-love, 2.723.252 bytes.
  - "Casa exterior 3D - Nosso Mundo", public_id nosso-mundo/models/nosso-mundo/models/cozy-home-exterior.glb, URL https://res.cloudinary.com/r3vmqjwx/raw/upload/v1795516155/nosso-mundo/models/nosso-mundo/models/cozy-home-exterior.glb, 8.901.824 bytes. O nome e display_name indicam exterior; não foi possível inspecionar a geometria binária nesta sessão, portanto interior/mansão completa não está confirmado.
  - "Carpa dourada — modelo 3D", public_id nosso-mundo/models/golden-carp, URL https://res.cloudinary.com/r3vmqjwx/raw/upload/v1795515162/nosso-mundo/models/golden-carp, 406.804 bytes.
  - "Gatinho creme e laranja — modelo 3D", public_id nosso-mundo/models/cream-ginger-cat, URL https://res.cloudinary.com/r3vmqjwx/raw/upload/v1795515090/nosso-mundo/models/cream-ginger-cat, 1.993.800 bytes.
- O backup GLB disponível de tree-love foi inspecionado: GLB 2.0, 1 mesh, 45.470 vértices, 2 texturas WebP, EXT_texture_webp obrigatória, sem animações; bounding box aproximado 5,5 × 5,26 × 4,88.
- O backup GLB de golden-carp foi inspecionado: GLB 2.0, 1 mesh, 2.904 vértices, 2 texturas WebP, EXT_texture_webp obrigatória, sem animações; bounding box aproximado 0,45 × 0,194 × 0,151.
- O backup GLB de cream-ginger-cat foi inspecionado: GLB 2.0, 1 mesh, 33.887 vértices, 2 texturas WebP, EXT_texture_webp obrigatória, sem animações. Não substituir o gato principal animado por esse modelo estático.
- Os assets Cloudinary estão disponíveis como arquivos raw públicos, mas não há informação de licença nos metadados consultados. Não atribuir licença presumida.
- A ferramenta Cloudinary recusou os caminhos locais materializados (path e file://) com "Unsupported source URL"; nenhum upload foi criado ou sobrescrito. Os modelos já existentes no Cloudinary não foram alterados.

SUPABASE STORAGE
- Projeto nigimqjplcczxcbygjba: bucket Cat público, sem limite de tamanho configurado, com cat__toon_animated.glb (1.005.628 bytes). Nenhum GLB de casa ou árvore encontrado nesse projeto.
- Projeto nwwvqudztjhxwxovhsjt: bucket pet-assets público, limite 5 MB e sem objetos GLB listados. O pacote mobile da árvore tem 4.583.652 bytes e caberia pelo limite nominal, mas o conector Supabase disponível não expõe operação de upload de Storage nesta sessão.
- O bucket Cat pertence a outro projeto Supabase e a consulta de políticas não mostrou política de upload para Cat. Não alterar RLS/policies nem inserir objetos via SQL.
- A URL pública do gato permanece a fonte confirmada no script prepare-pet-glb.mjs. O build Actions passou, mas a validação visual do modelo no navegador Android ainda é necessária.

GOOGLE DRIVE E LIMITAÇÕES DE TRANSFERÊNCIA
- A pasta informada pelo usuário continua registrada: https://drive.google.com/drive/folders/1PuloLRkovYv9JnwYiLcwBwbutcHz6teA.
- Não há conector Google Drive disponível entre as ferramentas desta sessão; a tentativa de abrir a pasta pela ferramenta web não conseguiu recuperar o conteúdo. Não afirmar que o Drive foi inspecionado.
- Os GLBs da Biblioteca foram localizados e materializados para inspeção; não foram enviados ao GitHub, Supabase ou Cloudinary.
- Não houve geração de novo modelo, cobrança, ativação de plano pago ou alteração de dados persistentes.

PENDÊNCIAS DE INTEGRAÇÃO
1. Integrar os assets Cloudinary já hospedados por meio de URLs locais de build, validando GLB 2.0, JSON chunk, tamanho, extensões e resposta de rede antes de renderizar.
2. Árvore: comparar o asset Cloudinary tree-love com o derivado CC BY 4.0 stylized_tree_diorama_mobile.glb; o segundo inclui nós Tree/Base/Bank/Grass, mas exige validação de normais/iluminação e transferência para hosting público.
3. Casa: cozy-home-exterior.glb é candidato exterior; forest_house_mobile.glb é diorama exterior, não interior. Não declarar mansão com interior pronto. Continuar procurando um modelo completo de interior antes de afirmar que a casa está concluída.
4. Aquário: golden-carp é um GLB de peixe real, não um aquário completo. A cena do tanque ainda é Three.js e não foi substituída por GLB de aquário.
5. Pet: manter cat__toon_animated.glb como modelo principal e validar textura, 13 animações, escala e toque no preview.
6. Não alterar login, PIN, usuários, autenticação, dados, moedas, inventário, fotos, chat ou permissões nesta etapa.
7. Depois dos GLBs, continuar a Home/NPC, player, galeria, loja, jogos, chat, navegação, responsividade e refinamento visual conforme as conversas "Melhorar design interativo (1)" e "(2)".

TESTES/ESTADO DESTA AUDITORIA
- Biblioteca: listagem recursiva concluída; arquivos GLB/ZIP recuperados e inspecionados.
- GLB: cabeçalhos e metadados dos originais e derivados do ZIP validados; backups Cloudinary de tree-love, golden-carp e cream-ginger-cat validados como GLB 2.0.
- Supabase: buckets e objetos consultados somente leitura.
- GitHub Actions: run 47502671338 no commit a44bc53 com conclusão success.
- Vercel: deployment dpl_DRNSYyBof3B9zKRsAKAtFisS2jBu READY para o commit a44bc53; preview da branch atual.
- Nenhuma validação visual do novo tree-love, house exterior ou golden-carp foi feita no navegador ainda.
- Nenhum arquivo de código foi alterado durante a auditoria desta seção; alterações futuras devem ser registradas em nova seção com os respectivos hashes.


============================================================
69. INTEGRAÇÃO GLB INICIAL E CORREÇÃO DE TIPAGEM (05/12/2026)
============================================================

ALTERAÇÕES NO CÓDIGO
- Commit c6f3a3b8dc6fb3481d194d16f0e49f853f494ff4:
  - Adiciona scripts/prepare-3d-assets.mjs para baixar tree-love, cozy-home-exterior.glb e golden-carp do Cloudinary durante o build.
  - Valida cabeçalho GLB 2.0, comprimento declarado, JSON chunk, presença de meshes, extensões obrigatórias permitidas e tamanho máximo de 18 MB; gera public/glbbiel/asset-manifest.json.
  - package.json passa a executar prepare-pet-glb.mjs e prepare-3d-assets.mjs antes do Vite.
  - initialData.ts adiciona URLs padrão locais e resolvers que preservam GLBs customizados diretos; URLs de páginas/embeds não são aceitas.
  - LoveTreeView usa o resolver da árvore e mantém o visualizador GLB 3D em tela ampla.
  - DreamHouseView usa o resolver da casa, rotula explicitamente "Exterior da casa" e remove a instrução flutuante de gestos; o arquivo Cloudinary encontrado é identificado como exterior, não como interior de mansão.
  - AquariumCanvas3D passa a carregar a carpa dourada real em GLB para a espécie koifish quando o arquivo termina de carregar; outras espécies e o estado persistente do aquário permanecem inalterados. A carpa do arquivo não possui animações embutidas; seu deslocamento no tanque usa o movimento existente do aquário.
- Commit 35aea1a7eb7bd0a1799fcf2fd9bb6eb584718dc1 corrige o JSX da tela externa da casa e a gravação de newline do manifesto.

VALIDAÇÃO E ERRO ENCONTRADO
- GitHub Actions run 47503481490 no commit 35aea1a falhou na etapa TypeScript (npm run lint / tsc --noEmit), antes do build de produção.
- Erros reais: TS2339 em AquariumCanvas3D.tsx, linhas 705-706: finL e finR não estavam declarados no tipo de retorno de buildGlbFishMesh.
- Nenhum deployment novo ficou disponível no Vercel: o status de commit foi bloqueado por build-rate-limit. O preview READY anterior permanece no commit a44bc53 e não contém estas alterações. Nenhum deploy manual foi iniciado.
- Correção aplicada nesta revisão: declarar finL e finR como propriedades opcionais no retorno de buildGlbFishMesh, compatíveis com SwimActor. A repetição de TypeScript/build está pendente após este commit.

LIMITES E PRESERVAÇÃO
- Os modelos Cloudinary são baixados para public/glbbiel no momento do build; os binários não são gravados no Git.
- A árvore usada nesta integração é o asset já hospedado tree-love (1 mesh, 45.470 vértices, duas texturas WebP, sem animações), não o derivado histórico stylized_tree_diorama_mobile.glb.
- A casa usada nesta integração é cozy-home-exterior.glb (8,90 MB). O nome/metadata indicam exterior; não há confirmação de interior nem de mansão completa. A UI não a apresenta como interior.
- O peixe usado é golden-carp (406.804 bytes; 1 mesh; 2.904 vértices; duas texturas WebP; sem animações).
- O GLB principal cat__toon_animated.glb continua inalterado.
- Nenhuma senha, autenticação, PIN, permissão, rota, banco de dados, moeda, compra, inventário, foto, chat ou progresso foi alterado.
- Nenhuma mudança em main/produção. Preview Vercel permanece bloqueado por quota, sem tentativa manual.


============================================================
70. REFINAMENTO INTERATIVO DA HOME E NAVEGAÇÃO (05/12/2026)
============================================================

ALTERAÇÕES APLICADAS
- HomeView:
  - O card "Mascote Ativo" deixa de usar a imagem estática homePetBanner e passa a usar ModelViewerPetStage com o GLB do pet atual resolvido pela arquitetura existente.
  - O modelo reage ao toque com as animações de alegria já presentes no visualizador e alterna falas locais; não altera moedas, fome, experiência, inventário ou progresso.
  - Quando a música está tocando, o visualizador recebe danceMove="dance"; a fala acompanha a música. No ambiente sazonal de neve, a fala muda para o tema de inverno.
  - Movimento flutuante do enquadramento respeita prefers-reduced-motion. Se o GLB não carregar, a mensagem deixa explícito que o modelo 3D falhou; não substitui silenciosamente por gato procedural.
  - A rota de Cartas foi removida apenas dos atalhos da Home; dados e rota continuam no código.
- ModelViewerPetStage:
  - O modo embedded deixa de impor min-h-[100svh] e passa a usar altura compacta de 156px; o modo de tela cheia permanece com min-h-[100svh].
- RelationshipCounter:
  - Os seis blocos numéricos separados foram reorganizados em uma composição única: anos/meses/dias com divisórias discretas e relógio ao vivo compacto.
  - Cálculo do tempo de relacionamento, data inicial, total de dias, progresso para o próximo aniversário e recompensas sazonais permanecem intactos.
  - Adicionadas semântica de botão e região de tempo sem anúncios de segundo a segundo para leitores de tela.
- Navigation:
  - Cartas removida apenas dos itens visíveis da barra inferior, menu lateral e agrupamento de navegação; a rota e os dados não foram apagados.
  - Contraste dos ícones/labels inativos aumentado e botões de navegação receberam aria-label/aria-current.
- Login, autenticação, PIN, permissões, chat, fotos, compras, moedas, inventário, árvore, aquário e progresso persistente não foram alterados.

VALIDAÇÃO
- Alterações de Home/contador/navegação registradas nesta revisão; TypeScript, build de produção e inspeção visual ficam pendentes do próximo run.
- O deployment Vercel mais recente disponível continua sendo o anterior à integração GLB; commits recentes permanecem sem preview atualizado devido ao build-rate-limit. Não houve tentativa manual de deploy.


============================================================
71. CORREÇÃO DA NAVEGAÇÃO E RESULTADO DA PRIMEIRA VALIDAÇÃO HOME (05/12/2026)
============================================================

- Commit 063c718550708e266bb6a0e06ab16b421de9b971 reuniu o mascote GLB reativo, o contador reorganizado, o ajuste de altura embedded e a remoção visual de Cartas.
- GitHub Actions run 47503886237 falhou na etapa TypeScript antes do build: TS1005 em Navigation.tsx, linha 128, causado pela falta do fechamento "}" no callback onClick do botão da barra inferior após adicionar aria-current.
- Correção aplicada nesta revisão: fechamento do callback restaurado; contraste inativo da navegação ajustado para text-white/70 e estado ativo para violeta mais claro.
- O conteúdo de Cartas permanece no código e no tipo de rota; apenas os atalhos visíveis foram retirados.
- Novo teste TypeScript/build fica pendente após este commit. A prévia Vercel segue sem deployment novo devido ao build-rate-limit; não iniciar deploy manual.


============================================================
72. VALIDAÇÃO DA PRÉVIA, ENTREGA DOS GLBs E ESCOPO DOS MODELOS (05/12/2026)
============================================================

BUILD E DEPLOYMENT
- Commit de código/documentação atual: f36645d5787db19a241114a854fcf75dee5db63c, branch redesign/nosso-mundo-evolucao.
- GitHub Actions run 47503972238: completed/success. TypeScript check e Production build concluídos com sucesso.
- Vercel deployment dpl_5FoyUsrshd3sBwZbyv1Vy1chmabQ: READY, projeto gabriel-samella-bmfs, commit f36645d, branch de teste. O alias da branch foi confirmado apontando para esse deployment.
- HTML da prévia respondeu HTTP 200, título "Nosso Mundo ♡", com assets JS/CSS carregados.
- A tentativa de Browser list_tabs não pôde acessar o navegador porque não havia contexto de navegador de origem. Portanto, não há captura visual real nesta sessão; a inspeção de layout/touch no aparelho ainda é necessária.

ENTREGA REAL DOS MODELOS NA PRÉVIA
- /glbbiel/asset-manifest.json respondeu HTTP 200, content-type application/json.
- Todos os quatro arquivos responderam HTTP 200 e content-type model/gltf-binary:
  - /glbbiel/cat_toon_animated_pbr.glb
  - /glbbiel/tree-love.glb
  - /glbbiel/cozy-home-exterior.glb
  - /glbbiel/golden-carp.glb
- tree-love.glb: 2.723.252 bytes; GLB 2.0; 1 nó, 1 mesh, 1 material, 2 texturas, sem animações; atributos POSITION, NORMAL, TEXCOORD_0 e TANGENT presentes. SHA-256: 089ff5a34ab8a833525c7939428d335a9c27a7affe7f4fdf66fe32e72ad8ec21.
- cozy-home-exterior.glb: 8.901.824 bytes; GLB 2.0; 95 nós, 87 meshes, 27 materiais, 48 texturas, sem animações. O JSON contém Floor | interior finish, Ceiling | sala, janelas/venezianas da sala, varanda, estrutura, telhado e paredes. Não há mobiliário interno nem múltiplos cômodos mobiliados confirmados; portanto é uma estrutura arquitetônica/casa com exterior e elementos de sala, não uma mansão mobiliada. SHA-256: e79ba2ac26a5f97de199147b8236c78f7f62ff8360fdd73afff2aab666f18116.
- golden-carp.glb: 406.804 bytes; GLB 2.0; 1 mesh, 2.904 vértices, 1 material, 2 texturas, sem animações. O movimento no tanque é feito pelo sistema de nado existente; a cauda não tem animação própria no arquivo. SHA-256: f186562f305d9311bce65fbc301e24b1715df78b402cde910e866ac7e87d1af3.
- cat_toon_animated_pbr.glb: 1.005.628 bytes; 13 animações verificadas no JSON: Dig, Eat, Feeding, Happy, Idle, Jump, Run, Sit, SitIdle, SitStandUp, Stand, Walk, Walk_2. O arquivo principal do gato permanece o mesmo.
- Os quatro arquivos foram entregues pelo deployment Vercel e o manifesto registra tamanho, versão, nós/meshes, materiais, texturas, animações e hashes. Isso valida o download, empacotamento e entrega HTTP, mas não substitui validação visual do enquadramento, iluminação, controles por toque e comportamento das animações.

LIMITES AINDA ABERTOS
- Não foi localizado um GLB completo de aquário/tanque nos buckets, Cloudinary ou Biblioteca consultados. O tanque permanece uma cena Three.js; a carpa dourada agora é GLB real.
- O arquivo de casa ainda não comprova uma mansão com interior mobiliado. Continuar procurando um modelo completo de interior e móveis compatíveis; não apresentar o modelo atual como mobiliado.
- A árvore Cloudinary tree-love é um modelo estático sem animações embutidas. Vento, folhas, neve, flores e efeitos sazonais devem ser efeitos de cena separados, sem alterar a geometria original.
- A prévia está pronta no projeto existente. Nenhum deploy manual foi disparado, nenhum projeto novo foi criado e main/produção não foi modificada.


============================================================
73. FEEDBACK SONORO DE INTERFACE (05/12/2026)
============================================================

- audioSynth.ts adiciona playUiClick(): som curto e suave de toque em vidro, criado com dois osciladores filtrados e um transiente discreto; sem arquivos externos ou serviços pagos.
- O som respeita o mute e o volume global do SoundEngine. Erros ou ausência de AudioContext não interrompem ações da interface.
- playUiClickFromEvent só toca para botões, elementos role=button e links; ignora controles desabilitados, aria-disabled e elementos com data-ui-sound="off".
- Navigation recebe o som nos itens da barra inferior e do menu lateral.
- HomeView aplica o som aos controles da Home e ao toque do mascote; o botão do baú é excluído quando a ação de recompensa já possui efeito sonoro próprio.
- AquariumView aplica o som aos controles e ao toque em peixes; DreamHouseView aplica aos botões de ação, sem tocar durante o arraste do GLB.
- Store, Kitten e LoveTree mantêm seus efeitos próprios; não foram substituídos por um som genérico.
- Testes TypeScript/build e inspeção auditiva ficam pendentes após o commit. O som é propositalmente discreto; ainda deve ser ouvido no celular com o volume escolhido pelo usuário.


============================================================
74. NOVA DIREÇÃO DA TELA DE LOGIN E CONTINUIDADE (09/12/2026)
============================================================

PEDIDO ATUAL DO USUÁRIO
- O usuário pediu análise antes de novas alterações e informou que enviará um texto antigo (de aproximadamente quatro conversas atrás) para complementar a auditoria. Esse texto ainda não foi recebido; quando chegar, comparar com este registro e acrescentar apenas o que for novo, sem apagar decisões anteriores.
- O usuário quer separar tarefas rápidas das tarefas complexas: executar agora o que for seguro e verificável; registrar o restante como pendência priorizada.
- Criar um prompt definitivo de continuidade para uma nova conversa, reunindo as conversas visíveis na captura ("Redesign premium do site", "Reformulação completa do site", "Melhorar design interativo (1)/(2)", "Melhorar construção 3D (1)-(4)", "Melhorar construção livre (1)-(3)", "Melhorar o projeto", "Setup PC Gamer Gamer") e o histórico deste README. A captura mostra títulos, não o conteúdo integral das conversas.
- A tela de login foi considerada visualmente ruim. Nova direção: paleta animada azul-safira, violeta e dourado, transições de luz suaves ao longo do tempo, profundidade nos controles, botões numéricos quase pretos com números brancos, sombras e resposta tátil visual. O usuário autorizou liberdade criativa para escolher um resultado premium.
- O usuário citou @Astrologic; o plugin disponível é voltado a horóscopos e mapas astrais, não a design ou desenvolvimento web, portanto não deve ser usado para esta tarefa.

ALTERAÇÃO RÁPIDA APLICADA NA BRANCH DE TESTE
- src/components/LoginScreen.tsx:
  - Removida a mistura anterior de fundo claro/oliva e textos escuros.
  - Adicionados campos de luz animados azul, violeta e dourado.
  - Cartão escuro translúcido com maior profundidade.
  - Teclado numérico com botões escuros e números brancos, estados de pressão e hierarquia para apagar/confirmar.
  - Textos e indicadores ajustados para contraste claro.
- src/index.css:
  - Adicionados estilos de keypad preto/escuro com sombras externas e internas, bordas e estados hover/pressed.
  - Fundo com aurora e botão de entrada com gradiente animado.
  - Respeito a prefers-reduced-motion.
- Commits:
  - b180a88237fe35405a10b4e0bf13609c0d83ec70 — style(login): add animated sapphire-violet login and tactile keypad.
  - f862616f3cd0dd09329aa37d43dc68c883e4385d — style(login): add aurora lighting and dimensional dark keypad.
- GitHub Actions run 48268971499 estava IN_PROGRESS na última consulta. Aguardar resultado antes de declarar build aprovado.
- A alteração é somente visual. Não foram alterados PINs, usuários, autenticação, permissões, fluxo de desbloqueio ou dados.
- IMPORTANTE: o estado inicial do AppContext usa initialDeviceAuth.unlocked. A tela de login existe, mas pode não aparecer no fluxo normal enquanto o dispositivo iniciar desbloqueado. Não reativar ou modificar autenticação sem decisão explícita do usuário; primeiro validar a tela visual em estado bloqueado/preview de teste.
- Ainda não foi feita inspeção visual real em navegador/Android desta alteração. Não afirmar que o design está aprovado até validar.

ESTADO ATUAL DO PROJETO
- Repositório: DAIgrok/Gabriel-Samella.
- Branch de trabalho: redesign/nosso-mundo-evolucao.
- Branch main é produção e não deve ser modificada sem autorização explícita.
- Projeto Vercel preferido: nosso-mundo (prj_N1NpRaCrgXMb5o3rUwdtqQhbgt9l), no time Hobby existente. Há também o projeto antigo gabriel-samella-bmfs ligado ao mesmo repositório; não criar um terceiro projeto.
- Último preview READY confirmado antes dos commits de login: https://nosso-mundo-mt5mg6v1b-daigrok.vercel.app, branch preview URL https://nosso-mundo-git-redesign-nosso-mundo-evolucao-daigrok.vercel.app, commit 75e01b695d5a8475ecd9c18d6b684d163c11140f. Esse preview ainda não comprova a alteração visual de login até um deployment posterior ficar READY.
- O último deployment consultado estava READY no commit 75e01b6; os commits de login foram enviados depois e a validação CI estava em andamento.
- Não repetir deploy manual se houver limite de builds gratuito; preferir integração Git → Vercel e verificar o resultado automático.

PRÓXIMAS AÇÕES
1. Aguardar o GitHub Actions run 48268971499. Corrigir somente erros reais encontrados, sem refatoração ampla.
2. Confirmar se o Vercel gerou preview automático dos commits b180a882 e f862616f; só então compartilhar o link atualizado.
3. Validar o LoginScreen em modo bloqueado sem reativar autenticação de produção. Se não for possível visualizar pelo preview, registrar a limitação.
4. Receber o texto antigo que o usuário ainda vai enviar, comparar com o README e consolidar o prompt definitivo.
5. Continuar as pendências técnicas já registradas nas seções anteriores, priorizando validação real dos GLBs, sincronização das animações do gato com ações do menu, orientação frontal fixa do gato (sem giro 360), integração e decoração da casa, árvore viva/estações, mascote sazonal único e conversável, barra inferior Liquid Glass, botões árvore/pet separados da navegação e separação rigorosa entre imagens de interface e fotos da galeria.
6. Depois de cada mudança relevante, atualizar este README com arquivos, commits, testes, resultado visual real e limitações.


============================================================
75. LOGIN PREMIUM, NOVO PAPAI NOEL 3D E BUILD APROVADO (09/12/2026)
============================================================

LOGIN
- src/components/LoginScreen.tsx recebeu nova direção visual:
  - Fundo noturno com luzes animadas azul-safira, violeta e dourado.
  - Cartão de login escuro translúcido e com profundidade.
  - Teclas numéricas pretas com números brancos.
  - Estados pressed/hover com sombras internas e externas.
  - Botão de entrada com gradiente aurora animado.
  - prefers-reduced-motion respeitado.
- src/index.css recebeu estilos exclusivos do login.
- Alteração visual apenas; PIN, usuários, autenticação e permissões não foram modificados.
- Login ainda depende do estado isLocked. O AppContext inicia com initialDeviceAuth.unlocked; não reativar a autenticação sem autorização explícita.
- Inspeção visual real do LoginScreen em Android ainda pendente.

NOVO PAPAI NOEL 3D
- Modelo gerado no Thrixel a partir da imagem de referência enviada pelo usuário.
- Modelo original: 232.372 triângulos, 88 mesh parts.
- Redução gratuita executada: 80.398 triângulos, 81 mesh parts; GLB com texturas WebP em 1024; arquivo hospedado com 7.595.256 bytes (~7,6 MB).
- O modelo é frontal, completo e possui barba, rosto, gorro, roupa, cinto, luvas e botas detalhados.
- O modelo não possui clips de animação embutidos. A inspeção identificou pivôs nomeados das pernas e grupos de mangas.
- Asset armazenado no Cloudinary:
  https://res.cloudinary.com/r3vmqjwx/raw/upload/v1796807943/santa-guide-2026-optimized.glb
- scripts/prepare-3d-assets.mjs foi atualizado para baixar o novo asset como santa-claus.glb no build.
- src/components/SantaCharacter3D.tsx foi atualizado para animar pivôs das pernas e mangas durante a caminhada e manter movimento sutil em repouso.
- O modelo ainda precisa de inspeção visual no browser e validação da posição dos pivôs; não afirmar que a animação já está perfeita.
- SantaCompanion ainda usa diálogos locais e memória localStorage. IA generativa conversacional real permanece pendente.

CORREÇÕES DE VALIDAÇÃO
- Run 48269104969 falhou no TypeScript em DreamHouseView.tsx:172: retorno unknown em Object.values(...).flat().
- Correção: filtrar IDs de móveis por string antes de pré-carregar os assets, commit a7e6ce165da9b42a74d0cc30c5cfc54216ce0cef.
- Run 48269637832 falhou durante a primeira integração do Papai Noel por declaração duplicada de stride no mesmo escopo.
- Correção: renomear o valor de animação dos pivôs para pivotStride, commit 20397940eb6337c34cc5c29f140b4c113c6d1d93.
- GitHub Actions run 48269673697 (run 276): completed/success. TypeScript e Production build aprovados.
- Vercel deployment dpl_F3hNmb65Heapv8o1dV4EUc7oHVQv: READY.
- URL da prévia aprovada:
  https://nosso-mundo-fezxoycva-daigrok.vercel.app
- Alias da branch:
  https://nosso-mundo-git-redesign-nosso-mundo-evolucao-daigrok.vercel.app
- Commit publicado: 20397940eb6337c34cc5c29f140b4c113c6d1d93.
- Não houve mudança em main/produção, autenticação, PINs, banco, fotos, chat, moedas, compras ou progresso.

PRÓXIMO PASSO
- O usuário ainda vai enviar um texto histórico de aproximadamente quatro conversas atrás. Incorporar os requisitos novos ao prompt de continuidade e a este README depois de recebê-lo.
- A captura enviada mostra títulos de conversas, mas não o conteúdo integral delas.
- A próxima revisão deve validar visualmente o login e o Papai Noel no preview, sem confundir build aprovado com validação visual.


============================================================
76. GATO: CÂMERA FRONTAL FIXA E SINCRONIZAÇÃO DE AÇÕES (09/12/2026)
============================================================

PEDIDO DO USUÁRIO
- O gato deve permanecer de frente, em orientação fixa, sem rotação de câmera em 360 graus.
- As animações precisam corresponder às ações selecionadas no menu e retornar ao repouso sem dessincronia.

ALTERAÇÕES APLICADAS NA BRANCH DE TESTE
1. src/components/pets/ModelViewerPetStage.tsx
   - Removido o atributo camera-controls do <model-viewer>, bloqueando a órbita manual que permitia girar o gato.
   - Mantido camera-orbit="0deg 75deg auto" e camera-target automático para conservar o enquadramento frontal.
   - A função playClipOnViewer agora verifica se o GLB possui um clip correspondente antes de tentar reproduzi-lo.
   - Ações temporárias tocam sem loop e fazem crossfade para Idle (ou Stand, como fallback) após o tempo definido.
   - Um novo comando cancela o timer anterior para evitar que a ação antiga interrompa uma ação recém-selecionada.
   - O repouso fica em loop e usa crossfade mais suave.

2. src/components/views/KittenView.tsx
   - Cues de interação temporários expiram após 2,4 segundos e voltam para idle.
   - O cue sleep permanece persistente até o usuário acordar o pet.
   - Duração do timer de dança alinhada para 2,4 segundos, evitando que o cue anterior reative a dança após o fim do menu.

COMMITS
- 37c9add4b1fc5afbf0d6b8b0ebb0b56f68fe9ed9 — fix(pet): lock front camera and return action animations to idle.
- 7e0f0d760dad0a0dd5b48ddb46a8166e5bc38be2 — fix(pet): expire interaction cues with their animation timing.

VALIDAÇÃO
- GitHub Actions run 48273090692, run 279: completed/success.
- Install dependencies: success.
- TypeScript check: success.
- Production build: success.
- Vercel deployment dpl_G2sY16vUYq4Gr9p3iM36eunkbhms: READY.
- Preview:
  https://nosso-mundo-cz560y39n-daigrok.vercel.app
- Branch alias:
  https://nosso-mundo-git-redesign-nosso-mundo-evolucao-daigrok.vercel.app
- HTTP fetch do HTML da prévia: status 200 OK.

LIMITAÇÃO DA VALIDAÇÃO
- O build e a resposta HTTP foram aprovados, mas ainda não foi possível executar inspeção visual/interativa no navegador Android conectado.
- A câmera agora fica fixa; o zoom/orbit manual também fica desabilitado no componente do gato. Se for necessário manter zoom sem permitir rotação, será preciso implementar um controle de zoom isolado e testá-lo em dispositivos móveis.
- A correspondência exata entre cada gesto e o clip do GLB deve ser confirmada visualmente no aparelho; o código agora tem retorno consistente ao repouso, mas isso não substitui teste de interação real.

PRÓXIMA PRIORIDADE
- Gabriel deve testar a área Pet na prévia: alimentar, água, banho, carinho, brincadeira, dança e troca de cômodo.
- Depois disso, continuar com a árvore e casa, mantendo os GLBs existentes e melhorando cenário, desempenho, iluminação, vegetação e efeitos ambientais.


============================================================
77. PRIORIDADES REORGANIZADAS: PET, LOGIN, ÁUDIO E MANUTENÇÃO (09/12/2026)
============================================================

PEDIDO MAIS RECENTE DO USUÁRIO
- O GLB do gato não carregou porque o modelo original estava na conta Creations3D; o usuário não havia baixado nem enviado o arquivo.
- Casa e árvore foram consideradas muito abaixo das referências. Devem ficar inacessíveis em modo manutenção e ser retomadas por último.
- Melhorar o mascote sazonal para além de um tour básico.
- Login está travando.
- Remover todos os efeitos sonoros do site, preservando somente o player de música.

CAT ORIGINAL — RECUPERAÇÃO E HOSPEDAGEM
- Creations3D list_models retornou o modelo pronto fr20nXbUJEdSrGIdIduB (criado em 2026-12-07; modo image; formato GLB; 23.506 triângulos; dimensões aproximadas 0,663 x 1,0 x 0,708 m).
- Exportado GLB otimizado para 25.000 triângulos.
- Arquivo hospedado em Cloudinary como raw público:
  https://res.cloudinary.com/r3vmqjwx/raw/upload/v1796813238/nosso-mundo/pets/cat-creations3d.glb
- Tamanho retornado pelo Cloudinary: 278.436 bytes.
- O link assinado original da Creations3D expira; por isso o site aponta para a URL persistente do Cloudinary.
- Não consumir os 2 créditos restantes do Creations3D sem autorização ou necessidade clara.
- O ID do modelo deve ser mantido para futura reexportação: fr20nXbUJEdSrGIdIduB.

ALTERAÇÕES APLICADAS NA BRANCH redesign/nosso-mundo-evolucao
1. src/data/initialData.ts
   - DEFAULT_PET_GLB_URLS.cat agora aponta para o GLB persistente hospedado no Cloudinary.
   - INITIAL_COUPLE_CONFIG.customGlbModels.pets.cat atualizado para a mesma URL.
   - Configurações antigas que ainda apontem para /glbbiel/cat_toon_animated_pbr.glb ou para o antigo GLB Supabase do gato são migradas para a URL nova por resolvePetGlbUrl.

2. src/components/pets/ModelViewerPetStage.tsx
   - DEFAULT_CAT_GLB_URL atualizado para a URL persistente Creations3D/Cloudinary.
   - Preservadas as correções anteriores de câmera frontal fixa e retorno das animações para Idle.

3. src/App.tsx
   - Removido o pré-carregamento simultâneo de cinco GLBs grandes (gato, árvore, exterior da casa, peixe e Papai Noel) e de módulos 3D antes do login.
   - A tela inicial deixa de aguardar downloads de modelos 3D; módulos e modelos devem carregar sob demanda ao abrir cada área.
   - Casa e Árvore substituídas por uma tela de manutenção elegante, com mensagem clara e preservação de dados/progresso.
   - Importações lazy das views da Casa e Árvore removidas da inicialização.

4. src/utils/audioSynth.ts
   - Todos os efeitos sonoros de UI, moedas, ações do pet, água, cliques, conquistas, etc. estão desativados globalmente.
   - Métodos do player de música (startSongMelody, startMelodyLoop, playCustomAudio, pausa, volume e visualizador) permanecem preservados.
   - Não remover nem silenciar a trilha musical do player.

5. src/components/LoginScreen.tsx
   - Removidos os gatilhos de efeitos sonoros.
   - Removidas três animações contínuas motion com grandes áreas de blur; substituídas por gradientes radiais estáticos para reduzir carga da GPU.
   - Reutiliza a URL da foto de capa já resolvida no componente, evitando nova resolução da mesma imagem.

6. src/components/SantaCompanion.tsx
   - Atualizadas falas para não prometer ações na Casa/Árvore durante a manutenção.
   - Acrescentadas respostas locais para histórias, aventuras, brincadeiras, charadas, desafios, emoções, rotina, segredos e missões.
   - A memória local e o histórico de conversa continuam armazenados no aparelho.
   - IMPORTANTE: o mascote ainda usa um motor de diálogo local por regras e respostas pré-escritas; ainda não é uma IA generativa conectada a um modelo remoto. Uma IA real exige integração segura no backend, sem chave privada no navegador.

COMMITS
- 0396234682467d9a9b56f88b0957fc3585d0a4e1 — performance do App e telas de manutenção.
- 6df55e435bdb924064f1e9c0262ae6c86b88d0c6 — efeitos sonoros desativados, música preservada.
- b81b70d3f272ff59c4c3da6d49c0738ca15f8fc0 — recuperação da URL do gato Creations3D.
- 1c1f10a1108d4a1cf85d44c5e818d874194a31f4 — viewer do pet aponta para o modelo persistente.
- f4917f5b4e35eefb1f78c382f00d2f9827163060 — otimização da tela de login.
- 00fb833e89b21d9b1eaf93ab34684ae139b36527 — limpeza de imports lazy das áreas em manutenção.
- 56bbf32de7ef0387e5835298af9a658a642b0b4a — diálogo do mascote ampliado e falas alinhadas com manutenção.

VALIDAÇÃO PENDENTE
- GitHub Actions run 48284931704 (run 287) estava em andamento no momento do registro.
- Vercel Preview no projeto existente "nosso-mundo" (não criar projeto novo):
  https://nosso-mundo-git-redesign-nosso-mundo-evolucao-daigrok.vercel.app
- Aguardar CI e deployment ficarem prontos antes de declarar a prévia validada.
- Ainda é necessário teste real no celular para confirmar carregamento do GLB do gato via Cloudinary e ausência de efeitos sonoros no uso.

ORDEM ATUAL DE TRABALHO
1. Validar carregamento do gato Creations3D, câmera frontal e sincronização das ações.
2. Validar login sem pré-carregamento de GLBs pesados.
3. Confirmar que o player de música continua funcionando e que os demais sons foram silenciados.
4. Evoluir Papai Noel/mascote: personalidade, conversas mais profundas, humor, lembranças, reações e movimento contextual; planejar IA generativa real com backend seguro.
5. Continuar melhorias das áreas restantes e interface.
6. Casa e Árvore ficam por último, inacessíveis em manutenção até a reconstrução visual 3D alinhada às referências do usuário.


ATUALIZAÇÃO DE VALIDAÇÃO — 09/12/2026
- GitHub Actions run 48284931704 (run 287), no commit 56bbf32de7ef0387e5835298af9a658a642b0b4a: completed/success.
- Install dependencies: success.
- TypeScript check: success.
- Production build: success.
- Depois da validação, o commit 9ae86711bf73df21ff053fece5d205d99335145b atualizou também a configuração inicial do gato para a URL persistente do Cloudinary. É uma alteração de string/configuração, mas o commit ainda não possui uma execução CI própria confirmada.
- Vercel preview do projeto existente "nosso-mundo" para o commit 9ae86711bf73df21ff053fece5d205d99335145b foi criado, mas o estado consultado permaneceu QUEUED. Não divulgar como versão pronta até ficar READY.
- A URL do alias de branch pode continuar servindo a implantação anterior enquanto a nova não ficar pronta.
- O preview autenticado ainda não foi validado visualmente; o fetch da URL exata da implantação atual foi bloqueado pela proteção de autenticação do Vercel.


============================================================
78. CORREÇÃO DO MASCOTE DUPLICADO E MODELO 3D ATUAL (09/12/2026)
============================================================

AUDITORIA DA BRANCH
- Branch auditada: redesign/nosso-mundo-evolucao.
- HEAD encontrado antes desta alteração: 5e90f2703e56632b11560721f87e943ea79264e0.
- README já registrava a recuperação do gato Creations3D, manutenção de Casa/Árvore, efeitos sonoros desativados e otimização do login.
- Vercel confirmou dois projetos ligados ao mesmo repositório. O projeto preferido pelo usuário é "nosso-mundo"; não criar outro projeto.

CORREÇÃO DO PAPAI NOEL DUPLICADO
- RelationshipCounter.tsx continha um segundo Papai Noel ilustrado no topo do contador, além do mascote 3D SantaCompanion.
- Removido o personagem ilustrado duplicado.
- Preservada a recompensa sazonal: agora é acessada por um pequeno botão "Mimo de Natal" com ícone Gift, sem personagem adicional.
- Mantido o mascote 3D único do SantaCompanion.

MODELO 3D DO MASCOTE
- SantaCharacter3D.tsx estava usando por padrão o GLB antigo local /glbbiel/santa-claus.glb.
- Alterado o src padrão para o modelo otimizado já hospedado no Cloudinary:
  https://res.cloudinary.com/r3vmqjwx/raw/upload/v1796807943/santa-guide-2026-optimized.glb
- Mantidos os movimentos procedurais e os pivôs articulados já implementados.

VALIDAÇÃO PENDENTE
- Executar CI e aguardar o deployment do projeto existente "nosso-mundo".
- Conferir visualmente se o GLB remoto carrega, se os pivôs articulam e se o botão Mimo de Natal não duplica o personagem.
- Não declarar a validação visual concluída apenas com build aprovado.


ATUALIZAÇÃO COMPLEMENTAR — 09/12/2026
- RelationshipCounter não exibe mais Papai Noel ilustrado; a recompensa natalina permanece acessível por botão de presente sem personagem.
- SantaCharacter3D agora usa o GLB otimizado do Cloudinary como modelo padrão, substituindo o antigo /glbbiel/santa-claus.glb.
- Texto sazonal atualizado para refletir um único mascote 3D itinerante, não um Papai Noel no contador.
- Login: reduzido o blur de backdrop do cartão de 30px para 16px e o blur da imagem de fundo de 1,5px para 1px, preservando o visual de vidro e a paleta animada para aliviar a GPU em celulares.
- Autenticação, PINs e estado inicial de desbloqueio não foram modificados.


ATUALIZAÇÃO 10/12/2026 — WALLPAPER DE VÍDEO E LOGIN
- Gabriel enviou o vídeo de 12,6 segundos (MP4 H.264, 1916×1080, 30 fps, aproximadamente 12 MB) para ser o wallpaper em tela cheia da tela inicial/login, tanto em Android quanto em PC.
- Requisito visual confirmado: não cortar a imagem, não deformar, não exibir barras/fundo preto; adaptar a composição ao viewport mantendo o conteúdo inteiro sempre que possível. Como as proporções de celular e desktop são diferentes, cumprir simultaneamente “sem recorte” e “preencher 100% da tela” exige preservar a proporção e aceitar faixas/áreas complementares quando necessário; não usar object-fit: cover para cortar o vídeo.
- A tentativa de enviar o arquivo diretamente ao Cloudinary falhou: o conector rejeitou o caminho local da mídia como URL não suportada. O arquivo ainda NÃO está hospedado e o wallpaper de vídeo ainda NÃO foi ativado. Não apontar a aplicação para uma URL fictícia.
- Atualizado o bloco final de estilos do login em src/index.css: removida a predominância oliva/bege herdada de estilos antigos; retomada paleta noturna azul, violeta e dourado champanhe, com melhor contraste e vidro escuro. Preservados os componentes, autenticação, PINs e permissões.
- Próximo passo obrigatório: disponibilizar o MP4 em hospedagem pública acessível (preferência Cloudinary/Vercel Blob) e então integrar o elemento de vídeo com autoplay, muted, loop, playsInline, preload metadata, poster/fallback e sizing contain para não cortar em Android/desktop. Validar a publicação da branch de teste e o comportamento em telas estreitas/largas.

- Implementada em LoginScreen.tsx a camada de vídeo responsiva, ativada pela variável VITE_LOGIN_WALLPAPER_URL. O vídeo principal usa contain (não corta nem deforma); uma segunda reprodução desfocada preenche as áreas laterais/superiores para evitar faixas pretas em proporções diferentes. Mantido fallback para a foto atual se a URL ainda não estiver configurada ou se o vídeo falhar.
- CSS de suporte adicionado. A integração está preparada, mas só exibirá o MP4 enviado quando o arquivo estiver hospedado e a URL pública for configurada; não declarar o wallpaper ativo até essa etapa e a validação.

- Validação intermediária detectou uma quebra de linha literal na declaração TypeScript da variável do wallpaper; corrigida em src/vite-env.d.ts. A compilação Vercel do commit anterior já havia passado, mas o job de lint/TypeScript do GitHub falhou por esse caractere literal. Aguardar e conferir a validação do novo commit antes de considerar o trabalho aprovado.


CORREÇÃO DE ESCOPO DO WALLPAPER — 10/12/2026
- Correção confirmada pelo usuário: o vídeo da Torre Eiffel NÃO pertence à tela de login. Ele será o wallpaper da experiência principal do Nosso Mundo, somente depois de entrar, da Home inicial em diante.
- Removida a implementação de vídeo do LoginScreen; a tela de login fica separada e será redesenhada posteriormente. Removidos também os estilos temporários de login e a variável VITE_LOGIN_WALLPAPER_URL. Não continuar alterando a aparência do login nesta etapa.
- App.tsx agora monta HomeVideoWallpaper apenas no shell autenticado (o componente já retorna LoginScreen antes disso), garantindo que o vídeo não apareça na tela de login.
- Criado HomeVideoWallpaper.tsx com vídeo em loop, autoplay silencioso e playsInline. A imagem principal usa object-fit:contain para não cortar nem deformar; uma cópia desfocada preenche o restante do viewport em celulares sem barras pretas. O slideshow de fotos permanece como fallback até a URL pública do vídeo estar configurada.
- URL esperada via VITE_HOME_WALLPAPER_URL. O MP4 ainda precisa ser hospedado publicamente; a tentativa anterior de upload direto ao Cloudinary falhou, então não declarar o vídeo ativo antes do envio e da validação.


============================================================
ATUALIZAÇÃO — 10/12/2026 — NOVA TELA DE LOGIN
============================================================
- Referência visual recebida: composição romântica noturna em roxo/magenta, com símbolo do infinito coroado, cenário de quarto/estúdio, Torre Eiffel, gato e robô.
- Escopo confirmado: a tela de login é independente do wallpaper da área autenticada. O cenário da Torre Eiffel da Home continua separado.
- Login redesenhado para um único campo de acesso em linha única; removidos os botões sociais Google/GitHub e o teclado numérico de seis casas.
- Campo aceita os rótulos 1206(23)<samella> e 2010<gabriel> e os converte para os códigos já existentes 120623 e 2010. A lógica de papéis Samella/Gabriel espectador permanece no AppContext; não houve alteração de autenticação nem de dados.
- Criada uma primeira camada de cenário animado em CSS: céu estrelado, lua, nuvens, silhueta urbana/Torre Eiffel, folhagens, borboletas, gato respirando, robô com olhos piscando, luzes e brilho ambiental. Movimento é procedural e contínuo; não é ainda um vídeo renderizado nem uma cena 3D com modelos independentes.
- Pendente: validar compilação e preview; substituir/elevar os elementos estilizados por assets 3D/loop cinematográfico real quando houver um vídeo-base sem UI embutida. Não usar a captura da tela de login como wallpaper, pois ela já contém o formulário.
- A branch principal/produção não foi alterada.


ATUALIZAÇÃO 11/12/2026 — ÁREA DO PET EM MANUTENÇÃO
- Gabriel corrigiu que o espaço do pet também deve permanecer fechado durante a fase de manutenção, assim como Casa e Árvore.
- Na branch redesign/nosso-mundo-evolucao, a rota `gatinho` agora exibe a tela de manutenção em vez de carregar o KittenView.
- O item Pet permanece no menu, identificado como “Manutenção”, para indicar que a área existe e está temporariamente indisponível.
- Nenhum dado, progresso, inventário ou asset do pet foi apagado. O componente original continua no projeto para a retomada posterior.


============================================================
CLIMA DINÂMICO E VFX — ATUALIZAÇÃO 27/12/2026
============================================================

A branch main recebeu melhorias incrementais no sistema climático já existente, sem reconstrução do aplicativo e sem alterar integrações de dados.

ESTRUTURA PRESERVADA:
- WeatherProvider em src/hooks/useWeatherState.tsx.
- Consulta automática Open-Meteo para Parelheiros, Zona Sul de São Paulo, usando coordenadas locais e timezone America/Sao_Paulo.
- Cache local de 20 minutos, atualização ao retornar à aba e seletor manual/automático do clima.
- WeatherEffectsOverlay global no App.tsx.
- MeltButtonWrapper reutilizável e shader SVG de líquido.
- Efeitos visuais temporários de sol diurno, chuva, tempestade e neve, com atmosfera noturna e acessibilidade.

MELHORIAS DESTA ENTREGA:
- Chuva e tempestade agora reagem a pointerdown e ao arraste do dedo/mouse: anéis concêntricos se propagam no ponto de contato, sem capturar o toque nem bloquear controles.
- A quantidade de ondulações interativas é limitada e o processamento é controlado por tempo para evitar crescimento ilimitado de partículas.
- Atmosfera noturna em azul-safira é exibida quando a API indica noite, sem depender de horário fixo ou de localização aproximada.
- Flocos de neve de primeiro plano foram reduzidos para manter a escala delicada e evitar partículas excessivamente grandes.
- Os listeners de ponteiro são removidos no cleanup do componente.
- A camada noturna e os efeitos de clima mantêm pointer-events: none.

ARQUIVOS ALTERADOS NESTA ENTREGA:
- src/components/weather/WeatherEffectsOverlay.tsx
- src/components/weather/weather-effects.css

VALIDAÇÃO:
- Commits registrados diretamente em main:
  - 0e6fd94a7b9fdcf76c651769859e52d559d31a07 — ondulações por toque/arraste, atmosfera noturna e flocos menores.
  - fffdda98a74a0108f654c28a595ef2a3d4b72112 — estilos da atmosfera noturna.
- A confirmação de build, deploy e comportamento em dispositivos reais deve ser feita pelos checks do GitHub Actions/Vercel após os commits.
- Não declarar validação visual ou de desempenho em aparelhos físicos sem executar esses testes.

PENDÊNCIAS DE EVOLUÇÃO:
- Conferir a integração do MeltButtonWrapper nos principais botões e atalhos das demais telas, além dos destaques já envolvidos na Home.
- Fazer teste visual em Android/iOS e desktop, incluindo rolagem, navegação, safe areas e modo de economia de bateria.
- Confirmar a frequência de atualização e o fallback meteorológico quando a API estiver indisponível.
- Manter neve como efeito visual raro no contexto de Parelheiros; não simular neve como previsão comum.


COMPLEMENTO — ATALHOS DA HOME E CICLO DIA/NOITE:
- Os quatro atalhos principais da Home (Cartas, Jogos, Vales do casal e Árvore) agora usam MeltButtonWrapper com paletas dourada, cromada e rosa.
- Os destaques de Roleta, Planos, Calendário e expansão da Home já utilizam o wrapper existente.
- O derretimento e o brilho de borda agora exigem simultaneamente clima clear e is_day=true. Em noite limpa, o efeito de calor é desligado e permanece apenas a atmosfera noturna.
- Arquivos adicionais alterados: src/components/HomeView.tsx, src/components/weather/MeltButtonWrapper.tsx.


============================================================
AUDITORIA TÉCNICA E CORREÇÕES — 27/12/2026
============================================================

Estado verificado no repositório e na hospedagem:
- Branch de produção: main.
- Projeto Vercel: nosso-mundo (framework Vite; publicação estática em dist).
- O pipeline do GitHub já executava TypeScript (npm run lint) e build de produção.
- A consulta de erros agrupados da Vercel não encontrou erros de runtime nos últimos 7 dias. O plano Hobby não disponibilizou logs detalhados para a janela consultada.
- A árvore do repositório contém 140 arquivos em src; a auditoria deve continuar por módulos e fluxos, sem tratar o build verde como prova de funcionamento total.

Correções aplicadas nesta etapa:
- Os handlers Vercel mantêm localmente as rotinas de resposta JSON, leitura do body, IP de origem e limite de requisições. A primeira tentativa de importar um helper compartilhado externo à pasta api falhou na inicialização do runtime e foi removida.
- Criado api/companion/chat.ts para publicar a rota POST /api/companion/chat no runtime de funções da Vercel.
- Criado api/photo-challenge/verify.ts para publicar a rota POST /api/photo-challenge/verify, com limite de body de 4 MB, validação de MIME/base64, limite de tentativas e aprovação estrita somente quando approved === true.
- Criado api/health.ts para verificar o runtime das funções Vercel sem expor segredos.
- Corrigido o caminho de importação do helper compartilhado na rota de desafio de fotos.
- src/hooks/useWeatherState.tsx agora limita a consulta Open-Meteo a 8 segundos, valida a resposta antes de substituir o estado e preserva o último clima válido quando a API falha.
- src/App.tsx não contabiliza mais a visita ao Aquário como missão diária enquanto o módulo estiver bloqueado por nível.
- src/context/AppContext.tsx valida valores de diamantes para impedir entradas negativas/NaN, impede gastos negativos e usa a data local do aparelho para o limite diário de recompensas dos jogos.
- Cápsulas do Tempo e eventos do Calendário agora registram a data local, evitando que o horário UTC grave o dia seguinte antes da meia-noite em São Paulo.
- Chat sazonal alinhado para gemini-helium no servidor local e na função Vercel; o Google AI Developers Forum informou que Helium é a opção recomendada para chamadas por API key no Free Tier após Hydrogen apresentar indisponibilidade nesse cenário.
- src/App.tsx carrega as telas de recursos sob demanda (React.lazy/Suspense); o coração 3D do painel de saudade só é importado quando entra na área visível e o mascote 3D sazonal é adiado após o primeiro render. Isso posterga o chunk Three.js até uma experiência 3D ser realmente necessária.
- O timeout da verificação de foto foi alinhado para 18 segundos no servidor, abaixo do limite de 22 segundos do navegador, evitando que o cliente encerre a requisição antes de receber o erro controlado.

Pendências de integração identificadas (não preencher com valores inventados):
- O projeto Vercel não possui variáveis de ambiente cadastradas. Portanto GEMINI_API_KEY está ausente na Vercel; as duas funções de IA responderão com 503 configurado=false até que a chave seja adicionada como segredo no ambiente Production (e Preview/Development se desejado). Nunca colocar essa chave em VITE_ ou NEXT_PUBLIC_.
- O frontend lê NEXT_PUBLIC_SUPABASE_URL / VITE_SUPABASE_URL e NEXT_PUBLIC_SUPABASE_ANON_KEY / VITE_SUPABASE_ANON_KEY. Nenhuma variável está cadastrada no projeto Vercel, então isSupabaseConfigured é false na build atual e o aplicativo utiliza o caminho alternativo Firestore.
- firestore.rules restringe o acesso ao documento de mundo e valida formato/limites, mas permite get/create/update/delete sem autenticação para o ID fixo do casal. Como o ID também está no repositório, não é uma barreira de autenticação; qualquer pessoa que o conheça pode tentar ler, alterar ou apagar o mundo. Não endurecer as regras sem definir antes um modo de acesso seguro compatível com a decisão de manter o login desativado.
- O projeto Supabase Gabriel-samella está ativo e possui couple_worlds e couple_messages. RLS está habilitado, porém as políticas existentes dão ALL para anon e authenticated com qual=true e with_check=true. Não publicar a chave Supabase no frontend antes de revisar o modelo de autorização; isso permitiria leitura e alteração pública dos dados. A integração Supabase permanece intencionalmente não ativada nesta etapa.
- A configuração Vercel é Vite estático e não contém api/ na versão anterior. Os handlers agora existem no repositório; é necessário confirmar o resultado do build/deploy e testar os endpoints após configurar o segredo Gemini.
- A rota /glb/:filename existe apenas no servidor Express server.ts e não há referência literal atual a ela nos módulos de tela inspecionados. Não criar rewrite/handler adicional sem confirmar um consumidor ativo.

Limites da validação:
- Não foi realizado teste físico em Android/iOS nem teste visual automatizado de todas as telas.
- Não declarar loja, chat, mídia, jogos, 3D, sincronização ou todos os botões como validados apenas por TypeScript/build.
- Continuar auditoria por área: inicialização/navegação, fotos/mídia, música, chat/chamadas, loja/moedas/inventário, jogos/recompensas, calendário/metas/conquistas, pet/casa/árvore/aquário (mantendo pet/casa/árvore em manutenção conforme decisão do usuário), integrações e responsividade.
- Preservar todos os dados e não alterar autenticação, PINs, permissões ou regras de acesso sem autorização explícita.

AJUSTE VISUAL DO CLIMA — POÇA REMOVIDA
- Removida a poça fixa na base da tela, incluindo reflexos invertidos, linha de horizonte, brilho superficial e filtro SVG de ondulação.
- Removidas as ondulações automáticas que apareciam numa altura fixa perto do rodapé. As gotas agora atravessam o viewport e reiniciam apenas depois de sair da tela.
- Preservados os pequenos respingos nas bordas superiores dos cartões e as ondulações temporárias acionadas pelo toque/arraste durante chuva e tempestade.
- O sol, o brilho dourado e a poeira luminosa só aparecem quando Open-Meteo informa céu limpo durante o dia. À noite, fica a atmosfera azul-safira, sem raios solares.
- Chuva mantém gotas e respingos discretos; tempestade mantém chuva, raios ramificados, flashes duplos e iluminação de borda; neve mantém flocos e acabamento de geada.
- Os efeitos continuam sendo exclusivamente visuais, mudam quando o estado climático real muda e não adicionam botões, painéis, seletor ou conteúdo à interface.


CORREÇÃO DE PROTEÇÃO DO PROGRESSO — 27/12/2026
- O bootstrap do Firestore agora diferencia documento ausente (primeiro uso confirmado) de leitura indisponível (offline, timeout ou cota).
- O salvamento automático fica bloqueado até que uma leitura válida confirme o documento remoto existente ou confirme que o documento realmente não existe (primeiro uso). Um backup local isolado não autoriza sobrescrever a nuvem quando a leitura remota falha. Uma falha de leitura não pode mais ser confundida com um mundo vazio e sobrescrever missões, conquistas, XP, níveis, fotos ou inventário.
- Quando o documento remoto chega pelo listener em tempo real, a sincronização é liberada e o estado remoto é aplicado.
- A recuperação deve preservar o papel Samella (experiência completa) e Gabriel (espectador com ações limitadas); PINs e lógica de papéis não foram alterados.
- A inspeção read-only do projeto Supabase Gabriel-samella encontrou um snapshot em couple_worlds com 2.538 XP, nível 5, 34 fotos, 18 registros de conquistas e 2 cápsulas. Isso confirma que existe uma cópia de progresso disponível no Supabase, mas ela não foi copiada por cima do Firestore: a aplicação de produção atualmente usa Firestore porque as variáveis Supabase não estão configuradas, e o projeto Supabase não possui políticas públicas de leitura/escrita. Nenhuma recuperação destrutiva foi executada.
