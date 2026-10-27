import { SITE_URL, esc } from './_lib/render.js';
export async function onRequestGet({env}) {
  const {results=[]} = await env.BLOG_DB.prepare("SELECT slug,updated_at FROM posts WHERE status='published' ORDER BY published_at DESC").all();
  const urls = [`<url><loc>${SITE_URL}/</loc></url>`,`<url><loc>${SITE_URL}/blog/</loc></url>`,...results.map(p=>`<url><loc>${SITE_URL}/blog/${encodeURIComponent(p.slug)}</loc><lastmod>${esc(new Date(p.updated_at).toISOString().slice(0,10))}</lastmod></url>`)].join('');
  return new Response(`<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${urls}</urlset>`,{headers:{'content-type':'application/xml; charset=utf-8','cache-control':'public, max-age=300'}});
}
