import { Stack, useLocalSearchParams, useRouter } from 'expo-router'
import { useState } from 'react'
import { Image, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native'
import { Button, Card, ErrorState, LoadingState } from '../../components/ui'
import { useAsync } from '../../hooks/useAsync'
import { fetchDigimonDetail } from '../../services/digimonApi'
import { isInTeam, useTeamStore } from '../../store/teamStore'
import { colors } from '../../theme/colors'
import type { Evolution } from '../../types'
import { attributeColor, attributeLabel, formatId, levelLabel, MAX_TEAM } from '../../utils/digimon'

export default function DigimonDetailScreen() {
  const router = useRouter()
  const { id } = useLocalSearchParams<{ id: string }>()
  const { data, loading, error, reload } = useAsync(() => fetchDigimonDetail(id ?? ''), [id], !!id)
  const team = useTeamStore((s) => s.team)
  const toggleMember = useTeamStore((s) => s.toggleMember)
  const [notice, setNotice] = useState<string | null>(null)

  if (loading) {
    return (
      <View style={styles.screen}>
        <LoadingState label="Carregando ficha…" />
      </View>
    )
  }

  if (error || !data) {
    return (
      <View style={styles.screen}>
        <ErrorState message={error ?? 'Digimon não encontrado.'} onRetry={reload} />
      </View>
    )
  }

  const inTeam = isInTeam(team, data.id)

  const toggle = () => {
    const ok = toggleMember({ id: data.id, name: data.name, image: data.image })
    setNotice(ok ? null : `Seu time já tem ${MAX_TEAM} Digimons. Remova um para adicionar outro.`)
  }

  return (
    <ScrollView style={styles.screen} contentContainerStyle={styles.content}>
      <Stack.Screen options={{ title: data.name }} />

      <View style={styles.hero}>
        {data.image ? (
          <Image source={{ uri: data.image }} style={styles.heroImage} resizeMode="contain" accessibilityLabel={`Imagem de ${data.name}`} />
        ) : (
          <Text style={{ fontSize: 64 }}>🥚</Text>
        )}
      </View>

      <View style={styles.titleRow}>
        <View style={{ flex: 1, gap: 4 }}>
          <Text style={styles.id}>{formatId(data.id)}</Text>
          <Text style={styles.title} accessibilityRole="header">
            {data.name}
          </Text>
          {data.releaseDate ? <Text style={styles.muted}>Lançamento: {data.releaseDate}</Text> : null}
        </View>
        <Pressable
          onPress={toggle}
          accessibilityRole="button"
          accessibilityLabel={inTeam ? `Remover ${data.name} do time` : `Adicionar ${data.name} ao time`}
          accessibilityState={{ selected: inTeam }}
          style={[styles.teamButton, inTeam && { backgroundColor: colors.accent, borderColor: colors.accent }]}
        >
          <Text style={[styles.teamButtonText, inTeam && { color: colors.onPrimary }]}>{inTeam ? '★ No time' : '☆ Time'}</Text>
        </Pressable>
      </View>
      {notice ? (
        <Text style={styles.notice} accessibilityRole="alert">
          {notice}
        </Text>
      ) : null}

      <View style={styles.tags}>
        {data.levels.map((l) => (
          <Tag key={`l-${l}`} label={`Nível: ${levelLabel(l)}`} color={colors.primary} />
        ))}
        {data.attributes.map((a) => (
          <Tag key={`a-${a}`} label={`Atributo: ${attributeLabel(a)}`} color={attributeColor(a)} />
        ))}
        {data.types.map((t) => (
          <Tag key={`t-${t}`} label={`Tipo: ${t}`} color={colors.textMuted} />
        ))}
        {data.xAntibody ? <Tag label="X-Antibody" color={colors.accent} /> : null}
      </View>

      {data.description ? (
        <Card style={{ gap: 6 }}>
          <Text style={styles.sectionTitle}>Descrição</Text>
          <Text style={styles.description}>{data.description}</Text>
        </Card>
      ) : null}

      {data.fields.length > 0 && (
        <Card style={{ gap: 8 }}>
          <Text style={styles.sectionTitle}>Campos</Text>
          <View style={styles.tags}>
            {data.fields.map((f) => (
              <Tag key={f} label={f} color={colors.accent} />
            ))}
          </View>
        </Card>
      )}

      <Card style={{ gap: 10 }}>
        <Text style={styles.sectionTitle}>Habilidades {data.skills.length > 0 ? `(${data.skills.length})` : ''}</Text>
        {data.skills.length === 0 ? (
          <Text style={styles.muted}>Nenhuma habilidade registrada.</Text>
        ) : (
          data.skills.map((s, i) => (
            <View key={`${s.name}-${i}`} style={styles.skill}>
              <Text style={styles.skillName}>
                {s.name}
                {s.translation ? <Text style={styles.muted}> · {s.translation}</Text> : null}
              </Text>
              {s.description ? <Text style={styles.skillDesc}>{s.description}</Text> : null}
            </View>
          ))
        )}
      </Card>

      <EvolutionRow title="Evolui de" items={data.priorEvolutions} empty="Sem pré-evoluções registradas." />
      <EvolutionRow title="Evolui para" items={data.nextEvolutions} empty="Sem evoluções registradas." />

      <Button label="⭐ Ver meu time" variant="ghost" onPress={() => router.push('/team')} />
    </ScrollView>
  )
}

function Tag({ label, color }: { label: string; color: string }) {
  return (
    <View style={[styles.tag, { borderColor: color }]}>
      <Text style={[styles.tagText, { color }]}>{label}</Text>
    </View>
  )
}

function EvolutionRow({ title, items, empty }: { title: string; items: Evolution[]; empty: string }) {
  const router = useRouter()
  return (
    <Card style={{ gap: 10 }}>
      <Text style={styles.sectionTitle}>{title}</Text>
      {items.length === 0 ? (
        <Text style={styles.muted}>{empty}</Text>
      ) : (
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 10 }}>
          {items.slice(0, 20).map((e, i) => (
            <Pressable
              key={`${e.id}-${i}`}
              onPress={() => router.push({ pathname: '/digimon/[id]', params: { id: String(e.id) } })}
              accessibilityRole="button"
              accessibilityLabel={`Ver ficha de ${e.name}`}
              style={styles.evo}
            >
              {e.image ? <Image source={{ uri: e.image }} style={styles.evoImage} resizeMode="contain" /> : <Text style={{ fontSize: 32 }}>🥚</Text>}
              <Text style={styles.evoName} numberOfLines={2}>
                {e.name}
              </Text>
              {e.condition ? (
                <Text style={styles.evoCond} numberOfLines={2}>
                  {e.condition}
                </Text>
              ) : null}
            </Pressable>
          ))}
        </ScrollView>
      )}
    </Card>
  )
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.background },
  content: { padding: 16, gap: 14, paddingBottom: 40 },
  hero: { height: 280, borderRadius: 22, backgroundColor: colors.surfaceAlt, alignItems: 'center', justifyContent: 'center', borderWidth: 1, borderColor: colors.border, padding: 16 },
  heroImage: { width: '100%', height: '100%' },
  titleRow: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  id: { color: colors.primary, fontSize: 13, fontWeight: '800' },
  title: { color: colors.text, fontSize: 28, fontWeight: '900' },
  muted: { color: colors.textMuted, fontSize: 13 },
  teamButton: { paddingHorizontal: 14, paddingVertical: 10, borderRadius: 999, borderWidth: 1.5, borderColor: colors.accent },
  teamButtonText: { color: colors.accent, fontWeight: '800' },
  notice: { color: colors.accent, fontSize: 13, fontWeight: '600' },
  tags: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  tag: { borderWidth: 1, borderRadius: 999, paddingHorizontal: 10, paddingVertical: 5 },
  tagText: { fontSize: 12, fontWeight: '700' },
  sectionTitle: { color: colors.text, fontSize: 17, fontWeight: '800' },
  description: { color: colors.text, fontSize: 14, lineHeight: 21 },
  skill: { gap: 2, borderTopWidth: 1, borderTopColor: colors.border, paddingTop: 8 },
  skillName: { color: colors.text, fontSize: 15, fontWeight: '700' },
  skillDesc: { color: colors.textMuted, fontSize: 13, lineHeight: 19 },
  evo: { width: 110, alignItems: 'center', gap: 4, backgroundColor: colors.surfaceAlt, borderRadius: 14, padding: 8 },
  evoImage: { width: 80, height: 80 },
  evoName: { color: colors.text, fontSize: 13, fontWeight: '700', textAlign: 'center' },
  evoCond: { color: colors.textMuted, fontSize: 11, textAlign: 'center' },
})
