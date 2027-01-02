"use client";

import { useEffect, useState } from "react";
import { Plus, Trash2 } from "lucide-react";
import { AdminShell } from "@/components/admin/AdminShell";
import { getSupabaseBrowserClient } from "@/lib/supabase/client";
import { slugify } from "@/lib/validation/schemas";
import type { ContentPostRow } from "@/types/ecosystem";

export default function AdminContentPage() {
  const [posts, setPosts] = useState<ContentPostRow[]>([]);
  const [contentType, setContentType] = useState<ContentPostRow["content_type"]>("blog");
  const [title, setTitle] = useState("");
  const [excerpt, setExcerpt] = useState("");
  const [body, setBody] = useState("");
  const [published, setPublished] = useState(false);

  async function load() {
    const supabase = getSupabaseBrowserClient();
    if (!supabase) return;
    const { data } = await supabase.from("content_posts").select("*").order("created_at", { ascending: false });
    setPosts((data as ContentPostRow[]) ?? []);
  }

  useEffect(() => {
    let active = true;
    const supabase = getSupabaseBrowserClient();
    if (!supabase) return;
    supabase
      .from("content_posts")
      .select("*")
      .order("created_at", { ascending: false })
      .then(({ data }) => {
        if (!active) return;
        setPosts((data as ContentPostRow[]) ?? []);
      });
    return () => {
      active = false;
    };
  }, []);

  async function createPost(e: React.FormEvent) {
    e.preventDefault();
    const supabase = getSupabaseBrowserClient();
    if (!supabase || title.trim().length < 2) return;
    await supabase.from("content_posts").insert({
      content_type: contentType,
      title: title.trim(),
      slug: `${slugify(title)}-${Date.now().toString(36).slice(-4)}`,
      excerpt: excerpt.trim(),
      body_md: body,
      published,
      published_at: published ? new Date().toISOString() : null,
    });
    setTitle("");
    setExcerpt("");
    setBody("");
    load();
  }

  async function remove(p: ContentPostRow) {
    if (!window.confirm(`Delete "${p.title}"?`)) return;
    const supabase = getSupabaseBrowserClient();
    if (!supabase) return;
    await supabase.from("content_posts").delete().eq("id", p.id);
    load();
  }

  return (
    <AdminShell title="Content & CMS" subtitle="Manage blogs, case studies, documentation articles, and verified testimonials.">
      <form onSubmit={createPost} className="mb-6 space-y-3 rounded-2xl border border-slate-200 bg-white p-6">
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
          <select value={contentType} onChange={(e) => setContentType(e.target.value as ContentPostRow["content_type"])} className="rounded-xl border border-slate-200 px-3 py-2 text-sm">
            <option value="blog">Blog Post</option>
            <option value="case_study">Case Study</option>
            <option value="doc">Documentation</option>
            <option value="testimonial">Verified Testimonial</option>
          </select>
          <input required placeholder="Title" value={title} onChange={(e) => setTitle(e.target.value)} className="rounded-xl border border-slate-200 px-3 py-2 text-sm sm:col-span-2" />
        </div>
        <input placeholder="Short excerpt" value={excerpt} onChange={(e) => setExcerpt(e.target.value)} className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm" />
        <textarea rows={4} placeholder="Content (Markdown)" value={body} onChange={(e) => setBody(e.target.value)} className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm" />
        <div className="flex items-center justify-between">
          <label className="flex items-center gap-2 text-xs font-medium">
            <input type="checkbox" checked={published} onChange={(e) => setPublished(e.target.checked)} />
            <span>Published</span>
          </label>
          <button type="submit" className="inline-flex items-center gap-1.5 rounded-xl bg-navy-950 px-5 py-2 text-xs font-semibold text-white">
            <Plus className="h-4 w-4" />
            <span>Save Entry</span>
          </button>
        </div>
      </form>

      <div className="rounded-2xl border border-slate-200 bg-white divide-y divide-slate-100">
        {posts.length === 0 ? (
          <p className="p-10 text-center text-sm text-slate-500">No CMS entries created yet.</p>
        ) : (
          posts.map((p) => (
            <div key={p.id} className="flex items-center justify-between gap-3 p-5 text-sm">
              <div>
                <p className="font-semibold text-navy-950">{p.title}</p>
                <p className="font-mono text-[11px] text-slate-500">{p.content_type} · {p.published ? "Published" : "Draft"}</p>
              </div>
              <button type="button" onClick={() => remove(p)} className="rounded-lg border border-rose-200 bg-rose-50 p-1.5 text-rose-700"><Trash2 className="h-4 w-4" /></button>
            </div>
          ))
        )}
      </div>
    </AdminShell>
  );
}
