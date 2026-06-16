import library from '@/assets/data/library.json'
import { unknownTrackImageUri } from '@/constants/images'
import { Artist, Playlist, TrackWithPlaylist } from '@/helpers/types'
import { Track } from 'react-native-track-player'
import { create } from 'zustand'

interface LibraryState {
	tracks: TrackWithPlaylist[]
	toggleTrackFavorite: (track: Track) => void
	addToPlaylist: (track: Track, playlistName: string) => void
}

const createTracksSelector = <Result>(derive: (tracks: TrackWithPlaylist[]) => Result) => {
	let previousTracks: TrackWithPlaylist[] | undefined
	let previousResult: Result

	return (tracks: TrackWithPlaylist[]) => {
		if (tracks === previousTracks) {
			return previousResult
		}

		previousTracks = tracks
		previousResult = derive(tracks)

		return previousResult
	}
}

const selectFavoriteTracks = createTracksSelector((tracks) =>
	tracks.filter((track) => track.rating === 1),
)

const selectArtists = createTracksSelector((tracks) => {
	return tracks.reduce((acc, track) => {
		const existingArtist = acc.find((artist) => artist.name === track.artist)

		if (existingArtist) {
			existingArtist.tracks.push(track)
		} else {
			acc.push({
				name: track.artist ?? 'Unknown',
				tracks: [track],
			})
		}

		return acc
	}, [] as Artist[])
})

const selectPlaylists = createTracksSelector((tracks) => {
	return tracks.reduce((acc, track) => {
		track.playlist?.forEach((playlistName) => {
			const existingPlaylist = acc.find((playlist) => playlist.name === playlistName)

			if (existingPlaylist) {
				existingPlaylist.tracks.push(track)
			} else {
				acc.push({
					name: playlistName,
					tracks: [track],
					artworkPreview: track.artwork ?? unknownTrackImageUri,
				})
			}
		})
		return acc
	}, [] as Playlist[])
})

export const useLibraryStore = create<LibraryState>()((set) => ({
	tracks: library,
	toggleTrackFavorite: (track) =>
		set((state) => ({
			tracks: state.tracks.map((t) => {
				if (t.url === track.url) {
					return {
						...t,
						rating: t.rating === 1 ? 0 : 1,
					}
				}

				return t
			}),
		})),
	addToPlaylist: (track, playlistName) =>
		set((state) => ({
			tracks: state.tracks.map((t) => {
				if (t.url === track.url) {
					return {
						...t,
						playlist: [...(t.playlist ?? []), playlistName],
					}
				}
				return t
			}),
		})),
}))

export const useTracks = () => useLibraryStore((state) => state.tracks)

export const useFavorites = () => {
	const favorites = useLibraryStore((state) => selectFavoriteTracks(state.tracks))
	const toggleTrackFavorite = useLibraryStore((state) => state.toggleTrackFavorite)

	return {
		favorites,
		toggleTrackFavorite,
	}
}

export const useArtists = () => {
	return useLibraryStore((state) => selectArtists(state.tracks))
}

export const usePlaylists = () => {
	const playlists = useLibraryStore((state) => selectPlaylists(state.tracks))

	const addToPlaylist = useLibraryStore((state) => state.addToPlaylist)

	return {
		playlists,
		addToPlaylist,
	}
}
