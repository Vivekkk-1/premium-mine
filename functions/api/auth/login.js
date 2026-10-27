import { json } from '../../_lib/render.js';
import { makeSession, sameOrigin } from '../../_lib/auth.js';
export async function onRequestPost({request, env}) {
  if (!sameOrigin(request)) return json({error:'Invalid origin'}, 403);
  if (!env.BLOG_ADMIN_SECRET) return json({error:'Admin secret is not configured'}, 503);
  let input; try { input = await request.json(); } catch { return json({error:'Invalid request'}, 400); }
  const a = new TextEncoder().encode(String(input.password || ''));
  const b = new TextEncoder().encode(env.BLOG_ADMIN_SECRET);
  let diff = a.length ^ b.length; for(let i=0;i<Math.max(a.length,b.length);i++) diff |= (a[i]||0) ^ (b[i]||0);
  if (diff !== 0) return json({error:'Password did not match'}, 401);
  return json({token: await makeSession(env.BLOG_ADMIN_SECRET)});
}
