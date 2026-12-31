"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { ArrowRight, ArrowUpRight, FolderOpen, Layers } from "lucide-react";
import { getSupabaseBrowserClient, isSupabaseConfigured } from "@/lib/supabase/client";
import type { ProjectRow } from "@/types/database";

export function PortfolioShowcase({
  limit,
  showFilters = true,
}: {
  limit?: number;
  showFilters?: boolean;
}) {
  const [projects, setProjects] = useState<ProjectRow[]>([]);
  const [loading, setLoading] = useState<boolean>(() => isSupabaseConfigured());
  const [activeCategory, setActiveCategory] = useState("All");

  useEffect(() => {
    let active = true;
    const supabase = getSupabaseBrowserClient();
    if (!supabase) {
      return;
    }

    supabase
      .from("projects")
      .select(
        "id, title, slug, category, description, technologies, image_urls, project_url, case_study, published, created_at, updated_at",
      )
      .eq("published", true)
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

  const categories = useMemo(() => {
    const set = new Set<string>(["All"]);
    for (const p of projects) set.add(p.category);
    return Array.from(set);
  }, [projects]);

  const filtered = useMemo(() => {
    const list =
      activeCategory === "All"
        ? projects
        : projects.filter((p) => p.category === activeCategory);
    return limit ? list.slice(0, limit) : list;
  }, [projects, activeCategory, limit]);

  if (loading) {
    return (
      <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
        {[1, 2, 3].map((i) => (
          <div
            key={i}
            className="h-72 animate-pulse rounded-2xl border border-slate-200 bg-slate-100"
          />
        ))}
      </div>
    );
  }

  if (projects.length === 0) {
    return (
      <div className="rounded-3xl border border-dashed border-slate-300 bg-surface-light p-8 sm:p-12">
        <div className="mx-auto max-w-2xl text-center">
          <span className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-navy-950 text-cyan-accent">
            <FolderOpen className="h-6 w-6" aria-hidden="true" />
          </span>
          <h3 className="mt-5 font-display text-xl font-bold text-navy-950 sm:text-2xl">
            Verified client case studies will appear here
          </h3>
          <p className="mt-3 text-sm leading-relaxed text-slate-600">
            VYOM Websolutions publishes only genuine, authorized project builds
            and real screenshots — never fabricated mockups or invented metrics.
            {isSupabaseConfigured()
              ? " Authorized projects added and published in the Admin Portal appear here automatically."
              : " Connect Supabase and publish projects via Admin → Projects to populate this showcase."}
          </p>
          <div className="mt-7 grid grid-cols-1 gap-3 text-left sm:grid-cols-3">
            {[
              { label: "Web & SaaS Platforms", note: "Fast, accessible, edge-ready builds" },
              { label: "AI & Automation", note: "Grounded bots & workflow pipelines" },
              { label: "E-commerce Systems", note: "Catalog, cart & order readiness" },
            ].map((item) => (
              <div
                key={item.label}
                className="rounded-2xl border border-slate-200 bg-white p-4"
              >
                <Layers className="h-4 w-4 text-electric-600" aria-hidden="true" />
                <p className="mt-2 font-display text-sm font-semibold text-navy-950">
                  {item.label}
                </p>
                <p className="mt-1 text-xs text-slate-500">{item.note}</p>
              </div>
            ))}
          </div>
          <div className="mt-8 flex flex-wrap justify-center gap-3">
            <Link
              href="/contact"
              className="inline-flex items-center gap-2 rounded-xl bg-navy-950 px-5 py-2.5 text-sm font-semibold text-white hover:bg-navy-900 focus-ring"
            >
              <span>Discuss Your Project</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
            <Link
              href="/products/businessos"
              className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-5 py-2.5 text-sm font-semibold text-navy-950 hover:bg-slate-50 focus-ring"
            >
              <span>Explore BusinessOS</span>
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div>
      {showFilters && categories.length > 2 && (
        <div className="mb-8 flex flex-wrap gap-2">
          {categories.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setActiveCategory(cat)}
              className={`rounded-full px-4 py-1.5 text-xs font-semibold transition-colors focus-ring ${
                activeCategory === cat
                  ? "bg-navy-950 text-white"
                  : "border border-slate-200 bg-white text-slate-700 hover:bg-slate-50"
              }`}
            >
              {cat}
            </button>
          ))}
        </div>
      )}

      <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
        {filtered.map((project) => {
          const thumb = project.image_urls?.[0];
          return (
            <article
              key={project.id}
              className="group flex flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white transition-all hover:border-electric-600/40 hover:shadow-lg"
            >
              {thumb ? (
                <div className="relative h-48 w-full overflow-hidden bg-slate-100">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={thumb}
                    alt={`${project.title} screenshot`}
                    loading="lazy"
                    className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
                  />
                </div>
              ) : (
                <div className="flex h-48 items-center justify-center bg-navy-grid px-6 text-center">
                  <span className="font-mono text-xs uppercase tracking-widest text-cyan-accent">
                    {project.category}
                  </span>
                </div>
              )}

              <div className="flex flex-1 flex-col p-6">
                <span className="font-mono text-[11px] font-semibold uppercase tracking-wider text-electric-600">
                  {project.category}
                </span>
                <h3 className="mt-2 font-display text-xl font-bold text-navy-950">
                  {project.title}
                </h3>
                <p className="mt-2 flex-1 text-sm leading-relaxed text-slate-600">
                  {project.description}
                </p>

                {project.technologies?.length > 0 && (
                  <div className="mt-4 flex flex-wrap gap-1.5">
                    {project.technologies.slice(0, 4).map((tech) => (
                      <span
                        key={tech}
                        className="rounded-md bg-surface-light px-2 py-0.5 font-mono text-[11px] text-slate-700"
                      >
                        {tech}
                      </span>
                    ))}
                  </div>
                )}

                <div className="mt-5 flex items-center justify-between border-t border-slate-100 pt-4">
                  <Link
                    href={`/portfolio/view?slug=${encodeURIComponent(project.slug)}`}
                    className="inline-flex items-center gap-1.5 text-sm font-semibold text-electric-600 hover:text-blue-700 focus-ring rounded"
                  >
                    <span>Read case study</span>
                    <ArrowRight className="h-4 w-4" aria-hidden="true" />
                  </Link>
                  {project.project_url && (
                    <a
                      href={project.project_url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 text-xs font-medium text-slate-500 hover:text-navy-950 focus-ring rounded"
                    >
                      <span>Live</span>
                      <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                    </a>
                  )}
                </div>
              </div>
            </article>
          );
        })}
      </div>
    </div>
  );
}
