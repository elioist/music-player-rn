import { colors } from '@/constants/tokens'
import { FontAwesome6 } from '@expo/vector-icons'
import { StyleSheet, TouchableOpacity, View, ViewStyle } from 'react-native'
import TrackPlayer, { useIsPlaying } from 'react-native-track-player'

type PlayerControlsProps = {
	style?: ViewStyle
}

type PlayerButtonProps = {
	style?: ViewStyle
	iconSize?: number
}

export const PlayerControls = ({ style }: PlayerControlsProps) => {
	return (
		<View style={[styles.container, style]}>
			<View style={styles.row}>
				<SkipToPreviousButton />

				<PlayPauseButton />

				<SkipToNextButton />
			</View>
		</View>
	)
}

const DEFAULT_PLAYER_ICON_SIZE = 32

export const PlayPauseButton = ({ style, iconSize = DEFAULT_PLAYER_ICON_SIZE }: PlayerButtonProps) => {
	const { playing } = useIsPlaying()

	return (
		<View style={style}>
			<TouchableOpacity
				activeOpacity={0.8}
				onPress={playing ? TrackPlayer.pause : TrackPlayer.play}
				style={[styles.button, { width: iconSize + 24, height: iconSize + 24 }]}
			>
				<FontAwesome6 name={playing ? 'pause' : 'play'} size={iconSize} color={colors.text} />
			</TouchableOpacity>
		</View>
	)
}

export const SkipToNextButton = ({ style, iconSize = DEFAULT_PLAYER_ICON_SIZE }: PlayerButtonProps) => {
	return (
		<TouchableOpacity
			activeOpacity={0.7}
			onPress={() => TrackPlayer.skipToNext()}
			style={[styles.button, { width: iconSize + 24, height: iconSize + 24 }, style]}
		>
			<FontAwesome6 name="forward" size={iconSize} color={colors.text} />
		</TouchableOpacity>
	)
}

export const SkipToPreviousButton = ({ style, iconSize = DEFAULT_PLAYER_ICON_SIZE }: PlayerButtonProps) => {
	return (
		<TouchableOpacity
			activeOpacity={0.7}
			onPress={() => TrackPlayer.skipToPrevious()}
			style={[styles.button, { width: iconSize + 24, height: iconSize + 24 }, style]}
		>
			<FontAwesome6 name="backward" size={iconSize} color={colors.text} />
		</TouchableOpacity>
	)
}

const styles = StyleSheet.create({
	container: {
		width: '100%',
	},
	row: {
		flexDirection: 'row',
		justifyContent: 'space-evenly',
		alignItems: 'center',
	},
	button: {
		alignItems: 'center',
		justifyContent: 'center',
	},
})
