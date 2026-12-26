import { Stack, useRouter } from 'expo-router'
import { useCallback, useEffect, useState } from 'react'
import { ActivityIndicator, FlatList, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native'
import { DigimonCard } from '../components/DigimonCard'
import { SearchBar } from '../components/SearchBar'
import { Button, Chip, ErrorState, LoadingState, MessageState } from '../components/ui'
import { fetchDigimonPage } from '../services/digimonApi'
import { isInTeam, useTeamStore } from '../store/teamStore'
import { colors } from '../theme/colors'
import type { DigimonSummary, PageInfo } from '../types'
import { ATTRIBUTES, attributeLabel, LEVELS, levelLabel, pluralize } from '../utils/digimon'

export default function DexScreen() {
  const router = useRouter()
  const team = useTeamStore((s) => s.team)
  const toggleMember = useTeamStore((s) => s.toggleMember)

  const [input, setInput] = useState('')
  const [name, setName] = useState('')
  const [level, setLevel] = useState<string | null>(null)
  const [attribute, setAttribute] = useState<string | null>(null)

  const [items, setItems] = useState<DigimonSummary[]>([])
  const [page, setPage] = useState<PageInfo | null>(null)
  const [loading, setLoading] = useState(true)
  const [loadingMore, setLoadingMore] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [notice, setNotice] = useState<string | null>(null)
  const [reloadTick, setReloadTick] = useState(0)

  // Busca com pequeno atraso para não disparar uma requisição a cada tecla.
  useEffect(() => {
    const timer = setTimeout(() => setName(input), 350)
    return () => clearTimeout(timer)
  }, [input])

  useEffect(() => {
    let active = true
    const run = async () => {
      setLoading(true)
      setError(null)
      try {
        const result = await fetchDigimonPage({ name, level, attribute }, 0)
        if (!active) return
        setItems(result.items)
        setPage(result.page)
      } catch (err) {
        if (active) setError(err instanceof Error ? err.message : 'Erro inesperado.')
      } finally {
        if (active) setLoading(false)
      }
    }
    void run()
    return () => {
      active = false
    }
  }, [name, level, attribute, reloadTick])

  const loadMore = useCallback(async () => {
    if (!page?.hasNext || loadingMore || loading) return
    setLoadingMore(true)
    try {
      const result = await fetchDigimonPage({ name, level, attribute }, page.currentPage + 1)
      setItems((prev) => {
        const seen = new Set(prev.map((d) => d.id))
        return [...prev, ...result.items.filter((d) => !seen.has(d.id))]
      })
      setPage(result.page)
    } catch (err) {
      setNotice(err instanceof Error ? err.message : 'Erro ao carregar mais.')
    } finally {
      setLoadingMore(false)
    }
  }, [page, loadingMore, loading, name, level, attribute])

  const toggle = (item: DigimonSummary) => {
    const ok = toggleMember(item)
    setNotice(ok ? null : 'Seu time já tem 6 Digimons. Remova um para adicionar outro.')
  }

  const hasFilters = !!name || !!level || !!attribute

  return (
    <View style={styles.screen}>
      <Stack.Screen
        options={{
          headerRight: () => (
            <Pressable onPress={() => router.push('/team')} accessibilityRole="button" accessibilityLabel="Abrir meu time" hitSlop={8}>
              <Text style={styles.headerAction}>⭐ {team.length}/6</Text>
            </Pressable>
          ),
        }}
      />
      <View style={styles.controls}>
        <SearchBar value={input} onChangeText={setInput} placeholder="Buscar Digimon pelo nome…" />
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.chips}>
          <Chip label="Todos os níveis" selected={level === null} onPress={() => setLevel(null)} />
          {LEVELS.map((l) => (
            <Chip key={l} label={levelLabel(l)} selected={level === l} onPress={() => setLevel(level === l ? null : l)} />
          ))}
        </ScrollView>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.chips}>
          <Chip label="Todos os atributos" selected={attribute === null} onPress={() => setAttribute(null)} />
          {ATTRIBUTES.map((a) => (
            <Chip key={a} label={attributeLabel(a)} selected={attribute === a} onPress={() => setAttribute(attribute === a ? null : a)} />
          ))}
        </ScrollView>
        {notice ? (
          <Text style={styles.notice} accessibilityRole="alert">
            {notice}
          </Text>
        ) : null}
      </View>

      {loading ? (
        <LoadingState label="Carregando Digimons…" />
      ) : error ? (
        <ErrorState message={error} onRetry={() => setReloadTick((t) => t + 1)} />
      ) : (
        <FlatList
          data={items}
          keyExtractor={(d) => String(d.id)}
          numColumns={2}
          columnWrapperStyle={styles.row}
          contentContainerStyle={styles.list}
          keyboardShouldPersistTaps="handled"
          onEndReached={loadMore}
          onEndReachedThreshold={0.4}
          ListHeaderComponent={
            items.length > 0 && page ? (
              <Text style={styles.count}>
                {pluralize(page.totalElements, 'Digimon encontrado', 'Digimons encontrados')} · mostrando {items.length}
              </Text>
            ) : undefined
          }
          ListEmptyComponent={
            <MessageState
              emoji="🥚"
              title="Nenhum Digimon encontrado"
              hint={hasFilters ? 'Tente outro nome ou remova os filtros.' : 'A Digimon API não retornou resultados.'}
              actionLabel={hasFilters ? 'Limpar busca e filtros' : undefined}
              onAction={
                hasFilters
                  ? () => {
                      setInput('')
                      setName('')
                      setLevel(null)
                      setAttribute(null)
                    }
                  : undefined
              }
            />
          }
          ListFooterComponent={
            loadingMore ? (
              <ActivityIndicator color={colors.primary} style={{ marginVertical: 16 }} accessibilityLabel="Carregando mais" />
            ) : page?.hasNext ? (
              <Button label="Carregar mais" variant="secondary" onPress={loadMore} style={{ marginTop: 14 }} />
            ) : items.length > 0 ? (
              <Text style={styles.end}>Você chegou ao fim da lista.</Text>
            ) : undefined
          }
          renderItem={({ item }) => (
            <DigimonCard
              item={item}
              inTeam={isInTeam(team, item.id)}
              onPress={() => router.push({ pathname: '/digimon/[id]', params: { id: String(item.id) } })}
              onToggleTeam={() => toggle(item)}
            />
          )}
        />
      )}
    </View>
  )
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.background },
  controls: { padding: 16, paddingBottom: 8, gap: 10 },
  chips: { flexDirection: 'row', gap: 8, paddingRight: 16 },
  headerAction: { color: colors.text, fontSize: 15, fontWeight: '800' },
  notice: { color: colors.accent, fontSize: 13, fontWeight: '600' },
  list: { padding: 16, paddingTop: 4, paddingBottom: 40, gap: 12 },
  row: { gap: 12 },
  count: { color: colors.textMuted, fontSize: 13, marginBottom: 2 },
  end: { color: colors.textMuted, fontSize: 13, textAlign: 'center', marginTop: 16 },
})
