/// <reference lib="deno.ns" />

import { createClient } from 'npm:@supabase/supabase-js@2'

const json = (body: Record<string, unknown>, status = 200) =>
  new Response(JSON.stringify(body), {
    status,
    headers: { 'Content-Type': 'application/json; charset=utf-8' },
  })

Deno.serve(async (request: Request) => {
  if (request.method !== 'POST') {
    return json({ ok: false, error: 'Método não permitido' }, 405)
  }

  const secret = request.headers.get('x-keep-alive-secret')
  const expectedSecret = Deno.env.get('KEEP_ALIVE_SECRET')

  if (!secret || !expectedSecret || secret !== expectedSecret) {
    return json({ ok: false, error: 'Não autorizado' }, 401)
  }

  const supabaseUrl = Deno.env.get('SUPABASE_URL')
  const serviceRoleKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')

  if (!supabaseUrl || !serviceRoleKey) {
    return json({ ok: false, error: 'Configuração do Supabase ausente' }, 500)
  }

  try {
    const supabase = createClient(supabaseUrl, serviceRoleKey, {
      auth: { autoRefreshToken: false, persistSession: false },
    })
    const { error } = await supabase.from('chamados').select('id').limit(1)

    if (error) {
      return json({ ok: false, error: error.message }, 500)
    }

    return json({ ok: true })
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Erro inesperado'
    return json({ ok: false, error: message }, 500)
  }
})
