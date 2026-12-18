import { Redirect } from 'expo-router'
import { useAuth } from '@/providers/AuthProvider'
import { LoadingView } from '@/components/common/StateViews'

export default function IndexGate() {
  const { session, loading } = useAuth()

  if (loading) {
    return <LoadingView message="Restoring your CareerOS session..." />
  }

  if (session) {
    return <Redirect href="/(tabs)" />
  }

  return <Redirect href="/(auth)/login" />
}
