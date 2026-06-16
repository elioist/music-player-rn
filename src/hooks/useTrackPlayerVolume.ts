import { useCallback, useEffect, useState } from 'react'
import TrackPlayer from 'react-native-track-player'

export const useTrackPlayerVolume = () => {
	const [volume, setVolume] = useState<number | undefined>(undefined)

	const getVolume = useCallback(async () => {
		const currentVolume = await TrackPlayer.getVolume()
		setVolume(currentVolume)
	}, [])

	useEffect(() => {
		getVolume()
	}, [getVolume])

	const updateVolume = useCallback(async (value: number) => {
		if (value < 0 || value > 1) {
			return
		}

		setVolume(value)
		await TrackPlayer.setVolume(value)
	}, [])

	return {
		volume,
		updateVolume,
	}
}
