# Nosso Mundo ♡ — Como Tudo Funciona (Sem Precisar Saber Programar)

## Resumo simples

Tudo já está organizado para funcionar sozinho da forma mais segura:

- **Suas fotos:** as **34 fotos reais** e **todas as fotos novas que a Samella adicionar** são ajustadas automaticamente para ficarem nítidas no celular e salvas na nuvem principal (**Supabase**).
- **Tempo real entre os celulares:** quando ela adiciona, edita, favorita ou apaga uma foto, aparece/atualiza/some **na hora** no seu celular (modo espectador `2010`).
- **Backup econômico:** o **Firebase** fica só como cópia de segurança econômica para não estourar o limite diário gratuito.
- **Publicação (Vercel) e conferência (GitHub):** os arquivos de configuração já estão prontos no projeto.

---

## O único passo opcional que você pode fazer em 2 minutos (para áudios e fotos maiores)

1. Entre no seu painel do **Supabase**.
2. No menu lateral, clique em **SQL Editor** → **New query**.
3. Copie todo o texto do arquivo `supabase/schema.sql` e clique em **Run**.

Pronto! Isso é seguro, **não apaga nada** e libera o armazenamento separado de fotos (`couple_photos`), músicas (`couple_songs`) e áudios/arquivos grandes (`couple_media`). Assim que você rodar isso, quando a Samella abrir o app, as 34 fotos existentes serão organizadas automaticamente nesse espaço novo sem perder nenhuma.

---

## Se precisar conferir os outros serviços depois

### Firebase (backup econômico)
- Se o limite diário gratuito for atingido, ele zera sozinho à meia-noite (horário do Pacífico).
- Planos e limites: https://firebase.google.com/pricing#cloud-firestore
- Abrir painel direto do banco: https://console.firebase.google.com/project/gen-lang-client-0646819478/firestore/databases/ai-studio-nossomundo-40b7979f-4b57-4e09-a543-ccbc605517d2/data?openUpgradeDialog=true

### Vercel (onde o site fica publicado)
- O arquivo `vercel.json` já está pronto na raiz do projeto.
- Em **Settings → Environment Variables**, confirme que existem:
  - `NEXT_PUBLIC_SUPABASE_URL`
  - `NEXT_PUBLIC_SUPABASE_ANON_KEY`
  - `GEMINI_API_KEY` *(opcional — só para o papo sazonal e desafio por foto no servidor)*

### GitHub (cópia do código)
- O arquivo `.github/workflows/validate.yml` confere automaticamente se o projeto está sem erros toda vez que for atualizado.
- Nunca coloque senhas ou chaves privadas dentro do GitHub (`.gitignore` já protege os arquivos locais).
