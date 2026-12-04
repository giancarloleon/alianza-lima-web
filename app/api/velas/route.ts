import { createClient } from '@supabase/supabase-js';

// Contador compartido de velas del homenaje a los Potrillos (/fokker).
// GET  → { total }
// POST → registra una vela y devuelve { total }
// Requiere la tabla `velas` en Supabase (SQL en README). Si no existe,
// responde 503 y la página funciona solo en modo local.

function cliente() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const clave = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  if (!url || !clave) return null;
  return createClient(url, clave, { auth: { persistSession: false } });
}

async function contar(sb: NonNullable<ReturnType<typeof cliente>>) {
  // Sin head:true: así una tabla inexistente devuelve error en vez de count 0.
  const { count, error } = await sb.from('velas').select('id', { count: 'exact' }).limit(1);
  if (error) throw error;
  return count ?? 0;
}

export async function GET() {
  const sb = cliente();
  if (!sb) return Response.json({ error: 'Supabase no configurado' }, { status: 503 });
  try {
    return Response.json({ total: await contar(sb) });
  } catch (e) {
    console.error('[api/velas GET]', e);
    return Response.json({ error: 'Contador no disponible' }, { status: 503 });
  }
}

export async function POST() {
  const sb = cliente();
  if (!sb) return Response.json({ error: 'Supabase no configurado' }, { status: 503 });
  try {
    const { error } = await sb.from('velas').insert({});
    if (error) throw error;
    return Response.json({ total: await contar(sb) });
  } catch (e) {
    console.error('[api/velas POST]', e);
    return Response.json({ error: 'Contador no disponible' }, { status: 503 });
  }
}
