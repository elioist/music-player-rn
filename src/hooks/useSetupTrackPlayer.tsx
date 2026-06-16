import { useEffect, useRef } from 'react'
import { Platform } from 'react-native'
import TrackPlayer, { Capability, RatingType, RepeatMode } from 'react-native-track-player'

const setupPlayer = async () => {
	await TrackPlayer.setupPlayer({
		maxCacheSize: 1024 * 10,
	})

	await TrackPlayer.updateOptions({
		ratingType: RatingType.Heart,
		capabilities: [
			Capability.Play,
			Capability.Pause,
			Capability.SkipToNext,
			Capability.SkipToPrevious,
			Capability.Stop,
		],
	})

	await TrackPlayer.setVolume(0.03) // not too loud
	await TrackPlayer.setRepeatMode(RepeatMode.Queue)
}

export const useSetupTrackPlayer = ({ onLoad }: { onLoad?: () => void }) => {
	const isInitialized = useRef(false)

	useEffect(() => {
		const run = async () => {
			if (Platform.OS === 'web') {
				isInitialized.current = true
				onLoad?.()
				return
			}
			try {
				await setupPlayer()
				isInitialized.current = true
			} catch (error) {
				isInitialized.current = false
				console.error('Failed to setup TrackPlayer', error)
			} finally {
				onLoad?.()
			}
		}
		run()
	}, [onLoad])
}
