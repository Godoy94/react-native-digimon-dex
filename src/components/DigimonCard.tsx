import { Image, Pressable, StyleSheet, Text, View } from 'react-native'
import { colors } from '../theme/colors'
import type { DigimonSummary } from '../types'
import { formatId } from '../utils/digimon'

interface Props {
  item: DigimonSummary
  inTeam: boolean
  onPress: () => void
  onToggleTeam: () => void
}

export function DigimonCard({ item, inTeam, onPress, onToggleTeam }: Props) {
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={`Ver ficha de ${item.name}`}
      style={({ pressed }) => [styles.card, inTeam && { borderColor: colors.accent }, { opacity: pressed ? 0.9 : 1 }]}
    >
      <View style={styles.imageBox}>
        {item.image ? (
          <Image source={{ uri: item.image }} style={styles.image} resizeMode="contain" accessibilityLabel={`Imagem de ${item.name}`} />
        ) : (
          <Text style={styles.placeholder}>🥚</Text>
        )}
        <Pressable
          onPress={onToggleTeam}
          hitSlop={8}
          accessibilityRole="button"
          accessibilityLabel={inTeam ? `Remover ${item.name} do time` : `Adicionar ${item.name} ao time`}
          accessibilityState={{ selected: inTeam }}
          style={[styles.star, inTeam && { backgroundColor: colors.accent }]}
        >
          <Text style={styles.starText}>{inTeam ? '★' : '☆'}</Text>
        </Pressable>
      </View>
      <View style={styles.info}>
        <Text style={styles.id}>{formatId(item.id)}</Text>
        <Text style={styles.name} numberOfLines={2}>
          {item.name}
        </Text>
      </View>
    </Pressable>
  )
}

const styles = StyleSheet.create({
  card: { flex: 1, backgroundColor: colors.surface, borderRadius: 18, borderWidth: 1.5, borderColor: colors.border, overflow: 'hidden' },
  imageBox: { aspectRatio: 1, backgroundColor: colors.surfaceAlt, alignItems: 'center', justifyContent: 'center', padding: 10 },
  image: { width: '100%', height: '100%' },
  placeholder: { fontSize: 40 },
  star: { position: 'absolute', top: 8, right: 8, backgroundColor: 'rgba(7,11,26,0.75)', borderRadius: 999, width: 34, height: 34, alignItems: 'center', justifyContent: 'center' },
  starText: { fontSize: 18, color: '#fde68a' },
  info: { padding: 10, gap: 2 },
  id: { color: colors.primary, fontSize: 12, fontWeight: '800' },
  name: { color: colors.text, fontSize: 15, fontWeight: '800' },
})
