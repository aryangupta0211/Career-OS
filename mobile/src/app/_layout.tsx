import { Stack } from 'expo-router'
import { StatusBar } from 'expo-status-bar'
import { SafeAreaProvider } from 'react-native-safe-area-context'
import { ThemeProvider, useAppTheme } from '@/providers/ThemeProvider'
import { QueryProvider } from '@/providers/QueryProvider'
import { AuthProvider } from '@/providers/AuthProvider'
import { AppOverlayProvider } from '@/providers/AppOverlayProvider'
import { ProfileDrawer } from '@/components/navigation/ProfileDrawer'
import { QuickAddSheet } from '@/components/navigation/QuickAddSheet'
import { GlobalSearchModal } from '@/components/navigation/GlobalSearchModal'

function RootNavigator() {
  const { resolvedTheme, palette } = useAppTheme()

  return (
    <>
      <StatusBar style={resolvedTheme === 'dark' ? 'light' : 'dark'} />
      <Stack
        screenOptions={{
          headerShown: false,
          contentStyle: { backgroundColor: palette.page },
          animation: 'slide_from_right',
        }}
      >
        <Stack.Screen name="index" />
        <Stack.Screen name="(auth)" />
        <Stack.Screen name="(tabs)" />
        <Stack.Screen name="companies/index" />
        <Stack.Screen name="contacts/index" />
        <Stack.Screen name="vault/index" />
        <Stack.Screen name="intelligence/index" />
        <Stack.Screen name="notifications/index" />
        <Stack.Screen name="profile/index" />
        <Stack.Screen name="settings/index" />
        <Stack.Screen name="security/index" />
        <Stack.Screen name="help/index" />
      </Stack>
      <ProfileDrawer />
      <QuickAddSheet />
      <GlobalSearchModal />
    </>
  )
}

export default function RootLayout() {
  return (
    <SafeAreaProvider>
      <ThemeProvider>
        <QueryProvider>
          <AuthProvider>
            <AppOverlayProvider>
              <RootNavigator />
            </AppOverlayProvider>
          </AuthProvider>
        </QueryProvider>
      </ThemeProvider>
    </SafeAreaProvider>
  )
}
