# Persona

Blog pessoal (MVP) com landing page, lista de posts com filtros e página de cada post. Os posts são montados em blocos (texto, imagem, galeria, vídeo, citação, código, colunas, botão, HTML livre) e cada um tem seu próprio estilo (cor de destaque, largura, modo claro ou escuro, CSS próprio). Só você escreve: o estúdio fica em /admin, protegido por login.

## Como rodar

```bash
npm install
cp .env.example .env     # edite ADMIN_EMAIL, ADMIN_PASSWORD e NEXTAUTH_SECRET
npx prisma generate
npx prisma migrate dev --name init
npm run seed             # cria seu usuário e um post de exemplo
npm run dev
```

- Site: http://localhost:3000
- Estúdio: http://localhost:3000/admin/login

## Stack

Next.js 14 (App Router, TypeScript), Prisma com SQLite, NextAuth (login por e-mail e senha) e Tailwind CSS.

## Notas

- Imagens e vídeos enviados vão para public/uploads. Em hospedagem serverless (como a Vercel) o disco não persiste: troque o envio em src/app/api/upload/route.ts por S3, Cloudinary ou Vercel Blob.
- Para usar Postgres em produção, mude provider para "postgresql" em prisma/schema.prisma e aponte DATABASE_URL para o banco.
- Não incluídos de propósito: package-lock.json (o npm gera) e public/uploads/.gitkeep (crie a pasta public/uploads vazia, se quiser).
