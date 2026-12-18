export const mobileEnv = {
  apiBaseUrl: (process.env.EXPO_PUBLIC_API_BASE_URL ?? 'http://10.0.2.2:3001').replace(/\/+$/, ''),
  supabaseUrl: process.env.EXPO_PUBLIC_SUPABASE_URL ?? '',
  supabasePublishableKey: process.env.EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY ?? '',
} as const

export const isSupabaseConfigured = Boolean(
  mobileEnv.supabaseUrl && mobileEnv.supabasePublishableKey,
)
