// Cloudflare Pages Function for dynamic marketplace product URLs: /marketplace/<slug>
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

  if (!slug || slug === "view") {
    return env.ASSETS.fetch(request);
  }

  const assetRes = await env.ASSETS.fetch(request);
  if (assetRes.status !== 404) {
    return assetRes;
  }

  const shellUrl = new URL("/marketplace/view/index.html", request.url);
  const shellRes = await env.ASSETS.fetch(new Request(shellUrl.toString()));
  return new Response(shellRes.body, {
    status: 200,
    headers: {
      "Content-Type": "text/html; charset=utf-8",
      "Cache-Control": "public, max-age=60, stale-while-revalidate=600",
    },
  });
}
