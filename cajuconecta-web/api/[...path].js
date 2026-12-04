// Proxy da Vercel: o navegador fala com /api/* (mesma origem, sem CORS e sem "conteúdo misto")
// e esta função repassa para o back-end definido em API_ORIGIN.
const HOP = new Set(['host', 'connection', 'content-length', 'transfer-encoding', 'keep-alive', 'upgrade', 'x-forwarded-for', 'x-forwarded-host', 'x-forwarded-proto', 'x-vercel-id', 'x-vercel-forwarded-for', 'x-real-ip', 'forwarded']);

async function proxy(request) {
  const origin = (process.env.API_ORIGIN || '').replace(/\/+$/, '').replace(/\/api$/, '');
  if (!origin) {
    return Response.json(
      { message: 'O servidor ainda não foi configurado. Defina API_ORIGIN na Vercel.' },
      { status: 503 }
    );
  }
  const url = new URL(request.url);
  const target = origin + url.pathname + url.search;
  const headers = new Headers();
  request.headers.forEach((v, k) => {
    if (!HOP.has(k.toLowerCase())) headers.set(k, v);
  });
  const hasBody = !['GET', 'HEAD'].includes(request.method);
  try {
    const res = await fetch(target, {
      method: request.method,
      headers,
      body: hasBody ? await request.arrayBuffer() : undefined,
      redirect: 'manual',
      signal: AbortSignal.timeout(50000),
    });
    const out = new Headers(res.headers);
    ['content-encoding', 'content-length', 'transfer-encoding', 'connection'].forEach((h) => out.delete(h));
    return new Response(res.status === 204 || res.status === 304 ? null : res.body, { status: res.status, headers: out });
  } catch (e) {
    return Response.json({ message: 'Não foi possível falar com o servidor agora. Tente de novo em instantes.' }, { status: 502 });
  }
}

export const GET = proxy;
export const POST = proxy;
export const PUT = proxy;
export const PATCH = proxy;
export const DELETE = proxy;
export const OPTIONS = proxy;
export const HEAD = proxy;
