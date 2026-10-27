import { json } from '../../../_lib/render.js';
import { requireAdmin, sameOrigin, safeSlug } from '../../../_lib/auth.js';
export async function onRequestPut({request, env, params}) {
  if (!await requireAdmin(request, env) || !sameOrigin(request)) return json({error:'Unauthorized'},401);
  try {
    const input = await request.json();
    const title = String(input.title || '').trim().slice(0,160), slug = safeSlug(input.slug || title);
    const excerpt = String(input.excerpt || '').trim().slice(0,320), content = String(input.content || '').trim().slice(0,60000);
    const tags = [...new Set((Array.isArray(input.tags)?input.tags:String(input.tags||'').split(',')).map(t=>String(t).trim().slice(0,35)).filter(Boolean))].slice(0,8);
    const status = input.status === 'published' ? 'published' : 'draft';
    if(!title||!slug||!content) return json({error:'Title, slug, and article content are required.'},400);
    const current = await env.BLOG_DB.prepare('SELECT published_at FROM posts WHERE id=?').bind(params.id).first();
    if(!current) return json({error:'Post not found'},404);
    const now = new Date().toISOString();
    const publishedAt = status==='published' ? (current.published_at || now) : null;
    await env.BLOG_DB.prepare('UPDATE posts SET slug=?,title=?,excerpt=?,content=?,tags=?,status=?,updated_at=?,published_at=? WHERE id=?').bind(slug,title,excerpt,content,JSON.stringify(tags),status,now,publishedAt,params.id).run();
    return json({ok:true});
  } catch(e) { return json({error:e.message.includes('UNIQUE')?'That URL slug is already in use.':e.message},400); }
}
export async function onRequestDelete({request, env, params}) {
  if(!await requireAdmin(request,env)||!sameOrigin(request)) return json({error:'Unauthorized'},401);
  await env.BLOG_DB.prepare('DELETE FROM posts WHERE id=?').bind(params.id).run();
  return json({ok:true});
}
