// Cloudflare Pages Function for dynamic portfolio URLs: /portfolio/<slug>
// Serves existing pre-rendered assets first (e.g. /portfolio/, /portfolio/view/),
// otherwise rewrites to /portfolio/view/index.html with HTTP 200 so any project
// published dynamically in Supabase loads cleanly at its clean URL.

interface PagesEnv {
  ASSETS: { fetch(request: Request | string): Promise<Response> };
}

interface PagesContext {
  request: Request;
  env: PagesEnv;
  params: { slug?: string };
}

export async function onRequestGet(context: PagesContext): Promise<Response> {
  const { request, env, params } = context;
  const slug = (params.slug ?? "").trim();

  // Pass through built static routes (e.g. /portfolio/view/) directly
  if (!slug || slug === "view") {
    return env.ASSETS.fetch(request);
  }

  const assetRes = await env.ASSETS.fetch(request);
  if (assetRes.status !== 404) {
    return assetRes;
  }

  const shellUrl = new URL("/portfolio/view/index.html", request.url);
  const shellRes = await env.ASSETS.fetch(new Request(shellUrl.toString()));
  return new Response(shellRes.body, {
    status: 200,
    headers: {
      "Content-Type": "text/html; charset=utf-8",
      "Cache-Control": "no-cache",
    },
  });
}
