import { json } from '../../_lib/render.js';
export async function onRequestGet({env}) {
  const {results} = await env.BLOG_DB.prepare("SELECT slug,title,excerpt,tags,published_at FROM posts WHERE status='published' ORDER BY published_at DESC").all();
  return json({posts:results.map(p=>({...p,tags:JSON.parse(p.tags||'[]')}))},200);
}
