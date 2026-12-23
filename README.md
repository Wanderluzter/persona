# Persona

Seu lugar para escrever e publicar: página inicial, lista de posts com filtros e página de cada post. Os posts são montados em blocos (texto, imagem, galeria, vídeo, citação, código, colunas, botão, HTML livre) e cada um tem seu próprio estilo. Só você escreve, no estúdio em `/admin`; quem visita lê o que você publicar.

- **Banco e login:** Supabase (Postgres, Auth e Storage), integrado à Vercel.
- **No celular:** instalável como app (abre direto no estúdio) e o editor guarda o rascunho no aparelho enquanto você escreve.
- **No portfólio:** `/embed` é uma janela com os últimos posts, feita para a página "Sobre mim".

## Publicar (Vercel + Supabase)

1. **Vercel → Add New → Project →** importe este repositório.
2. No projeto, **Storage → Connect Database → Supabase** (ou Marketplace → Supabase) e crie o banco. Ao conectar, marque **Production, Preview e Development** e deixe o prefixo das variáveis vazio. A integração cria `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`, `SUPABASE_SECRET_KEY`, `POSTGRES_PRISMA_URL`, `POSTGRES_URL_NON_POOLING` e outras. Se `POSTGRES_URL_NON_POOLING` faltar, o build usa `POSTGRES_PRISMA_URL` (ou `POSTGRES_URL`) na porta 5432; sem nenhuma das três, o build para e diz o que conectar.
3. Em **Settings → Environment Variables**, adicione `OWNER_EMAIL` (o seu e-mail; só ele entra no estúdio) e `SITE_URL` (o endereço final, ex. `https://persona-xxxx.vercel.app`).
4. **Deploy.** O build roda as migrações (`prisma migrate deploy`) e cria as tabelas.
5. No painel do Supabase: **Authentication → Sign In / Providers → Email**, desligue **Allow new users to sign up**. (Mesmo ligado, só o `OWNER_EMAIL` entra; desligar evita contas soltas.)
6. No seu computador, crie a sua conta e o bucket de arquivos:

   ```bash
   npm install
   npx vercel env pull .env   # ou copie as variáveis para o .env à mão (veja .env.example)
   npm run setup
   ```

   Se o `vercel env pull` trouxer as chaves vazias (variáveis marcadas como sensíveis não descem), copie do painel do Supabase para o `.env`: **Project Settings → API Keys** (a URL do projeto, a chave *publishable* e a *secret*). O `setup` só precisa de `NEXT_PUBLIC_SUPABASE_URL`, `SUPABASE_SECRET_KEY` e `OWNER_EMAIL`.

   O `setup` mostra uma **senha temporária uma única vez**. Entre em `/admin/login` com ela; o Persona pede uma senha nova (12 caracteres ou mais) antes de qualquer coisa.

Esqueceu a senha? `npm run setup -- --reset` gera outra temporária.

## No celular

Abra o endereço do Persona no celular e entre no estúdio.

- **iPhone (Safari):** Compartilhar → **Adicionar à Tela de Início**.
- **Android (Chrome):** menu ⋮ → **Instalar app** (ou "Adicionar à tela inicial").

O ícone abre direto no estúdio. Enquanto você escreve, o rascunho fica guardado no aparelho; se a conexão cair ou o app fechar, ao voltar ao post aparece **Restore it**.

## Segurança

- Senhas ficam no Supabase Auth, com hash. Nenhuma senha ou chave no repositório.
- Só o `OWNER_EMAIL` entra; outro e-mail recebe a mesma mensagem de senha errada.
- Limite de tentativas: 5 erros por e-mail ou 10 por IP em 15 minutos bloqueiam novas tentativas por 15 minutos (somado aos limites do próprio Supabase).
- Senha temporária obrigatoriamente trocada no primeiro login; troca de senha pede a senha atual.
- Sessão em cookies httpOnly, SameSite=Lax, só HTTPS em produção.
- As tabelas têm RLS ligado sem políticas: a chave pública do Supabase não lê nem escreve no banco. Só o servidor acessa, pelo Prisma.
- Arquivos vão direto do navegador ao Supabase Storage com uma URL assinada que só o dono consegue pedir. O bucket aceita só imagem e vídeo até 50 MB.
- O estúdio e a API nunca abrem dentro de outro site. As páginas públicas só abrem dentro do portfólio (`EMBED_ORIGINS`, padrão `https://leobotelho.vercel.app`).

## Rodar no computador

Precisa de um projeto Supabase (pode ser o mesmo da Vercel ou um só para testes).

```bash
npm install
cp .env.example .env     # preencha com os dados do Supabase e o OWNER_EMAIL
npm run db:migrate
npm run setup            # bucket + sua conta com senha temporária
npm run seed             # opcional: um post de exemplo
npm run dev
```

- Site: http://localhost:3000
- Estúdio: http://localhost:3000/admin
- Janela do portfólio: http://localhost:3000/embed?lang=pt

## Stack

Next.js 14 (App Router, TypeScript), Prisma com Postgres (Supabase), Supabase Auth e Storage, Tailwind CSS.
