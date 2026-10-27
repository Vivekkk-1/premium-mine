const enc = new TextEncoder();
const b64 = bytes => btoa(String.fromCharCode(...new Uint8Array(bytes))).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,'');
const unb64 = value => Uint8Array.from(atob(value.replace(/-/g,'+').replace(/_/g,'/') + '='.repeat((4-value.length%4)%4)), c => c.charCodeAt(0));
async function sign(payload, secret) {
  const key = await crypto.subtle.importKey('raw', enc.encode(secret), {name:'HMAC',hash:'SHA-256'}, false, ['sign']);
  return b64(await crypto.subtle.sign('HMAC', key, enc.encode(payload)));
}
export async function makeSession(secret) {
  const payload = b64(enc.encode(JSON.stringify({exp: Math.floor(Date.now()/1000)+12*60*60})));
  return `${payload}.${await sign(payload, secret)}`;
}
export async function requireAdmin(request, env) {
  if (!env.BLOG_ADMIN_SECRET) return false;
  const token = (request.headers.get('authorization') || '').replace(/^Bearer\s+/i, '');
  const [payload, signature] = token.split('.'); if (!payload || !signature) return false;
  if (await sign(payload, env.BLOG_ADMIN_SECRET) !== signature) return false;
  try { return JSON.parse(new TextDecoder().decode(unb64(payload))).exp > Date.now()/1000; } catch { return false; }
}
export function sameOrigin(request) {
  const origin = request.headers.get('origin');
  return !origin || new URL(origin).host === new URL(request.url).host;
}
export function safeSlug(value) {
  return String(value || '').normalize('NFKD').toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'').slice(0,90);
}
