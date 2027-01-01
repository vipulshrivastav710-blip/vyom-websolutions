"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowLeft, Loader2, Save } from "lucide-react";
import { AdminShell } from "@/components/admin/AdminShell";
import { ImageUploader } from "@/components/admin/ImageUploader";
import { getSupabaseBrowserClient } from "@/lib/supabase/client";
import { invalidateProjectsCache } from "@/components/sections/PortfolioShowcase";
import { projectSchema, slugify } from "@/lib/validation/schemas";

export default function AdminNewProjectPage() {
  const router = useRouter();
  const [title, setTitle] = useState("");
  const [slug, setSlug] = useState("");
  const [slugTouched, setSlugTouched] = useState(false);
  const [category, setCategory] = useState("Web Development");
  const [description, setDescription] = useState("");
  const [techInput, setTechInput] = useState("Next.js, TypeScript, Supabase");
  const [imageUrls, setImageUrls] = useState<string[]>([]);
  const [projectUrl, setProjectUrl] = useState("");
  const [caseStudy, setCaseStudy] = useState("");
  const [published, setPublished] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);

    const technologies = techInput
      .split(",")
      .map((s) => s.trim())
      .filter(Boolean);

    const parsed = projectSchema.safeParse({
      title,
      slug,
      category,
      description,
      technologies,
      image_urls: imageUrls,
      project_url: projectUrl,
      case_study: caseStudy,
      published,
    });

    if (!parsed.success) {
      setError(parsed.error.issues[0]?.message ?? "Check all project fields.");
      return;
    }

    const supabase = getSupabaseBrowserClient();
    if (!supabase) {
      setError("Supabase is not configured.");
      return;
    }

    setSaving(true);
    const { error: insErr } = await supabase.from("projects").insert(parsed.data);
    setSaving(false);

    if (insErr) {
      setError(insErr.message);
      return;
    }

    invalidateProjectsCache();
    router.replace("/admin/projects");
  }

  const inputClass =
    "mt-1.5 w-full rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm focus:border-electric-600 focus:outline-none";

  return (
    <AdminShell
      title="New Portfolio Project"
      subtitle="Add only genuine, authorized projects with real screenshots."
      actions={
        <Link
          href="/admin/projects"
          className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-4 py-2 text-xs font-semibold text-navy-950 hover:bg-slate-50"
        >
          <ArrowLeft className="h-4 w-4" />
          <span>Back to Projects</span>
        </Link>
      }
    >
      <form
        onSubmit={handleSubmit}
        className="max-w-3xl space-y-5 rounded-2xl border border-slate-200 bg-white p-6 sm:p-8"
      >
        {error && (
          <p className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-2.5 text-xs text-rose-800">
            {error}
          </p>
        )}

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor="p-title" className="text-sm font-medium text-navy-950">
              Project Name *
            </label>
            <input
              id="p-title"
              required
              value={title}
              onChange={(e) => {
                setTitle(e.target.value);
                if (!slugTouched) setSlug(slugify(e.target.value));
              }}
              className={inputClass}
            />
          </div>
          <div>
            <label htmlFor="p-slug" className="text-sm font-medium text-navy-950">
              URL Slug *
            </label>
            <input
              id="p-slug"
              required
              value={slug}
              onChange={(e) => {
                setSlugTouched(true);
                setSlug(slugify(e.target.value));
              }}
              className={`${inputClass} font-mono`}
            />
          </div>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor="p-cat" className="text-sm font-medium text-navy-950">
              Category *
            </label>
            <input
              id="p-cat"
              required
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className={inputClass}
            />
          </div>
          <div>
            <label htmlFor="p-url" className="text-sm font-medium text-navy-950">
              Live Project URL (optional)
            </label>
            <input
              id="p-url"
              type="url"
              placeholder="https://"
              value={projectUrl}
              onChange={(e) => setProjectUrl(e.target.value)}
              className={inputClass}
            />
          </div>
        </div>

        <div>
          <label htmlFor="p-desc" className="text-sm font-medium text-navy-950">
            Short Description *
          </label>
          <textarea
            id="p-desc"
            rows={3}
            required
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            className={inputClass}
          />
        </div>

        <div>
          <label htmlFor="p-tech" className="text-sm font-medium text-navy-950">
            Technologies (comma-separated)
          </label>
          <input
            id="p-tech"
            value={techInput}
            onChange={(e) => setTechInput(e.target.value)}
            className={inputClass}
          />
        </div>

        <div>
          <p className="mb-2 text-sm font-medium text-navy-950">Screenshots</p>
          <ImageUploader urls={imageUrls} onChange={setImageUrls} />
        </div>

        <div>
          <label htmlFor="p-case" className="text-sm font-medium text-navy-950">
            Case Study Narrative
          </label>
          <textarea
            id="p-case"
            rows={7}
            value={caseStudy}
            onChange={(e) => setCaseStudy(e.target.value)}
            placeholder="Outline the problem, solution architecture, and verified outcomes (never invent metrics)..."
            className={inputClass}
          />
        </div>

        <label className="flex items-center gap-2.5 text-sm font-medium text-navy-950">
          <input
            type="checkbox"
            checked={published}
            onChange={(e) => setPublished(e.target.checked)}
            className="h-4 w-4 rounded border-slate-300 text-electric-600"
          />
          <span>Publish immediately to public /portfolio</span>
        </label>

        <button
          type="submit"
          disabled={saving}
          className="inline-flex items-center gap-2 rounded-xl bg-electric-600 px-6 py-3 text-sm font-semibold text-white hover:bg-blue-700 disabled:opacity-60"
        >
          {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}
          <span>Create Project</span>
        </button>
      </form>
    </AdminShell>
  );
}
