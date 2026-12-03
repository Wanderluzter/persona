import PostEditor from "@/components/PostEditor";

export default function NewPostPage() {
  return (
    <div>
      <p className="eyebrow mb-2">New post</p>
      <h1 className="mb-8 font-display text-3xl text-paper">Write a dispatch</h1>
      <PostEditor
        initial={{
          title: "",
          excerpt: "",
          coverImage: "",
          category: "",
          tags: "",
          status: "draft",
          featured: false,
          contentJson: [],
          styleJson: { accent: "#C98A2C", maxWidth: "medium", background: "ink", coverOverlay: true }
        }}
      />
    </div>
  );
}
