import PostEditor from "@/components/PostEditor";
import { requireOwnerPage } from "@/lib/auth";

export const dynamic = "force-dynamic";

export default async function NewPostPage() {
  await requireOwnerPage();
  return (
    <div>
      <p className="eyebrow mb-2">New post</p>
      <h1 className="mb-8 font-display text-3xl text-paper">Write</h1>
      <PostEditor
        initial={{
          title: "",
          excerpt: "",
          coverImage: "",
          category: "",
          tags: "",
          status: "draft",
          featured: false,
          contentJson: [{ id: "first", type: "paragraph", data: { text: "", size: "base", align: "left" } }],
          styleJson: { accent: "#C98A2C", maxWidth: "medium", background: "ink", coverOverlay: true }
        }}
      />
    </div>
  );
}
