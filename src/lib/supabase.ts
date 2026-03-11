import { createClient } from '@supabase/supabase-js'

// 动态创建客户端，避免构建时环境变量缺失导致错误
function getSupabaseClient() {
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL
  const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY

  if (!supabaseUrl || !supabaseAnonKey) {
    // 构建时返回一个 mock 客户端，避免报错
    if (typeof window === 'undefined') {
      return null as any
    }
    throw new Error('Supabase URL and Anon Key are required')
  }

  return createClient(supabaseUrl, supabaseAnonKey)
}

export const supabase = getSupabaseClient()

export type UserProfile = {
  id: string
  email: string
  username: string | null
  avatar_url: string | null
  created_at: string
}
