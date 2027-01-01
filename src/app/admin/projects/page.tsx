"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Edit3, Eye, EyeOff, Plus, Save, Trash2, X } from "lucide-react";
import { AdminShell } from "@/components/admin/AdminShell";
import { ImageUploader } from "@/components/admin/ImageUploader";
import { getSupabaseBrowserClient } from "@/lib/supabase/client";
import { invalidateProjectsCache } from "@/components/sections/PortfolioShowcase";
import type { ProjectRow } from "@/types/database";

export default function AdminProjectsPage() {
  const [projects, setProjects] = useState<ProjectRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState<ProjectRow | null>(null);
  const [techInput, setTechInput] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  async function loadProjects() {
    const supabase = getSupabaseBrowserClient();
    if (!supabase) return;
    setLoading(true);
    const { data } = await supabase
      .from("projects")
      .select(
        "id, title, slug, category, description, technologies, image_urls, project_url, case_study, published, created_at, updated_at",
      )
      .order("created_at", { ascending: false });
    setProjects((data as ProjectRow[]) ?? []);
    setLoading(false);
  }

  useEffect(() => {
    let active = true;
    const supabase = getSupabaseBrowserClient();
    if (!supabase) return;
    supabase
      .from("projects")
      .select(
        "id, title, slug, category, description, technologies, image_urls, project_url, case_study, published, created_at, updated_at",
      )
      .order("created_at", { ascending: false })
      .then(({ data }) => {
        if (!active) return;
        setProjects((data as ProjectRow[]) ?? []);
        setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  async function togglePublished(project: ProjectRow) {
    const supabase = getSupabaseBrowserClient();
    if (!supabase) return;
    const { error: updErr } = await supabase
      .from("projects")
      .update({ published: !project.published })
      .eq("id", project.id);
    if (updErr) {
      setError(updErr.message);
      return;
    }
    invalidateProjectsCache();
    loadProjects();
  }

  async function deleteProject(project: ProjectRow) {
    if (!window.confirm(`Permanently delete project "${project.title}"?`)) return;
    const supabase = getSupabaseBrowserClient();
    if (!supabase) return;
    const { error: delErr } = await supabase
      .from("projects")
      .delete()
      .eq("id", project.id);
    if (delErr) {
      setError(delErr.message);
      return;
    }
    invalidateProjectsCache();
    loadProjects();
  }

  async function saveEdit(e: React.FormEvent) {
    e.preventDefault();
    if (!editing) return;
    const supabase = getSupabaseBrowserClient();
    if (!supabase) return;
    setSaving(true);
    setError(null);

    const technologies = techInput
      .split(",")
      .map((s) => s.trim())
      .filter(Boolean);

    const { error: updErr } = await supabase
      .from("projects")
      .update({
        title: editing.title.trim(),
        slug: editing.slug.trim().toLowerCase(),
        category: editing.category.trim(),
        description: editing.description.trim(),
        technologies,
        image_urls: editing.image_urls,
        project_url: editing.project_url.trim(),
        case_study: editing.case_study,
        published: editing.published,
      })
      .eq("id", editing.id);

    setSaving(false);
    if (updErr) {
      setError(updErr.message);
      return;
    }
    setEditing(null);
    invalidateProjectsCache();
    loadProjects();
  }

  return (
    <AdminShell
      title="Projects"
      subtitle="Manage genuine, authorized portfolio builds and screenshots."
      actions={
        <Link
          href="/admin/projects/new"
          className="inline-flex items-center gap-1.5 rounded-xl bg-navy-950 px-4 py-2 text-xs font-semibold text-white hover:bg-navy-900"
        >
          <Plus className="h-4 w-4" />
          <span>New Project</span>
        </Link>
      }
    >
      {error && (
        <p className="mb-4 rounded-xl border border-rose-200 bg-rose-50 px-4 py-2.5 text-xs text-rose-800">
          {error}
        </p>
      )}

      {editing && (
        <form
          onSubmit={saveEdit}
          className="mb-6 space-y-4 rounded-2xl border border-electric-600/30 bg-white p-6 shadow-sm"
        >
          <div className="flex items-center justify-between">
            <h2 className="font-display text-lg font-bold text-navy-950">
              Edit Project: {editing.title}
            </h2>
            <button
              type="button"
              onClick={() => setEditing(null)}
              className="rounded-lg p-1 text-slate-500 hover:bg-slate-100"
            >
              <X className="h-5 w-5" />
            </button>
          </div>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <input
              required
              value={editing.title}
              onChange={(e) => setEditing({ ...editing, title: e.target.value })}
              placeholder="Title"
              className="rounded-xl border border-slate-200 px-3 py-2 text-sm"
            />
            <input
              required
              value={editing.slug}
              onChange={(e) => setEditing({ ...editing, slug: e.target.value })}
              placeholder="slug-format"
              className="rounded-xl border border-slate-200 px-3 py-2 font-mono text-sm"
            />
            <input
              required
              value={editing.category}
              onChange={(e) => setEditing({ ...editing, category: e.target.value })}
              placeholder="Category"
              className="rounded-xl border border-slate-200 px-3 py-2 text-sm"
            />
          </div>
          <textarea
            rows={2}
            required
            value={editing.description}
            onChange={(e) => setEditing({ ...editing, description: e.target.value })}
            placeholder="Short summary"
            className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
          />
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <input
              value={techInput}
              onChange={(e) => setTechInput(e.target.value)}
              placeholder="Technologies (comma separated)"
              className="rounded-xl border border-slate-200 px-3 py-2 text-sm"
            />
            <input
              value={editing.project_url}
              onChange={(e) => setEditing({ ...editing, project_url: e.target.value })}
              placeholder="https://live-project.example"
              className="rounded-xl border border-slate-200 px-3 py-2 text-sm"
            />
          </div>
          <textarea
            rows={5}
            value={editing.case_study}
            onChange={(e) => setEditing({ ...editing, case_study: e.target.value })}
            placeholder="Full case study (plain text / paragraphs)"
            className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
          />
          <ImageUploader
            urls={editing.image_urls ?? []}
            onChange={(next) => setEditing({ ...editing, image_urls: next })}
          />
          <label className="flex items-center gap-2 text-sm font-medium text-navy-950">
            <input
              type="checkbox"
              checked={editing.published}
              onChange={(e) => setEditing({ ...editing, published: e.target.checked })}
              className="h-4 w-4 rounded border-slate-300 text-electric-600"
            />
            <span>Published publicly on /portfolio</span>
          </label>
          <div className="flex gap-2">
            <button
              type="submit"
              disabled={saving}
              className="inline-flex items-center gap-2 rounded-xl bg-electric-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-blue-700"
            >
              <Save className="h-4 w-4" />
              <span>{saving ? "Saving…" : "Save Project"}</span>
            </button>
          </div>
        </form>
      )}

      <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white">
        {loading ? (
          <div className="h-40 animate-pulse bg-slate-50" />
        ) : projects.length === 0 ? (
          <p className="p-10 text-center text-sm text-slate-500">
            No projects created yet. Click &ldquo;New Project&rdquo; when you have an authorized project ready to showcase.
          </p>
        ) : (
          <div className="divide-y divide-slate-100">
            {projects.map((p) => (
              <div
                key={p.id}
                className="flex flex-col justify-between gap-4 p-5 sm:flex-row sm:items-center"
              >
                <div>
                  <div className="flex items-center gap-2.5">
                    <h3 className="font-display text-lg font-bold text-navy-950">
                      {p.title}
                    </h3>
                    <span
                      className={`rounded-full px-2.5 py-0.5 font-mono text-[10px] font-semibold uppercase ${
                        p.published
                          ? "bg-emerald-50 text-emerald-700"
                          : "bg-slate-100 text-slate-600"
                      }`}
                    >
                      {p.published ? "Published" : "Draft"}
                    </span>
                  </div>
                  <p className="mt-0.5 font-mono text-xs text-slate-500">
                    /{p.slug} · {p.category} · {p.image_urls?.length ?? 0} images
                  </p>
                </div>

                <div className="flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={() => togglePublished(p)}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-semibold text-navy-950 hover:bg-slate-50"
                  >
                    {p.published ? <EyeOff className="h-3.5 w-3.5" /> : <Eye className="h-3.5 w-3.5" />}
                    <span>{p.published ? "Unpublish" : "Publish"}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setEditing(p);
                      setTechInput((p.technologies ?? []).join(", "));
                    }}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-semibold text-navy-950 hover:bg-slate-50"
                  >
                    <Edit3 className="h-3.5 w-3.5" />
                    <span>Edit</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => deleteProject(p)}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-rose-200 bg-rose-50 px-3 py-1.5 text-xs font-semibold text-rose-700 hover:bg-rose-100"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                    <span>Delete</span>
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </AdminShell>
  );
}
