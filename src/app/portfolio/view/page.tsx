"use client";

import { Suspense, useEffect, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { ArrowLeft, ArrowUpRight, FolderOpen } from "lucide-react";
import { getSupabaseBrowserClient, isSupabaseConfigured } from "@/lib/supabase/client";
import type { ProjectRow } from "@/types/database";
import { Breadcrumbs } from "@/components/ui/Breadcrumbs";

function resolveSlug(querySlug: string): string {
  if (querySlug) return querySlug;
  if (typeof window !== "undefined") {
    const match = window.location.pathname.match(/^\/portfolio\/([^/]+)\/?$/);
    if (match?.[1] && match[1] !== "view") {
      return decodeURIComponent(match[1]);
    }
  }
  return "";
}

function PortfolioDetailInner() {
  const searchParams = useSearchParams();
  const querySlug = searchParams.get("slug")?.trim() ?? "";
  const [project, setProject] = useState<ProjectRow | null>(null);
  const [loading, setLoading] = useState<boolean>(() => isSupabaseConfigured());

  useEffect(() => {
    const targetSlug = resolveSlug(querySlug);
    const supabase = getSupabaseBrowserClient();
    if (!supabase) return;

    if (!targetSlug) {
      const t = window.setTimeout(() => setLoading(false), 0);
      return () => window.clearTimeout(t);
    }

    let active = true;
    supabase
      .from("projects")
      .select(
        "id, title, slug, category, description, technologies, image_urls, project_url, case_study, published, created_at, updated_at",
      )
      .eq("slug", targetSlug)
      .eq("published", true)
      .maybeSingle()
      .then(({ data }) => {
        if (!active) return;
        setProject((data as ProjectRow) ?? null);
        setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [querySlug]);

  if (loading) {
    return (
      <section className="mx-auto max-w-5xl px-4 pb-24 pt-36 sm:px-6 lg:px-8">
        <div className="h-96 animate-pulse rounded-3xl bg-slate-100" />
      </section>
    );
  }

  if (!project) {
    return (
      <section className="mx-auto max-w-xl px-4 pb-24 pt-36 text-center sm:px-6">
        <span className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-navy-950 text-cyan-accent">
          <FolderOpen className="h-6 w-6" aria-hidden="true" />
        </span>
        <h1 className="mt-5 font-display text-2xl font-bold text-navy-950">
          Project not found
        </h1>
        <p className="mt-2 text-sm text-slate-600">
          This case study may be unpublished or unavailable. Explore all authorized
          projects on our portfolio page.
        </p>
        <Link
          href="/portfolio"
          className="mt-6 inline-flex items-center gap-2 rounded-xl bg-navy-950 px-5 py-2.5 text-sm font-semibold text-white hover:bg-navy-900 focus-ring"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          <span>Back to Portfolio</span>
        </Link>
      </section>
    );
  }

  return (
    <>
      <section className="bg-navy-grid pb-16 pt-32 text-white lg:pt-36">
        <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8">
          <Breadcrumbs
            dark
            items={[
              { label: "Home", href: "/" },
              { label: "Portfolio", href: "/portfolio" },
              { label: project.title },
            ]}
          />
          <span className="font-mono text-xs font-semibold uppercase tracking-[0.2em] text-cyan-accent">
            {project.category}
          </span>
          <h1 className="mt-3 font-display text-3xl font-bold leading-tight sm:text-5xl">
            {project.title}
          </h1>
          <p className="mt-4 max-w-3xl text-base leading-relaxed text-slate-300 sm:text-lg">
            {project.description}
          </p>
          <div className="mt-6 flex flex-wrap gap-3">
            {project.project_url && (
              <a
                href={project.project_url}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 rounded-xl bg-electric-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-blue-500 focus-ring"
              >
                <span>Visit Live Project</span>
                <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
              </a>
            )}
            <Link
              href="/portfolio"
              className="inline-flex items-center gap-2 rounded-xl border border-white/20 bg-white/6 px-5 py-2.5 text-sm font-semibold text-white hover:bg-white/12 focus-ring"
            >
              <ArrowLeft className="h-4 w-4" aria-hidden="true" />
              <span>All Projects</span>
            </Link>
          </div>
        </div>
      </section>

      <section className="bg-white py-16 lg:py-24">
        <div className="mx-auto max-w-5xl space-y-10 px-4 sm:px-6 lg:px-8">
          {project.technologies?.length > 0 && (
            <div className="flex flex-wrap gap-2">
              {project.technologies.map((tech) => (
                <span
                  key={tech}
                  className="rounded-lg border border-slate-200 bg-surface-light px-3 py-1 font-mono text-xs font-medium text-navy-950"
                >
                  {tech}
                </span>
              ))}
            </div>
          )}

          {project.image_urls?.length > 0 && (
            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
              {project.image_urls.map((url, idx) => (
                <div
                  key={`${url}-${idx}`}
                  className="overflow-hidden rounded-2xl border border-slate-200 bg-slate-50"
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={url}
                    alt={`${project.title} screenshot ${idx + 1}`}
                    loading="lazy"
                    className="h-auto w-full object-cover"
                  />
                </div>
              ))}
            </div>
          )}

          {project.case_study && (
            <article className="rounded-3xl border border-slate-200 bg-surface-light p-7 sm:p-10">
              <h2 className="font-display text-2xl font-bold text-navy-950">
                Case Study
              </h2>
              <div className="mt-4 whitespace-pre-wrap text-sm leading-relaxed text-slate-700 sm:text-base">
                {project.case_study}
              </div>
            </article>
          )}
        </div>
      </section>
    </>
  );
}

export default function PortfolioViewPage() {
  return (
    <Suspense
      fallback={
        <section className="mx-auto max-w-5xl px-4 pb-24 pt-36 sm:px-6 lg:px-8">
          <div className="h-96 animate-pulse rounded-3xl bg-slate-100" />
        </section>
      }
    >
      <PortfolioDetailInner />
    </Suspense>
  );
}
