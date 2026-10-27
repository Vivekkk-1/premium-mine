export const SITE_URL = 'https://www.vivekdube.in';
export const esc = (value = '') => String(value).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
export const dateLabel = value => value ? new Intl.DateTimeFormat('en-IN', { dateStyle: 'long', timeZone: 'Asia/Kolkata' }).format(new Date(value)) : '';
export function markdown(source = '') {
  const inline = value => esc(value)
    .replace(/`([^`]+)`/g, '<code>$1</code>')
    .replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>')
    .replace(/\*([^*]+)\*/g, '<em>$1</em>')
    .replace(/\[([^\]]+)\]\((https?:\/\/[^\s)]+)\)/g, '<a href="$2" target="_blank" rel="noopener noreferrer">$1</a>');
  const blocks = String(source).replace(/\r/g, '').split(/\n\s*\n/);
  return blocks.map(block => {
    const text = block.trim(); if (!text) return '';
    const heading = text.match(/^(#{1,3})\s+(.+)$/);
    if (heading) return `<h${heading[1].length + 1}>${inline(heading[2])}</h${heading[1].length + 1}>`;
    if (/^[-*]\s/m.test(text)) return `<ul>${text.split('\n').filter(x => /^[-*]\s/.test(x)).map(x => `<li>${inline(x.replace(/^[-*]\s+/, ''))}</li>`).join('')}</ul>`;
    if (/^>\s?/.test(text)) return `<blockquote>${inline(text.replace(/^>\s?/gm, ''))}</blockquote>`;
    return `<p>${inline(text).replace(/\n/g, '<br>')}</p>`;
  }).join('\n');
}
export function layout(title, description, body, canonical, jsonLd = '') {
  return `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="theme-color" content="#f4f6f2"><meta name="description" content="${esc(description)}"><meta name="robots" content="index,follow"><link rel="canonical" href="${esc(canonical)}"><meta property="og:type" content="article"><meta property="og:title" content="${esc(title)}"><meta property="og:description" content="${esc(description)}"><meta property="og:url" content="${esc(canonical)}"><title>${esc(title)}</title><link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin><link href="https://fonts.googleapis.com/css2?family=DM+Mono:wght@400;500&family=DM+Sans:wght@400;500;600;700&family=Manrope:wght@400;500;600;700;800&display=swap" rel="stylesheet"><link rel="icon" type="image/svg+xml" href="/logo.svg"><link rel="stylesheet" href="/styles.css"><link rel="stylesheet" href="/visuals.css"><link rel="stylesheet" href="/blog.css">${jsonLd ? `<script type="application/ld+json">${jsonLd}</script>` : ''}</head><body><header class="topbar blog-topbar"><a class="wordmark" href="/"><span class="brand-mark"><img src="/logo.svg" alt=""></span><span class="wordmark-copy"><span class="wordmark-name">Vivek Dubey<span class="wordmark-dot">.</span></span><small class="wordmark-role">DATA ANALYST</small></span></a><nav class="nav" aria-label="Main navigation"><a href="/#work"><span>Work</span></a><a href="/#about"><span>About</span></a><a href="/blog/"><span>Blog</span></a></nav><a class="nav-contact" href="mailto:vivekdubey5960@gmail.com">Let’s talk <span class="arrow-icon arrow-up" aria-hidden="true">↗</span></a></header><main class="blog-main">${body}</main><footer class="blog-footer"><span>© ${new Date().getFullYear()} Vivek Dubey</span><a href="/">Back to portfolio <span aria-hidden="true">↗</span></a></footer></body></html>`;
}
export const html = (body, status = 200) => new Response(body, {status, headers:{'content-type':'text/html; charset=utf-8','x-content-type-options':'nosniff','referrer-policy':'strict-origin-when-cross-origin'}});
export const json = (data, status = 200) => new Response(JSON.stringify(data), {status, headers:{'content-type':'application/json; charset=utf-8','cache-control':'no-store','x-content-type-options':'nosniff'}});
