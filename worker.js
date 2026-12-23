const notFound = (html, status = 404) =>
  new Response(html, { status, headers: { "content-type": "text/html; charset=utf-8", "cache-control": "no-store" } });

export default {
  async fetch(request, env, ctx) {
    const url = new URL(request.url);
    if (url.hostname === "www.onewayeg.com") {
      url.hostname = "onewayeg.com";
      return Response.redirect(url.toString(), 301);
    }
    // Share cards (og:image) are pre-generated into KV (namespace oneway-cards, see
    // gen-cards.mjs); the worker only reads the stored jpeg and never renders at request time.
    const share = url.pathname.match(/^\/share\/(ar|en)\/([A-Za-z0-9_-]+)\.jpg$/);
    if (share && env.CARDS) {
      const card = await env.CARDS.get(share[1] + '/' + share[2] + '.jpg', 'arrayBuffer');
      if (card) {
        return new Response(card, {
          headers: { 'content-type': 'image/jpeg', 'cache-control': 'public, max-age=604800' },
        });
      }
    }
    if (!env.ASSETS) return notFound("<!doctype html><title>Not found</title><h1>Page not found</h1>");

    let res;
    try {
      res = await env.ASSETS.fetch(request);
    } catch (e) {
      return notFound("<!doctype html><title>Not found</title><h1>Page not found</h1>");
    }
    if (res.status !== 404) return res;

    // Language-aware 404 page: /en/... gets the English one.
    const nfPath = url.pathname.startsWith("/en/") ? "/en/404.html" : "/404.html";
    try {
      const nf = await env.ASSETS.fetch(new Request(new URL(nfPath, url), { headers: request.headers, method: "GET" }));
      if (nf.ok) return notFound(await nf.text());
    } catch (e) {}
    return notFound("<!doctype html><title>Not found</title><h1>Page not found</h1>");
  },
};
