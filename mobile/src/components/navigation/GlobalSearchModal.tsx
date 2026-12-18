import { useMemo, useState } from 'react'
import { FlatList, Modal, Pressable, StyleSheet, Text, TextInput, View } from 'react-native'
import { SafeAreaView } from 'react-native-safe-area-context'
import { Ionicons } from '@expo/vector-icons'
import { useRouter } from 'expo-router'
import { useAppOverlay } from '@/providers/AppOverlayProvider'
import { useWorkspaceData } from '@/providers/QueryProvider'
import { useAppTheme } from '@/providers/ThemeProvider'
import { EmptyStateView } from '@/components/common/StateViews'
import { radii, spacing } from '@/theme/tokens'

type SearchCategory = 'All' | 'Applications' | 'Companies' | 'Contacts' | 'Tasks'

interface SearchResult {
  id: string
  category: Exclude<SearchCategory, 'All'>
  title: string
  subtitle: string
  route: string
}

const categories: SearchCategory[] = ['All', 'Applications', 'Companies', 'Contacts', 'Tasks']

export function GlobalSearchModal() {
  const { palette } = useAppTheme()
  const { searchOpen, closeSearch } = useAppOverlay()
  const { data } = useWorkspaceData()
  const [query, setQuery] = useState('')
  const [category, setCategory] = useState<SearchCategory>('All')
  const [recentQueries, setRecentQueries] = useState<string[]>([])
  const router = useRouter()

  const results = useMemo<SearchResult[]>(() => {
    const q = query.trim().toLowerCase()
    if (!q) return []

    const companyNameById = new Map(data.companies.map((c) => [c.id, c.name]))
    const items: SearchResult[] = []

    if (category === 'All' || category === 'Applications') {
      data.applications.forEach((app) => {
        const company = companyNameById.get(app.companyId) ?? ''
        if (`${app.jobTitle} ${company} ${app.status}`.toLowerCase().includes(q)) {
          items.push({
            id: `app-${app.id}`,
            category: 'Applications',
            title: app.jobTitle,
            subtitle: `${company || 'Independent'} · ${app.status === 'Saved' ? 'Wishlist' : app.status}`,
            route: `/(tabs)/applications?id=${encodeURIComponent(app.id)}`,
          })
        }
      })
    }

    if (category === 'All' || category === 'Companies') {
      data.companies.forEach((co) => {
        if (`${co.name} ${co.industry} ${co.location}`.toLowerCase().includes(q)) {
          items.push({
            id: `co-${co.id}`,
            category: 'Companies',
            title: co.name,
            subtitle: co.industry || co.location || 'Company',
            route: `/companies?id=${encodeURIComponent(co.id)}`,
          })
        }
      })
    }

    if (category === 'All' || category === 'Contacts') {
      data.contacts.forEach((ct) => {
        const company = companyNameById.get(ct.companyId) ?? ''
        if (`${ct.name} ${ct.jobTitle} ${company} ${ct.email}`.toLowerCase().includes(q)) {
          items.push({
            id: `ct-${ct.id}`,
            category: 'Contacts',
            title: ct.name,
            subtitle: `${ct.jobTitle || 'Contact'}${company ? ` · ${company}` : ''}`,
            route: `/contacts?id=${encodeURIComponent(ct.id)}`,
          })
        }
      })
    }

    if (category === 'All' || category === 'Tasks') {
      data.tasks.forEach((t) => {
        if (`${t.title} ${t.category}`.toLowerCase().includes(q)) {
          items.push({
            id: `task-${t.id}`,
            category: 'Tasks',
            title: t.title,
            subtitle: `${t.priority} priority${t.dueAt ? ` · Due ${t.dueAt}` : ''}`,
            route: '/(tabs)/tasks',
          })
        }
      })
    }

    return items.slice(0, 40)
  }, [query, category, data])

  const openResult = (item: SearchResult) => {
    const trimmed = query.trim()
    if (trimmed) {
      setRecentQueries((prev) => [trimmed, ...prev.filter((q) => q !== trimmed)].slice(0, 5))
    }
    closeSearch()
    router.push(item.route as never)
  }

  return (
    <Modal visible={searchOpen} animationType="slide" onRequestClose={closeSearch}>
      <SafeAreaView style={[styles.container, { backgroundColor: palette.page }]}>
        <View style={[styles.searchHeader, { borderBottomColor: palette.border, backgroundColor: palette.pageSecondary }]}>
          <Ionicons name="search-outline" size={18} color={palette.textSubtle} />
          <TextInput
            value={query}
            onChangeText={setQuery}
            autoFocus
            placeholder="Search applications, companies, contacts, tasks..."
            placeholderTextColor={palette.textSubtle}
            style={[styles.input, { color: palette.text }]}
          />
          <Pressable onPress={closeSearch} accessibilityLabel="Close search">
            <Text style={[styles.cancelText, { color: palette.accent }]}>Cancel</Text>
          </Pressable>
        </View>

        <View style={styles.filterRow}>
          {categories.map((cat) => {
            const active = cat === category
            return (
              <Pressable
                key={cat}
                onPress={() => setCategory(cat)}
                style={[
                  styles.chip,
                  {
                    backgroundColor: active ? palette.accent : palette.surface,
                    borderColor: active ? palette.accent : palette.border,
                  },
                ]}
              >
                <Text style={{ color: active ? '#FFFFFF' : palette.textMuted, fontSize: 12, fontWeight: '600' }}>
                  {cat}
                </Text>
              </Pressable>
            )
          })}
        </View>

        {!query.trim() ? (
          <View style={styles.recentWrap}>
            {recentQueries.length > 0 ? (
              <>
                <Text style={[styles.recentHeading, { color: palette.textSubtle }]}>RECENT SEARCHES</Text>
                {recentQueries.map((term) => (
                  <Pressable key={term} onPress={() => setQuery(term)} style={styles.recentRow}>
                    <Ionicons name="time-outline" size={16} color={palette.textMuted} />
                    <Text style={{ color: palette.text, fontSize: 14 }}>{term}</Text>
                  </Pressable>
                ))}
              </>
            ) : (
              <EmptyStateView
                icon="search-outline"
                title="Search your workspace"
                description="Find applications, target companies, contacts, and tasks across CareerOS."
              />
            )}
          </View>
        ) : (
          <FlatList
            data={results}
            keyExtractor={(item) => item.id}
            contentContainerStyle={{ padding: spacing.lg, gap: spacing.sm }}
            ListEmptyComponent={
              <EmptyStateView
                icon="folder-open-outline"
                title="No matching results"
                description="Try another keyword or switch category filters."
              />
            }
            renderItem={({ item }) => (
              <Pressable
                onPress={() => openResult(item)}
                style={({ pressed }) => [
                  styles.resultRow,
                  { backgroundColor: palette.pageSecondary, borderColor: palette.border, opacity: pressed ? 0.8 : 1 },
                ]}
              >
                <View style={{ flex: 1 }}>
                  <Text style={[styles.resultTitle, { color: palette.text }]}>{item.title}</Text>
                  <Text style={[styles.resultSub, { color: palette.textMuted }]}>{item.subtitle}</Text>
                </View>
                <Text style={[styles.resultTag, { color: palette.accent }]}>{item.category}</Text>
              </Pressable>
            )}
          />
        )}
      </SafeAreaView>
    </Modal>
  )
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  searchHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md,
    borderBottomWidth: 1,
  },
  input: {
    flex: 1,
    fontSize: 15,
    minHeight: 40,
  },
  cancelText: {
    fontSize: 14,
    fontWeight: '600',
  },
  filterRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.xs,
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md,
  },
  chip: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: radii.full,
    borderWidth: 1,
  },
  recentWrap: {
    padding: spacing.lg,
  },
  recentHeading: {
    fontSize: 11,
    fontWeight: '700',
    letterSpacing: 0.8,
    marginBottom: spacing.sm,
  },
  recentRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    paddingVertical: 10,
  },
  resultRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    padding: spacing.md,
    borderRadius: radii.md,
    borderWidth: 1,
  },
  resultTitle: { fontSize: 15, fontWeight: '600' },
  resultSub: { fontSize: 12, marginTop: 2 },
  resultTag: { fontSize: 11, fontWeight: '700' },
})
