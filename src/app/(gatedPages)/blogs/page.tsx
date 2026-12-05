"use client";

import { TablePageSkeleton } from "@/components/Skeletons";
import React, { useMemo, useState } from "react";
import { Pencil, Plus, Trash2 } from "lucide-react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { FileUploadField } from "@/components/ui/file-upload-field";
import {
  EmptyState,
  PageHeader,
  SearchFilterBar,
  StatusBadge,
} from "@/components/shared";
import {
  useAdminBlogs,
  useCreateBlog,
  useDeleteBlog,
  useUpdateBlog,
} from "@/hooks";
import { formatDate } from "@/utils/formatters";
import type { BlogPost } from "@/types";

export default function AdminBlogsPage() {
  const { data: blogs = [], isLoading } = useAdminBlogs();
  const createBlog = useCreateBlog();
  const updateBlog = useUpdateBlog();
  const deleteBlog = useDeleteBlog();

  const [search, setSearch] = useState("");
  const [editing, setEditing] = useState<BlogPost | null>(null);
  const [formOpen, setFormOpen] = useState(false);

  const [title, setTitle] = useState("");
  const [category, setCategory] = useState("Style Guide");
  const [excerpt, setExcerpt] = useState("");
  const [content, setContent] = useState("");
  const [coverImage, setCoverImage] = useState("");
  const [coverFile, setCoverFile] = useState<File | null>(null);
  const [tags, setTags] = useState("");
  const [readTime, setReadTime] = useState("4 min read");
  const [published, setPublished] = useState(true);
  const [featured, setFeatured] = useState(false);

  const openNew = () => {
    setEditing(null);
    setTitle("");
    setCategory("Style Guide");
    setExcerpt("");
    setContent("");
    setCoverImage("");
    setCoverFile(null);
    setTags("");
    setReadTime("4 min read");
    setPublished(true);
    setFeatured(false);
    setFormOpen(true);
  };

  const openEdit = (post: BlogPost) => {
    setEditing(post);
    setTitle(post.title);
    setCategory(post.category);
    setExcerpt(post.excerpt);
    setContent(post.content);
    setCoverImage(post.coverImage || "");
    setCoverFile(null);
    setTags((post.tags ?? []).join(", "));
    setReadTime(post.readTime || "4 min read");
    setPublished(post.published);
    setFeatured(post.featured);
    setFormOpen(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const payload = {
      title,
      category,
      excerpt,
      content,
      coverImage,
      coverFile,
      tags,
      readTime,
      published,
      featured,
    };
    if (editing) {
      await updateBlog.mutateAsync({ id: editing._id, payload });
    } else {
      await createBlog.mutateAsync(payload);
    }
    setFormOpen(false);
  };

  const filtered = useMemo(() => {
    return blogs.filter(
      (b) =>
        !search ||
        b.title.toLowerCase().includes(search.toLowerCase()) ||
        b.category.toLowerCase().includes(search.toLowerCase()),
    );
  }, [blogs, search]);

  if (isLoading) return <TablePageSkeleton />;

  return (
    <div className="space-y-6">
      <PageHeader
        title="Blog & Editorial"
        description="Publish Fashion Hubsession lookbooks, Aso-oke craft stories, and styling guides."
        breadcrumbs={[
          { label: "Engagement", href: "/dashboard" },
          { label: "Blogs" },
        ]}
        actions={
          <Button type="button" onClick={openNew} className="gap-2">
            <Plus className="h-4 w-4" />
            New Article
          </Button>
        }
      />

      {formOpen && (
        <Card className="p-6">
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-semibold">
                {editing ? "Edit Article" : "Publish New Article"}
              </h2>
              <Button
                type="button"
                variant="ghost"
                size="sm"
                onClick={() => setFormOpen(false)}
              >
                Cancel
              </Button>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
              <div className="space-y-1.5 sm:col-span-2">
                <Label>Title</Label>
                <Input
                  required
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="The Art of Hand-Loomed Aso-Oke"
                />
              </div>
              <div className="space-y-1.5">
                <Label>Category</Label>
                <Input
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                  placeholder="Style Guide"
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <Label>Excerpt</Label>
              <Input
                required
                value={excerpt}
                onChange={(e) => setExcerpt(e.target.value)}
                placeholder="Short summary for editorial cards..."
              />
            </div>

            <div className="space-y-1.5">
              <Label>Article Content</Label>
              <Textarea
                required
                rows={6}
                value={content}
                onChange={(e) => setContent(e.target.value)}
                placeholder="Write the full article..."
              />
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
              <div className="space-y-1.5">
                <Label>Cover Image Upload</Label>
                <FileUploadField
                  accept="image/*"
                  fileName={coverFile?.name}
                  previewUrl={coverImage || null}
                  placeholder="Upload article cover image"
                  onFilesSelected={(files) => setCoverFile(files[0] ?? null)}
                />
              </div>
              <div className="space-y-1.5">
                <Label>Or Cover Image URL</Label>
                <Input
                  value={coverImage}
                  onChange={(e) => setCoverImage(e.target.value)}
                  placeholder="https://..."
                />
              </div>
              <div className="space-y-1.5">
                <Label>Read Time &amp; Tags</Label>
                <div className="grid grid-cols-2 gap-2">
                  <Input
                    value={readTime}
                    onChange={(e) => setReadTime(e.target.value)}
                    placeholder="4 min read"
                  />
                  <Input
                    value={tags}
                    onChange={(e) => setTags(e.target.value)}
                    placeholder="aso-oke, lagos"
                  />
                </div>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-6 text-sm">
              <label className="flex items-center gap-2">
                <input
                  type="checkbox"
                  checked={published}
                  onChange={(e) => setPublished(e.target.checked)}
                />
                <span>Published</span>
              </label>
              <label className="flex items-center gap-2">
                <input
                  type="checkbox"
                  checked={featured}
                  onChange={(e) => setFeatured(e.target.checked)}
                />
                <span>Featured</span>
              </label>
            </div>

            <Button
              type="submit"
              disabled={createBlog.isPending || updateBlog.isPending}
            >
              {editing ? "Save Changes" : "Publish Article"}
            </Button>
          </form>
        </Card>
      )}

      <SearchFilterBar
        search={search}
        onSearchChange={setSearch}
        placeholder="Search articles by title or category..."
      />

      {filtered.length === 0 ? (
        <EmptyState
          title="No articles yet"
          description="Create your first editorial article to showcase on the storefront blog."
        />
      ) : (
        <Card>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b bg-muted/30 text-xs text-muted-foreground">
                <tr>
                  <th className="px-4 py-3 font-medium">Article</th>
                  <th className="px-4 py-3 font-medium">Category</th>
                  <th className="px-4 py-3 font-medium">Status</th>
                  <th className="px-4 py-3 font-medium">Published</th>
                  <th className="px-4 py-3 font-medium text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y">
                {filtered.map((post) => (
                  <tr key={post._id} className="hover:bg-muted/20">
                    <td className="px-4 py-3">
                      <p className="font-medium">{post.title}</p>
                      <p className="line-clamp-1 text-xs text-muted-foreground">
                        /{post.slug} · {post.readTime}
                      </p>
                    </td>
                    <td className="px-4 py-3 text-xs">{post.category}</td>
                    <td className="px-4 py-3">
                      <StatusBadge status={post.published ? "active" : "Pending"} />
                    </td>
                    <td className="px-4 py-3 text-xs text-muted-foreground">
                      {formatDate(post.publishedAt || post.createdAt)}
                    </td>
                    <td className="px-4 py-3 text-right space-x-2">
                      <Button
                        type="button"
                        size="sm"
                        variant="ghost"
                        onClick={() => openEdit(post)}
                      >
                        <Pencil className="h-3.5 w-3.5" />
                      </Button>
                      <Button
                        type="button"
                        size="sm"
                        variant="ghost"
                        onClick={() => deleteBlog.mutate(post._id)}
                      >
                        <Trash2 className="h-3.5 w-3.5 text-destructive" />
                      </Button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>
      )}
    </div>
  );
}

