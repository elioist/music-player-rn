import { colors, fontSize } from '@/constants/tokens'
import { useFavorites } from '@/store/library'
import { useQueue } from '@/store/queue'
import { Ionicons } from '@expo/vector-icons'
import { useRouter } from 'expo-router'
import { PropsWithChildren, useCallback, useState } from 'react'
import { Modal, Pressable, StyleSheet, Text, View } from 'react-native'
import TrackPlayer, { Track } from 'react-native-track-player'
import { match } from 'ts-pattern'

type TrackShortcutsMenuProps = PropsWithChildren<{ track: Track }>

export const TrackShortcutsMenu = ({ track, children }: TrackShortcutsMenuProps) => {
	const router = useRouter()
	const isFavorite = track.rating === 1
	const [isOpen, setIsOpen] = useState(false)

	const { toggleTrackFavorite } = useFavorites()
	const { activeQueueId } = useQueue()

	const handlePressAction = useCallback((id: string) => {
		setIsOpen(false)

		match(id)
			.with('add-to-favorites', async () => {
				toggleTrackFavorite(track)

				// if the tracks is in the favorites queue, add it
				if (activeQueueId?.startsWith('favorites')) {
					// add track to queue
					await TrackPlayer.add(track)
				}
			})
			.with('remove-from-favorites', async () => {
				toggleTrackFavorite(track)

				//  if the track is in the favorites queue, remove it
				if (activeQueueId?.startsWith('favorites')) {
					const queue = await TrackPlayer.getQueue()

					const trackToRemove = queue.findIndex((queueTrack) => queueTrack.url === track.url)

					if (trackToRemove >= 0) {
						await TrackPlayer.remove(trackToRemove)
					}
				}
			})
			.with('add-to-playlist', () => {
				// it opens the addToPlaylist modal
				router.push({
					pathname: '/(modals)/addToPlaylist',
					params: {
						trackUrl: track.url,
					},
				})
			})
			.otherwise(() => console.warn(`Unknown menu action: ${id}`))
	}, [activeQueueId, router, toggleTrackFavorite, track])

	return (
		<>
			<Pressable
				accessibilityRole="button"
				accessibilityLabel="Track options"
				hitSlop={12}
				onPress={() => setIsOpen(true)}
				style={styles.trigger}
			>
				{children}
			</Pressable>

			<Modal transparent visible={isOpen} animationType="fade" onRequestClose={() => setIsOpen(false)}>
				<Pressable style={styles.backdrop} onPress={() => setIsOpen(false)}>
					<View style={styles.menu}>
						<Pressable
							accessibilityRole="button"
							onPress={() =>
								handlePressAction(isFavorite ? 'remove-from-favorites' : 'add-to-favorites')
							}
							style={styles.action}
						>
							<Ionicons
								name={isFavorite ? 'star' : 'star-outline'}
								size={20}
								color={colors.icon}
							/>
							<Text style={styles.actionText}>
								{isFavorite ? 'Remove from favorites' : 'Add to favorites'}
							</Text>
						</Pressable>

						<View style={styles.separator} />

						<Pressable
							accessibilityRole="button"
							onPress={() => handlePressAction('add-to-playlist')}
							style={styles.action}
						>
							<Ionicons name="add" size={22} color={colors.icon} />
							<Text style={styles.actionText}>Add to playlist</Text>
						</Pressable>
					</View>
				</Pressable>
			</Modal>
		</>
	)
}

const styles = StyleSheet.create({
	trigger: {
		alignItems: 'center',
		justifyContent: 'center',
		minHeight: 44,
		minWidth: 44,
	},
	backdrop: {
		flex: 1,
		justifyContent: 'flex-end',
		backgroundColor: 'rgba(0, 0, 0, 0.35)',
		padding: 16,
	},
	menu: {
		overflow: 'hidden',
		borderRadius: 8,
		backgroundColor: '#1c1c1e',
		borderWidth: StyleSheet.hairlineWidth,
		borderColor: 'rgba(255, 255, 255, 0.16)',
	},
	action: {
		flexDirection: 'row',
		alignItems: 'center',
		columnGap: 12,
		minHeight: 52,
		paddingHorizontal: 16,
	},
	actionText: {
		color: colors.text,
		fontSize: fontSize.sm,
		fontWeight: '500',
	},
	separator: {
		height: StyleSheet.hairlineWidth,
		backgroundColor: 'rgba(255, 255, 255, 0.12)',
	},
})
