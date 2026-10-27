import { SITE_URL, esc, dateLabel, markdown, layout, html } from '../_lib/render.js';
export async function onRequestGet({env, params}) {
  const slug = String(params.slug || '');
  const post = await env.BLOG_DB.prepare("SELECT * FROM posts WHERE slug=? AND status='published'").bind(slug).first();
  if (!post) return html('<!doctype html><title>Article not found</title><h1>Article not found</h1><p><a href="/blog/">Back to blog</a></p>',404);
  const canonical = `${SITE_URL}/blog/${encodeURIComponent(post.slug)}`;
  let tags = []; try { tags = JSON.parse(post.tags || '[]'); } catch {}
  const body = `<article class="blog-article"><a class="blog-back" href="/blog/">← All articles</a><header><p class="blog-meta">${dateLabel(post.published_at)}${tags.length ? ` <span>·</span> ${tags.map(esc).join(' · ')}` : ''}</p><h1>${esc(post.title)}</h1>${post.excerpt ? `<p class="blog-deck">${esc(post.excerpt)}</p>` : ''}</header><div class="article-content">${markdown(post.content)}</div><p class="blog-cta">Have a data question? <a href="/#contact">Let’s talk <span aria-hidden="true">↗</span></a></p></article>`;
  const schema = JSON.stringify({'@context':'https://schema.org','@type':'BlogPosting','headline':post.title,'description':post.excerpt,'datePublished':post.published_at,'dateModified':post.updated_at,'author':{'@type':'Person','name':'Vivek Dubey','url':SITE_URL},'mainEntityOfPage':canonical,'url':canonical}).replace(/</g,'\\u003c');
  return html(layout(`${post.title} | Vivek Dubey`, post.excerpt || `${post.title} — practical data analytics insights by Vivek Dubey, Data Analyst in Kandivali, Mumbai.`, body, canonical, schema));
}
