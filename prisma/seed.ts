import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

async function main() {
  const email = process.env.ADMIN_EMAIL;
  const password = process.env.ADMIN_PASSWORD;
  const name = process.env.ADMIN_NAME ?? "Editor";

  if (!email || !password) {
    throw new Error("Set ADMIN_EMAIL and ADMIN_PASSWORD in .env before seeding.");
  }

  const passwordHash = await bcrypt.hash(password, 10);

  const user = await prisma.user.upsert({
    where: { email },
    update: { passwordHash, name },
    create: { email, passwordHash, name }
  });

  console.log(`Admin user ready: ${user.email}`);

  const existingPosts = await prisma.post.count();
  if (existingPosts === 0) {
    await prisma.post.create({
      data: {
        title: "Welcome to your new blog",
        slug: "welcome-to-your-new-blog",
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
        styleJson: JSON.stringify({ maxWidth: "medium", accent: "#C98A2C" })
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
