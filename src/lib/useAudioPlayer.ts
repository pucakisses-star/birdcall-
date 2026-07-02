import { useCallback, useEffect, useRef, useState } from 'react'

export interface PlayerState {
  /** URL currently loaded, or null. */
  src: string | null
  playing: boolean
  loading: boolean
  /** 0..1 progress through the current clip. */
  progress: number
  error: string | null
}

/**
 * A tiny wrapper around a single HTMLAudioElement.
 *
 * Audio plays through whatever output device the OS has selected — including a
 * paired Bluetooth speaker — so no special Bluetooth code is required in the
 * browser. This hook just manages one shared <audio> element and its state.
 */
export function useAudioPlayer() {
  const audioRef = useRef<HTMLAudioElement | null>(null)
  const [state, setState] = useState<PlayerState>({
    src: null,
    playing: false,
    loading: false,
    progress: 0,
    error: null,
  })

  // Lazily create the audio element once.
  if (audioRef.current === null && typeof Audio !== 'undefined') {
    audioRef.current = new Audio()
    audioRef.current.preload = 'auto'
  }

  useEffect(() => {
    const audio = audioRef.current
    if (!audio) return

    const onPlay = () => setState((s) => ({ ...s, playing: true, loading: false }))
    const onPause = () => setState((s) => ({ ...s, playing: false }))
    const onWaiting = () => setState((s) => ({ ...s, loading: true }))
    const onPlaying = () => setState((s) => ({ ...s, loading: false }))
    const onEnded = () => setState((s) => ({ ...s, playing: false, progress: 0 }))
    const onTime = () =>
      setState((s) => ({
        ...s,
        progress: audio.duration ? audio.currentTime / audio.duration : 0,
      }))
    const onError = () =>
      setState((s) => ({ ...s, playing: false, loading: false, error: 'Could not play this recording.' }))

    audio.addEventListener('play', onPlay)
    audio.addEventListener('pause', onPause)
    audio.addEventListener('waiting', onWaiting)
    audio.addEventListener('playing', onPlaying)
    audio.addEventListener('ended', onEnded)
    audio.addEventListener('timeupdate', onTime)
    audio.addEventListener('error', onError)

    return () => {
      audio.removeEventListener('play', onPlay)
      audio.removeEventListener('pause', onPause)
      audio.removeEventListener('waiting', onWaiting)
      audio.removeEventListener('playing', onPlaying)
      audio.removeEventListener('ended', onEnded)
      audio.removeEventListener('timeupdate', onTime)
      audio.removeEventListener('error', onError)
    }
  }, [])

  const play = useCallback((src: string) => {
    const audio = audioRef.current
    if (!audio) return
    if (audio.src !== src) {
      audio.src = src
      setState((s) => ({ ...s, src, progress: 0, error: null }))
    }
    setState((s) => ({ ...s, loading: true, error: null }))
    void audio.play().catch(() =>
      setState((s) => ({ ...s, playing: false, loading: false, error: 'Playback was blocked or failed.' })),
    )
  }, [])

  const toggle = useCallback(
    (src: string) => {
      const audio = audioRef.current
      if (!audio) return
      if (audio.src === src && !audio.paused) {
        audio.pause()
      } else {
        play(src)
      }
    },
    [play],
  )

  const pause = useCallback(() => {
    audioRef.current?.pause()
  }, [])

  const stop = useCallback(() => {
    const audio = audioRef.current
    if (!audio) return
    audio.pause()
    audio.currentTime = 0
    setState((s) => ({ ...s, playing: false, progress: 0 }))
  }, [])

  return { state, play, toggle, pause, stop }
}
