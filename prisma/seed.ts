import { PrismaClient } from "@prisma/client";
import { loadDotEnv } from "../scripts/loadEnv";

loadDotEnv();
const prisma = new PrismaClient();

async function main() {
  // A conta de login não fica aqui: crie-a com `npm run setup` (Supabase Auth).
  const existingPosts = await prisma.post.count();
  if (existingPosts === 0) {
    await prisma.post.create({
      data: {
        title: "Welcome to Persona",
        slug: "welcome-to-persona",
        excerpt:
          "This is a sample post showing off the block editor — headings, images, quotes, code, and more.",
        category: "Meta",
        tags: "welcome, guide",
        status: "published",
        featured: true,
        publishedAt: new Date(),
        readingTime: 2,
        contentJson: JSON.stringify([
          {
            id: "b1",
            type: "paragraph",
            data: {
              text:
                "This post was created by the seed script so you have something to look at immediately. Every block you see here — this paragraph, the quote below, the divider — is editable from /admin.",
              size: "lg",
              align: "left"
            }
          },
          {
            id: "b2",
            type: "quote",
            data: { text: "Layout is not decoration. It is the argument.", attribution: "The Editor" }
          },
          {
            id: "b3",
            type: "divider",
            data: { style: "dots" }
          },
          {
            id: "b4",
            type: "paragraph",
            data: {
              text:
                "Head to /admin/login to sign in, then create a new post to try the block editor: images, video embeds, code blocks, two-column text, and a raw HTML block for anything the editor doesn't cover.",
              size: "base",
              align: "left"
            }
          }
        ]),
        styleJson: JSON.stringify({ maxWidth: "medium", accent: "#2F4B7C" })
      }
    });
    console.log("Sample post created.");
  }
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
