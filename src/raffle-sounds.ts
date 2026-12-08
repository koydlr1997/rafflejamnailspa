const drumRoll = new Audio(import.meta.env.BASE_URL + 'drum-roll-gaming-sound-effect-hd.mp3')
const applause = new Audio(import.meta.env.BASE_URL + 'applause_2.mp3')
const grandTrackUrl = import.meta.env.BASE_URL + 'The_Bee_Gees_-_Stayin_Alive_instrumental_(mp3.pm).mp3'
let musicContext: AudioContext | undefined
let grandTrack: Promise<AudioBuffer> | undefined
let grandMusic: AudioBufferSourceNode | undefined
drumRoll.preload = 'auto'
applause.preload = 'auto'

export function startDrumRoll() {
  applause.pause()
  applause.currentTime = 0
  drumRoll.currentTime = 0
  const duration = drumRoll.play().then(() => {
    const remaining = drumRoll.duration - drumRoll.currentTime
    return Number.isFinite(remaining) && remaining > 0 ? remaining * 1000 : 4700
  }, () => Number.isFinite(drumRoll.duration) && drumRoll.duration > 0 ? drumRoll.duration * 1000 : 4700)
  const stop = () => {
    drumRoll.pause()
    drumRoll.currentTime = 0
  }
  return { duration, stop }
}

export function playWinnerSound() {
  applause.volume = 1
  applause.currentTime = 0
  void applause.play().catch(() => {})
}

export function playGrandWinnerApplause() {
  applause.volume = 0.4
  applause.currentTime = 0
  void applause.play().catch(() => {})
}

export function playGrandWinnerMusic() {
  if (typeof AudioContext === 'undefined') return

  const context = musicContext ??= new AudioContext()
  const source = context.createBufferSource()
  grandMusic = source
  grandTrack ??= fetch(grandTrackUrl).then(response => {
    if (!response.ok) throw new Error('Grand winner music could not be loaded')
    return response.arrayBuffer()
  }).then(bytes => context.decodeAudioData(bytes)).catch(error => {
    grandTrack = undefined
    throw error
  })
  void Promise.all([context.resume(), grandTrack]).then(([, buffer]) => {
    if (grandMusic !== source) return
    source.buffer = buffer
    source.loop = true
    source.loopEnd = Math.min(30, buffer.duration)
    source.connect(context.destination)
    source.start()
  }).catch(() => {})
}

export function stopGrandWinnerSound() {
  grandMusic?.disconnect()
  if (grandMusic?.buffer) grandMusic.stop()
  grandMusic = undefined
  applause.pause()
}
