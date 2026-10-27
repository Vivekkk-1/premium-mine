import { json } from '../../../_lib/render.js';
import { requireAdmin, sameOrigin, safeSlug } from '../../../_lib/auth.js';
const fields = `id, slug, title, excerpt, content, tags, status, created_at, updated_at, published_at`;
function normalize(input) {
  const title = String(input.title || '').trim().slice(0,160);
  const slug = safeSlug(input.slug || title);
  const excerpt = String(input.excerpt || '').trim().slice(0,320);
  const content = String(input.content || '').trim().slice(0,60000);
  const tags = [...new Set((Array.isArray(input.tags) ? input.tags : String(input.tags || '').split(',')).map(t => String(t).trim().slice(0,35)).filter(Boolean))].slice(0,8);
  const status = input.status === 'published' ? 'published' : 'draft';
  if (!title || !slug || !content) throw new Error('Title, slug, and article content are required.');
  return {title, slug, excerpt, content, tags:JSON.stringify(tags), status};
}
export async function onRequestGet({request, env}) {
  if (!await requireAdmin(request, env)) return json({error:'Unauthorized'},401);
  const {results} = await env.BLOG_DB.prepare(`SELECT ${fields} FROM posts ORDER BY updated_at DESC`).all();
  return json({posts:results.map(p=>({...p,tags:JSON.parse(p.tags || '[]')}))});
}
export async function onRequestPost({request, env}) {
  if (!await requireAdmin(request, env) || !sameOrigin(request)) return json({error:'Unauthorized'},401);
  try {
    const data = normalize(await request.json());
    const now = new Date().toISOString();
    await env.BLOG_DB.prepare(`INSERT INTO posts(slug,title,excerpt,content,tags,status,updated_at,published_at) VALUES(?,?,?,?,?,?,?,?)`).bind(data.slug,data.title,data.excerpt,data.content,data.tags,data.status,now,data.status==='published'?now:null).run();
    return json({ok:true});
  } catch(e) { return json({error:e.message.includes('UNIQUE')?'That URL slug is already in use.':e.message},400); }
}
