// Cloudflare Pages Function for dynamic admin lead URLs: /admin/leads/<id>
// Rewrites runtime UUID URLs to /admin/leads/view/index.html with HTTP 200
// while keeping strict noindex + no-store headers on admin routes.

interface PagesEnv {
  ASSETS: { fetch(request: Request | string): Promise<Response> };
}

interface PagesContext {
  request: Request;
  env: PagesEnv;
  params: { id?: string };
}

export async function onRequestGet(context: PagesContext): Promise<Response> {
  const { request, env, params } = context;
  const id = (params.id ?? "").trim();

  if (!id || id === "view") {
    return env.ASSETS.fetch(request);
  }

  const assetRes = await env.ASSETS.fetch(request);
  if (assetRes.status !== 404) {
    return assetRes;
  }

  const shellUrl = new URL("/admin/leads/view/index.html", request.url);
  const shellRes = await env.ASSETS.fetch(new Request(shellUrl.toString()));
  return new Response(shellRes.body, {
    status: 200,
    headers: {
      "Content-Type": "text/html; charset=utf-8",
      "Cache-Control": "no-store",
      "X-Robots-Tag": "noindex, nofollow",
    },
  });
}
