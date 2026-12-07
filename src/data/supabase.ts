import { createClient } from '@supabase/supabase-js'

// Só a chave pública (anon). Nunca a service_role: ela não entra no código do app.
// Sem as variáveis o app abre mesmo assim; as chamadas falham como falta de conexão.
const url = import.meta.env.VITE_SUPABASE_URL || 'http://localhost:54321'
const chave = import.meta.env.VITE_SUPABASE_ANON_KEY || 'chave-nao-configurada'

export const supabase = createClient(url, chave)
