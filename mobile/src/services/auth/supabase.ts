import { Platform } from 'react-native'
import * as SecureStore from 'expo-secure-store'
import { createClient, type SupabaseClient } from '@supabase/supabase-js'
import { isSupabaseConfigured, mobileEnv } from '@/constants/env'

const secureStoreAdapter = {
  getItem: async (key: string): Promise<string | null> => {
    if (Platform.OS === 'web') {
      try {
        return typeof localStorage !== 'undefined' ? localStorage.getItem(key) : null
      } catch {
        return null
      }
    }
    try {
      return await SecureStore.getItemAsync(key)
    } catch {
      return null
    }
  },
  setItem: async (key: string, value: string): Promise<void> => {
    if (Platform.OS === 'web') {
      try {
        localStorage.setItem(key, value)
      } catch {
        // Ignore restricted storage errors on web preview
      }
      return
    }
    await SecureStore.setItemAsync(key, value)
  },
  removeItem: async (key: string): Promise<void> => {
    if (Platform.OS === 'web') {
      try {
        localStorage.removeItem(key)
      } catch {
        // Ignore restricted storage errors on web preview
      }
      return
    }
    await SecureStore.deleteItemAsync(key)
  },
}

let cachedClient: SupabaseClient | null = null

export function getSupabaseMobileClient(): SupabaseClient | null {
  if (!isSupabaseConfigured) return null
  if (!cachedClient) {
    cachedClient = createClient(mobileEnv.supabaseUrl, mobileEnv.supabasePublishableKey, {
      auth: {
        storage: secureStoreAdapter,
        autoRefreshToken: true,
        persistSession: true,
        detectSessionInUrl: false,
      },
    })
  }
  return cachedClient
}
