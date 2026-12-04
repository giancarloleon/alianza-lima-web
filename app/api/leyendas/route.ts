import { createClient } from '@supabase/supabase-js';

// GET /api/leyendas → filas de la tabla `leyendas` de Supabase.
// Si faltan las variables de entorno o la consulta falla, responde con error
// y MuseoLeyendas usa el respaldo verificado de app/datos/club.ts.
// TODO(datos): confirmar el nombre de la tabla/columnas en Supabase.

export async function GET() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const clave = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  if (!url || !clave) {
    return Response.json({ error: 'Supabase no configurado' }, { status: 503 });
  }

  try {
    const supabase = createClient(url, clave, { auth: { persistSession: false } });
    const { data, error } = await supabase
      .from('leyendas')
      .select('id, nombre, posicion, descripcion, imagen_url')
      .order('id');
    if (error) throw error;
    return Response.json(data ?? []);
  } catch (e) {
    console.error('[api/leyendas]', e);
    return Response.json({ error: 'No se pudo leer la base de datos' }, { status: 502 });
  }
}
