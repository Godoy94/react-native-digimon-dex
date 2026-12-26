import { useRouter } from 'expo-router'
import { FlatList, Image, Pressable, StyleSheet, Text, View } from 'react-native'
import { Button, Card, LoadingState, MessageState } from '../components/ui'
import { useHydrated } from '../hooks/useHydrated'
import { useTeamStore } from '../store/teamStore'
import { colors } from '../theme/colors'
import { formatId, MAX_TEAM } from '../utils/digimon'

export default function TeamScreen() {
  const router = useRouter()
  const hydrated = useHydrated(useTeamStore)
  const team = useTeamStore((s) => s.team)
  const removeMember = useTeamStore((s) => s.removeMember)
  const clearTeam = useTeamStore((s) => s.clearTeam)

  if (!hydrated) {
    return (
      <View style={styles.screen}>
        <LoadingState label="Carregando time…" />
      </View>
    )
  }

  return (
    <FlatList
      style={styles.screen}
      contentContainerStyle={styles.content}
      data={team}
      keyExtractor={(m) => String(m.id)}
      numColumns={2}
      columnWrapperStyle={{ gap: 12 }}
      ItemSeparatorComponent={() => <View style={{ height: 12 }} />}
      ListHeaderComponent={
        <Card style={styles.header}>
          <Text style={styles.headerTitle}>
            Time favorito · {team.length}/{MAX_TEAM}
          </Text>
          <View style={styles.slots}>
            {Array.from({ length: MAX_TEAM }, (_, i) => (
              <View key={i} style={[styles.slot, i < team.length && { backgroundColor: colors.accent }]} />
            ))}
          </View>
          <Text style={styles.muted}>Monte um time com até {MAX_TEAM} Digimons. Ele fica salvo no aparelho.</Text>
        </Card>
      }
      ListEmptyComponent={
        <MessageState
          emoji="⭐"
          title="Seu time está vazio"
          hint="Toque na estrela de um Digimon na Digidex para adicioná-lo."
          actionLabel="Explorar a Digidex"
          onAction={() => router.replace('/')}
        />
      }
      ListFooterComponent={team.length > 0 ? <Button label="Limpar time" variant="ghost" onPress={clearTeam} style={{ marginTop: 14 }} /> : undefined}
      renderItem={({ item }) => (
        <View style={styles.card}>
          <Pressable
            onPress={() => router.push({ pathname: '/digimon/[id]', params: { id: String(item.id) } })}
            accessibilityRole="button"
            accessibilityLabel={`Ver ficha de ${item.name}`}
            style={styles.cardMain}
          >
            {item.image ? <Image source={{ uri: item.image }} style={styles.image} resizeMode="contain" /> : <Text style={{ fontSize: 40 }}>🥚</Text>}
            <Text style={styles.id}>{formatId(item.id)}</Text>
            <Text style={styles.name} numberOfLines={2}>
              {item.name}
            </Text>
          </Pressable>
          <Pressable onPress={() => removeMember(item.id)} accessibilityRole="button" accessibilityLabel={`Remover ${item.name} do time`} style={styles.remove}>
            <Text style={styles.removeText}>Remover</Text>
          </Pressable>
        </View>
      )}
    />
  )
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.background },
  content: { padding: 16, paddingBottom: 40 },
  header: { gap: 8, marginBottom: 14 },
  headerTitle: { color: colors.text, fontSize: 18, fontWeight: '900' },
  slots: { flexDirection: 'row', gap: 6 },
  slot: { flex: 1, height: 8, borderRadius: 999, backgroundColor: colors.surfaceAlt },
  muted: { color: colors.textMuted, fontSize: 13 },
  card: { flex: 1, backgroundColor: colors.surface, borderRadius: 18, borderWidth: 1, borderColor: colors.border, overflow: 'hidden' },
  cardMain: { alignItems: 'center', padding: 12, gap: 4 },
  image: { width: 110, height: 110 },
  id: { color: colors.primary, fontSize: 12, fontWeight: '800' },
  name: { color: colors.text, fontSize: 15, fontWeight: '800', textAlign: 'center' },
  remove: { borderTopWidth: 1, borderTopColor: colors.border, paddingVertical: 10, alignItems: 'center' },
  removeText: { color: colors.danger, fontWeight: '700', fontSize: 13 },
})
