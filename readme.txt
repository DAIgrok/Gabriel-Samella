================================================================================
NOSSO MUNDO ♡ — GABRIEL & SAMELLA
LOG COMPLETO DO PROJETO, FUNCIONALIDADES, PROMPTS E ESTRUTURA DE DIRETÓRIOS
================================================================================

Este arquivo reúne o histórico técnico, o catálogo de funcionalidades e o mapa
de diretórios e arquivos do aplicativo "Nosso Mundo ♡", do zero até o estado atual.

--------------------------------------------------------------------------------
1. VISÃO GERAL E ACESSOS
--------------------------------------------------------------------------------
- Nome do app: Nosso Mundo ♡ (Gabriel & Samella)
- Stack principal:
  * Frontend: React 19 + TypeScript + Vite 6 + Tailwind CSS v4 + Motion + Lucide
  * Gráficos 3D: Three.js + @google/model-viewer
  * Servidor local/full-stack: Express (server.ts) montando Vite em dev e
    servindo /dist em produção na porta 3000
  * Nuvem / Persistência: Supabase (couple_worlds, couple_messages,
    couple_photos, couple_songs + Realtime + Presence) + Firebase (Firestore e
    Auth/Google Drive OAuth) + IndexedDB local (localMediaStore) + localStorage
- Senhas padrão restauradas:
  * Samella (acesso principal completo): 120623
  * Gabriel (modo espectador / criador / estúdio): 2010

--------------------------------------------------------------------------------
2. MAPA COMPLETO DE DIRETÓRIOS E ARQUIVOS CRIADOS / MANTIDOS
--------------------------------------------------------------------------------

/ (Raiz do projeto)
  ├── index.html                  Entrada HTML, fontes Google Fonts e <model-viewer>
  ├── metadata.json               Metadados e capacidades do app ("Nosso Mundo")
  ├── package.json                Dependências e scripts (dev/start via server.ts)
  ├── tsconfig.json               Configuração TypeScript
  ├── vite.config.ts              Configuração do bundler Vite + Tailwind
  ├── server.ts                   Servidor Express (porta 3000), Vite middleware e
  │                               rota /glb/:filename com download/cache local em
  │                               /tmp/nossomundo-glb para os 2 dioramas .glb
  ├── firebase-applet-config.json Configuração do projeto Firebase
  ├── firebase-blueprint.json     Blueprint das coleções couple_worlds e photos
  ├── firestore.rules             Regras de segurança do Firestore
  ├── setup_assets.cjs            Script auxiliar de preparação de assets de imagem
  ├── setup_audio.cjs             Script auxiliar de preparação de áudio
  ├── .env.example                Variáveis de ambiente esperadas (sem segredos)
  └── readme.txt                  Este arquivo de log, inventário e histórico

/supabase
  └── schema.sql                  Script SQL completo do Supabase (tabelas
                                  couple_worlds, couple_messages, couple_photos,
                                  couple_songs, políticas RLS e Realtime/Presence)

/public
  └── /assets
      ├── /aistudio               Arquivos de imagem importados/anexados
      ├── /audio                  Arquivos locais de áudio + README.txt
      └── /img                    Fotos numeradas (1.jpg..38.jpg), p1/p2,
          │                       placeholders e README.txt
          └── /real               Miniaturas reais (cat_thumb, chest_thumb,
                                  hero_couple, music_cover, photo_1..4, tree_thumb)

/assets
  └── /.aistudio                  Diretório auxiliar de assets do ambiente

/src (Código-fonte principal da aplicação)
  ├── main.tsx                    Inicialização React
  ├── App.tsx                     Roteador principal de telas, loading, login,
  │                               toasts, modal de fotos, chat flutuante e estúdio
  ├── index.css                   Estilos globais Tailwind v4, glassmorphism,
  │                               brilho neon, pergaminho e animação reduzida
  ├── types.ts                    Interfaces TypeScript (Config, Cartas, Fotos,
  │                               Músicas, Mascote, Árvore, Casa 3D, Aquário, Chat)
  └── vite-env.d.ts               Declarações de ambiente Vite

  /src/assets/images              Imagens estáticas importadas pelo app (banners,
                                  prévia da Casa dos Sonhos, Aquário, Árvore,
                                  enfeites sazonais de Natal/Halloween/Namorados)

  /src/context
  └── AppContext.tsx              Estado global do universo do casal, senhas,
                                  moedas (diamantes), sincronização Supabase/
                                  Firebase, presença online, conquistas e ações

  /src/data
  ├── initialData.ts              Dados iniciais (configurações 120623/2010,
  │                               frases, cartas, conquistas, loja, árvore,
  │                               mascotes, cápsulas, calendário e eventos)
  ├── dailyMessages.ts            Mensagens diárias do casal
  ├── dioramaAssets.ts            Catálogo dos 2 dioramas 3D em limbo
  │                               (forest_house e stylized_tree + climas)
  ├── gamesCatalog.ts             Catálogo dos mini-jogos disponíveis
  ├── houseFurnitureCatalog.ts    Catálogo de móveis e preços da Casa dos Sonhos
  ├── massiveQuestionEngine.ts    Banco e motor de perguntas do Mega Quiz
  ├── mediaAssets.ts              Mapeamento de slots e URLs das fotos reais
  ├── petFoodsCatalog.ts          Catálogo de comidas, bebidas e itens do pet
  ├── petPersonalities.ts         Personalidades e falas dos mascotes
  └── visualAssets.ts             Referências de assets visuais do app

  /src/services
  ├── cloudSync.ts                Sincronização legada/backup no Firestore
  ├── firebaseAuth.ts             Autenticação Firebase e token Google OAuth
  ├── googleDrive.ts              Integração de leitura de fotos do Google Drive
  ├── localMediaStore.ts          Armazenamento local em IndexedDB (idb://) para
  │                               fotos, MP3s e arquivos .glb enviados no celular
  ├── realAudio.ts                Reprodução MP3/YouTube e resolução de metadados
  ├── supabaseClient.ts           Cliente Supabase configurado via variáveis VITE_
  └── supabaseSync.ts             Sincronização em tempo real do mundo, chat
                                  (texto, áudio e foto), fotos e músicas

  /src/types
  └── model-viewer.d.ts           Tipagem TypeScript do web component <model-viewer>

  /src/utils
  ├── audioSynth.ts               Efeitos sonoros sintetizados (coração, brilho)
  ├── calendarHelpers.ts          Cálculo de datas, contagem regressiva e dias
  ├── glbAnalyzer.ts              Validador/analisador binário de arquivos .glb
  ├── petCoatPainter.ts           Pintura de pelagem/partes dos mascotes 3D
  ├── petGlbAnimations.ts         Mapeamento e tradução de animações em .glb
  ├── petMesh3D.ts                Construção procedural 3D dos mascotes
  ├── seasonalEngine.ts           Motor de eventos sazonais (Natal, Halloween,
  │                               Dia dos Namorados e Aniversário)
  ├── threeCozyHelpers.ts         Iluminação ACES, sombras suaves e remoção de
  │                               fundos/planos base em modelos .glb importados
  ├── virtualCamera.ts            Câmera virtual para capturas no universo 3D
  └── zipPhotoExtractor.ts        Extrator/compressor de múltiplas fotos via .zip

  /src/components (Componentes reutilizáveis de UI e palco)
  ├── AmbientParticlesCanvas.tsx  Partículas sazonais em canvas
  ├── BackgroundCanvas.tsx        Fundo atmosférico animado
  ├── BackgroundSlideshow.tsx     Slideshow romântico de fotos reais ao fundo
  ├── BottomCards.tsx             Cartões de atalho da tela inicial
  ├── DailyMessageCard.tsx        Cartão da mensagem do dia
  ├── DailyWheelModal.tsx         Roleta diária de prêmios e diamantes
  ├── EasterEggModal.tsx          Modal de segredos / easter eggs descobertos
  ├── FloatingCoupleChat.tsx      Chat flutuante rápido no canto da tela
  ├── Header.tsx                  Cabeçalho com diamantes, nome e status
  ├── HeartRain.tsx               Chuva/explosão de corações
  ├── HomePhotoLoopCard.tsx       Quadro de fotos em loop na tela inicial
  ├── HomeView.tsx                Tela inicial principal (contador, cartas, pet,
  │                               árvore, música e atalhos)
  ├── LoadingScreen.tsx           Tela de carregamento inicial
  ├── LoginScreen.tsx             Teclado numérico de acesso (120623 / 2010)
  ├── MemoriesHomeCard.tsx        Card de memórias na tela inicial
  ├── MiniMusicPlayer.tsx         Mini player persistente de trilha sonora
  ├── Navigation.tsx              Barra de navegação inferior e menu lateral
  ├── PermissionsModal.tsx        Modal inicial de permissões do navegador
  ├── PhotoVisualizerModal.tsx    Visualizador em tela cheia com zoom, giro e
  │                               modo slideshow/cinema
  ├── QuickActionsRow.tsx         Linha de ações rápidas na home
  ├── RelationshipCounter.tsx     Contador ao vivo de tempo de relacionamento
  ├── SeasonalDecorOverlay.tsx    Enfeites sazonais interativos
  ├── Sidebar.tsx                 Barra lateral fixa em telas maiores
  └── SmartPhoto.tsx              Renderizador inteligente de fotos (idb/url)

  /src/components/3d (Cenas e visualizadores Three.js)
  ├── AquariumCanvas3D.tsx        Aquário Mágico 3D interativo
  ├── DreamHouseCanvas3D.tsx      Casa dos Sonhos 3D (cômodos, móveis e edição)
  ├── FantasyTreeCanvas.tsx       Árvore do Amor 3D procedural
  ├── LimboDioramaCanvas.tsx      Visualizador em tela cheia em limbo infinito
  │                               para os dioramas .glb, com céus dinâmicos,
  │                               sol/lua reais, nuvens, chuva, neblina e raios
  └── PetCanvas3D.tsx             Palco 3D interativo para mascotes

  /src/components/icons
  └── CustomIcons.tsx             Ícones vetoriais SVG customizados (diamante etc.)

  /src/components/pets (Sistema completo de mascotes)
  ├── ModelViewerPetStage.tsx     Palco <model-viewer> para .glb de pets
  ├── PetCharacter.tsx            Renderização e interação do mascote
  ├── PetFoodTable.tsx            Mesa de alimentação interativa
  ├── PetPaintBucketButton.tsx    Ferramenta de pintura por parte do pet
  └── PetWorldDesign.tsx          Ambientação do mundo dos pets

  /src/components/store
  ├── FoodItemArtwork.tsx         Artes vetoriais dos alimentos dos pets
  └── StoreItemArtwork.tsx        Artes vetoriais dos itens e vales da loja

  /src/components/tree
  ├── LoveTree2D.tsx              Visualização 2D alternativa da Árvore do Amor
  └── LoveTreeDesign.tsx          Elementos visuais da Árvore do Amor

  /src/components/views (Telas principais dos módulos)
  ├── AchievementsView.tsx        Tela de conquistas desbloqueáveis
  ├── AdminSettingsModal.tsx      Estúdio do Criador (geral, senhas, músicas,
  │                               fotos, quiz, cápsulas, .glb e reset QR Code)
  ├── AquariumView.tsx            Módulo do Aquário Mágico 3D
  ├── CalendarView.tsx            Calendário do Casal com eventos e lembretes
  ├── ChatView.tsx                Chat completo (texto, quick-replies, áudio e
  │                               fotos normais com lightbox)
  ├── DreamHouseView.tsx          Casa dos Sonhos 3D + botão para Diorama 3D em
  │                               tela cheia (Floresta & Casa)
  ├── GamesView.tsx               Central de mini-jogos + Mega Quiz do casal
  ├── GoalsView.tsx               Metas e lista de sonhos do casal
  ├── KittenView.tsx              Módulo do Mascote (cuidar, alimentar, vestir)
  ├── LettersView.tsx             Cartas românticas em pergaminho e envio mútuo
  ├── LoveTreeView.tsx            Árvore do Amor + botão para Diorama 3D em tela
  │                               cheia (Árvore Estilizada)
  ├── MissionsView.tsx            Missões integradas do universo do casal
  ├── MusicView.tsx               Player e playlist (YouTube e MP3 do aparelho)
  ├── PhotosView.tsx              Galeria de fotos reais com upload único ou .zip
  ├── PhrasesView.tsx             Biblioteca de frases e poemas favoritáveis
  ├── ProfileView.tsx             Perfil do casal, estatísticas e ajustes
  └── StoreView.tsx               Loja romântica de itens, comidas e vales

  /src/components/views/games
  ├── ArcadeGamesPackA.tsx        Pacote A de mini-jogos arcade
  ├── ArcadeGamesPackB.tsx        Pacote B de mini-jogos arcade
  └── GameVectorArt.tsx           Elementos gráficos vetoriais dos jogos

--------------------------------------------------------------------------------
3. LOG CRONOLÓGICO DE MUDANÇAS E PROMPTS (DO ZERO ATÉ O FIM)
--------------------------------------------------------------------------------

[FASE 1] Estrutura base e identidade visual ("Nosso Mundo ♡")
- Criação do aplicativo SPA mobile-first em React + Vite + Tailwind CSS v4.
- Identidade visual definida: fundo roxo profundo/preto (#070210 / #080214),
  detalhes rosa-magenta, glassmorphism, brilho neon sutil e fontes românticas
  (Outfit, Plus Jakarta Sans, Caveat, Great Vibes, Playfair Display,
  Cormorant Garamond).
- Implementação da tela inicial (HomeView), contador de relacionamento ao vivo,
  mensagem diária, cartas em pergaminho (LettersView), biblioteca de frases
  (PhrasesView) e sistema de conquistas + diamantes + loja (StoreView).

[FASE 2] Mídia real, Galeria, Trilha Sonora e Persistência
- Adição de álbum de fotos reais (PhotosView + PhotoVisualizerModal) com suporte
  a upload do celular, extração em lote via arquivo .zip (zipPhotoExtractor.ts),
  armazenamento local IndexedDB (localMediaStore.ts) e rotação no fundo do app.
- Player de música (MusicView + MiniMusicPlayer) suportando links do YouTube e
  arquivos MP3 locais, com letras e controles de reprodução.
- Estúdio do Criador (AdminSettingsModal) protegido por senha para editar nomes,
  datas, senhas, fotos, músicas, perguntas do quiz, cápsulas do tempo e reset
  controlado para entrega via QR Code.

[FASE 3] Sincronização em Nuvem (Firebase + Supabase) e Chat do Casal
- Integração com Firestore (cloudSync.ts) e posteriormente Supabase
  (supabaseClient.ts, supabaseSync.ts e supabase/schema.sql) para sincronia
  automática em tempo real entre dois celulares sem necessidade de cadastro.
- Chat completo do casal (ChatView + FloatingCoupleChat) com presença online
  em tempo real, confirmação de leitura ("visto"), mensagens de texto, gravação
  de áudio por voz e envio de fotos.

[FASE 4] Mundos 3D Interativos, Jogos e Eventos Sazonais
- Mascotes 3D (KittenView + PetCanvas3D + ModelViewerPetStage): adoção, pintura
  por partes, alimentação, banho, sono, acessórios e analisador/importador de
  modelos .glb (glbAnalyzer.ts).
- Árvore do Amor (LoveTreeView + FantasyTreeCanvas): crescimento por níveis,
  rega, sol, poda, fitas de promessa e colheita de frutos.
- Casa dos Sonhos 3D (DreamHouseView + DreamHouseCanvas3D): múltiplos cômodos,
  iluminação, lareira, personalização de paredes/pisos e posicionamento de móveis.
- Aquário Mágico 3D (AquariumView + AquariumCanvas3D): peixes, limpeza, luz e
  decorações.
- Central de jogos (GamesView + ArcadeGamesPackA/B + massiveQuestionEngine.ts),
  Roleta Diária, Calendário do Casal, Metas, Cápsulas do Tempo, Missões e
  Motor Sazonal (Natal, Halloween, Dia dos Namorados e Aniversários).

[FASE 5] Dioramas 3D em Limbo Atmosférico via Servidor Local (/glb)
- Prompt do usuário: integrar os dois modelos .glb ("Floresta & Casa Pacífica"
  e "Árvore Estilizada") sem depender de conexão do Google Drive pelo usuário e
  sem fundo do Sketchfab — em tela cheia com limbo infinito e climas reais.
- Mudanças aplicadas:
  * server.ts + package.json: servidor Express na porta 3000 servindo a rota
    /glb/:filename com download automático em background e cache local em
    /tmp/nossomundo-glb (ou public/glb/ se presente), validando cabeçalho glTF.
  * src/data/dioramaAssets.ts: configuração das URLs /glb/... e modos de clima.
  * src/utils/threeCozyHelpers.ts: remoção de planos escuros/caixas de fundo
    originais do modelo e configuração de sombras/tone mapping.
  * src/components/3d/LimboDioramaCanvas.tsx: visualizador Three.js em tela
    cheia com transição contínua de limbo infinito, sol/lua conforme horário ou
    preset manual (Automático, Dia, Pôr do Sol, Noite, Chuva, Neblina, Tempestade),
    nuvens suaves, gotas de chuva, relâmpagos e controle orbital por toque/mouse.
  * src/components/views/LoveTreeView.tsx e DreamHouseView.tsx: botões para
    abrir os respectivos dioramas 3D em tela cheia.

[FASE 6] Reversão de travas acidentais e criação deste log
- Prompt do usuário: remover o pedido acidental de troca de senhas para
  0000/1111, remoção de bloqueio de print/download, remoção do bloqueio a cada
  saída e remoção da opção/modo de "visualização única" nas fotos do chat,
  restaurando os acessos originais e criando este readme.txt como log.
- Mudanças aplicadas:
  * Senhas restauradas: Samella = 120623 | Gabriel (Espectador/Criador) = 2010
    (em initialData.ts, LoginScreen.tsx, AdminSettingsModal.tsx, AppContext.tsx e
    cloudSync.ts, incluindo normalização caso 0000/1111 tenham sido salvos antes).
  * Removidos SecurityPrivacyShield.tsx, privacySecurity.ts e
    ProtectedCanvasPhoto.tsx; removidas as chamadas de bloqueio em App.tsx,
    PhotosView.tsx, AdminSettingsModal.tsx, ChatView.tsx e AppContext.tsx.
  * Restaurado o salvamento normal de sessão em localStorage (sem pedir senha a
    cada minimizada/saída de aba).
  * Removidas as regras CSS restritivas de @media print, bloqueio global de
    seleção/toque e pointer-events: none em imagens (src/index.css e SmartPhoto.tsx).
  * Restaurado o visualizador de fotos (PhotoVisualizerModal.tsx) com exibição
    direta em <img> de alta qualidade e controles normais de zoom/rotação/cinema.
  * Restaurado o envio e exibição normal de fotos no Chat (ChatView.tsx,
    FloatingCoupleChat.tsx, supabaseSync.ts e AppContext.tsx), removendo o modal
    de escolha "Visualização única vs normal" e a autodestruição após leitura.
  * Criado o arquivo /readme.txt na raiz do projeto.

[FASE 7] Remoção temporária da tela de login (Atual)
- Prompt do usuário: "Remova a tela de login por enquanto".
- Mudanças aplicadas:
  * AppContext.tsx: readDeviceAuth() passa a iniciar já desbloqueado por padrão
    (mantendo o papel salvo, padrão 'samella'), liberando presença e sync logo
    após o carregamento inicial.
  * App.tsx: removido o desvio condicional para <LoginScreen /> após a tela de
    carregamento (o componente LoginScreen.tsx permanece preservado no projeto
    para reativação futura).
  * Navigation.tsx: ocultado o botão "Bloquear / Trocar Conta" do menu lateral
    enquanto a tela de login estiver desativada.

================================================================================
 FIM DO LOG — NOSSO MUNDO ♡
================================================================================
