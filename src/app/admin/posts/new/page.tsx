import PostEditor from "@/components/PostEditor";
import { requireOwnerPage } from "@/lib/auth";

export const dynamic = "force-dynamic";

export default async function NewPostPage() {
  await requireOwnerPage();
  return (
    <div>
      <PostEditor
        initial={{
          title: "",
          excerpt: "",
          coverImage: "",
          category: "",
          tags: "",
          status: "draft",
          featured: false,
          contentJson: [{ id: "page", type: "page", data: { doc: { type: "doc", content: [{ type: "paragraph" }] } } }],
          styleJson: { accent: "#2F4B7C", maxWidth: "medium", background: "ink", coverOverlay: true }
        }}
      />
    </div>
  );
}
