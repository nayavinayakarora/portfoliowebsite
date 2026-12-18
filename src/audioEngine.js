const AUDIO_FILES = {
  ambientHome: '/audio/ambient-home.ogg',
  brand: '/audio/brand-sonic-logo.ogg',
  click: '/audio/ui-click.ogg',
  feedback: '/audio/ui-feedback.ogg',
  random: '/audio/ui-random.ogg',
  windScroll: '/audio/wind-scroll.ogg',
}

const SECTION_MIX = {
  top: { level: 0.9, cutoff: 14000, echo: 0.16, pulse: 0.07 },
  featured: { level: 0.73, cutoff: 3600, echo: 0.31, pulse: 0.14 },
  'listening-room': { level: 0.09, cutoff: 850, echo: 0.04, pulse: 0.04 },
  games: { level: 0.13, cutoff: 1400, echo: 0.08, pulse: 0.22 },
  services: { level: 0.62, cutoff: 7200, echo: 0.12, pulse: 0.09 },
  contact: { level: 0.46, cutoff: 1900, echo: 0.35, pulse: 0.045 },
}

function clamp(value, min, max) {
  return Math.min(max, Math.max(min, value))
}

export class SiteAudioEngine {
  constructor() {
    this.enabled = false
    this.experienceMode = false
    this.activeSection = 'top'
    this.sectionCooldown = 0
    this.audioReady = typeof window !== 'undefined' && typeof Audio !== 'undefined'
    this.assetTemplates = new Map()
    this.ambient = null
    this.ambientContext = null
    this.ambientSource = null
    this.ambientDryGain = null
    this.ambientWetGain = null
    this.ambientLimiter = null
    this.ambientLimiterOutput = null
    this.ambientDelay = null
    this.ambientFeedback = null
    this.ambientLfo = null
    this.wind = null
    this.windContext = null
    this.windSource = null
    this.windGain = null
    this.windFilter = null
    this.windLimiter = null
    this.windLimiterOutput = null
    this.scrollProgress = 0
    this.scrollActive = false
    this.scrollFade = 0
    this.scrollIdleTimeout = null
    this.scrollFadeFrame = null
    this.lastScrollToneUpdate = 0
    this.lastScrollProgressInput = null
  }

  async init() {
    if (!this.audioReady) {
      return
    }
  }

  async setEnabled(value, options = {}) {
    this.enabled = value
    if (!value) {
      this._stopAmbient()
      this._stopWindScroll()
      return
    }

    await this.init()
    if (!this.enabled) return
    this._primeAsset('brand')
    this._primeAsset('click')
    if (!options.silent) {
      this.playIdentity()
    }
    this._updateAmbient()
    this._updateWindScroll()
  }

  setExperienceMode(value) {
    this.experienceMode = value
    if (this.enabled && value) {
      this.playFeedback('experience')
    }
    this._updateAmbient()
    this._updateWindScroll()
  }

  setSection(section) {
    if (this.activeSection === section) {
      return
    }

    this.activeSection = section
    this._updateAmbient()
    this._updateWindScroll()
  }

  playIdentity() {
    if (!this.enabled) return
    this._play('brand', { volume: 0.24, playbackRate: 1 })
  }

  playNav() {
    if (!this.enabled) return
  }

  playHover(index = 0) {
    if (!this.enabled) return
  }

  playClick() {
    if (!this.enabled) return
    this._play('click', { volume: 0.14, playbackRate: 1 })
  }

  playDropdown() {
    if (!this.enabled) return
    this._play('random', { volume: 0.14, playbackRate: 1 })
  }

  playFeedback(type = 'success') {
    if (!this.enabled) return

    if (type === 'experience') {
      this._play('brand', { volume: 0.2, playbackRate: 1.04 })
      return
    }

    this._play('feedback', { volume: 0.18, playbackRate: 1 })
  }

  setScrollProgress(value) {
    const nextProgress = clamp(value, 0, 1)
    const progressDelta = this.lastScrollProgressInput === null
      ? 0.012
      : Math.abs(nextProgress - this.lastScrollProgressInput)

    this.scrollProgress = nextProgress
    this.lastScrollProgressInput = nextProgress
    this.scrollActive = true
    this.scrollFade = Math.max(this.scrollFade, clamp(progressDelta * 95, 0, 0.68))
    if (!this.scrollFadeFrame) {
      this._scheduleWindScrollFade()
    }
    this._updateWindScrollTone()
  }

  _play(key, options = {}) {
    if (!this.audioReady) {
      return
    }

    const source = this._ensureTemplate(key)
    if (!source) {
      return
    }

    const instance = source.cloneNode()
    instance.volume = clamp(options.volume ?? 0.08, 0, 0.2)
    instance.playbackRate = options.playbackRate ?? 1
    instance.currentTime = 0
    instance.play().catch(() => {})
  }

  dispose() {
    this.enabled = false
    this._stopAmbient()
    this._stopWindScroll()
    this.ambientLfo?.stop()
    this.ambientContext?.close().catch(() => {})
    this.windContext?.close().catch(() => {})
    if (this.scrollIdleTimeout) {
      clearTimeout(this.scrollIdleTimeout)
    }
    if (this.scrollFadeFrame && typeof window !== 'undefined') {
      window.cancelAnimationFrame(this.scrollFadeFrame)
      this.scrollFadeFrame = null
    }
    this.assetTemplates.forEach((audio) => {
      audio.pause()
      audio.src = ''
    })
    this.assetTemplates.clear()
  }

  _updateAmbient() {
    if (!this.enabled || !this.experienceMode) {
      this._stopAmbient()
      return
    }

    const ambientSrc = AUDIO_FILES.ambientHome

    if (!this.ambient) {
      this.ambient = new Audio(ambientSrc)
      this.ambient.preload = 'metadata'
      this.ambient.loop = true
      this.ambient.volume = 0.11
      this._setupAmbientFx()
    }

    const mix = SECTION_MIX[this.activeSection] || SECTION_MIX.top
    if (this.ambientFilter && this.ambientLimiterOutput) {
      const ctx = this.ambientContext
      if (ctx.state === 'suspended') ctx.resume().catch(() => {})
      const morph = (param, value) => param.setTargetAtTime(value, ctx.currentTime, 0.38)
      morph(this.ambientFilter.frequency, mix.cutoff)
      morph(this.ambientWetGain.gain, mix.echo)
      morph(this.ambientLfo.frequency, mix.pulse)
      morph(this.ambientLimiterOutput.gain, mix.level)
    } else {
      this.ambient.volume = 0.11 * mix.level
    }
    if (this.ambient.paused) {
      this.ambient.currentTime = 0
      this.ambient.play().catch(() => {})
    }
  }

  _stopAmbient() {
    if (!this.ambient) return
    this.ambient.pause()
    if (this.ambientLimiterOutput) {
      const now = this.ambientContext.currentTime
      this.ambientLimiterOutput.gain.cancelScheduledValues(now)
      this.ambientLimiterOutput.gain.setValueAtTime(0, now)
    }
  }

  _updateWindScroll() {
    if (!this.enabled) {
      this._stopWindScroll()
      return
    }

    if (!this.wind) {
      this.wind = new Audio(AUDIO_FILES.windScroll)
      this.wind.preload = 'metadata'
      this.wind.loop = true
      this.wind.volume = 1
      this._setupWindFx()
    }

    if (this.windContext?.state === 'suspended') {
      this.windContext.resume().catch(() => {})
    }

    this._updateWindScrollTone()

    if (this.wind.paused) {
      this.wind.currentTime = 0
      this.wind.play().catch(() => {})
    }
  }

  _stopWindScroll() {
    if (!this.wind) return
    this.wind.pause()
  }

  _ensureTemplate(key) {
    if (key === 'ambientHome') {
      return null
    }

    const existing = this.assetTemplates.get(key)
    if (existing) {
      return existing
    }

    const src = AUDIO_FILES[key]
    if (!src) {
      return null
    }

    const audio = new Audio(src)
    audio.preload = 'metadata'
    this.assetTemplates.set(key, audio)
    return audio
  }

  _primeAsset(key) {
    const audio = this._ensureTemplate(key)
    if (!audio) {
      return
    }

    audio.preload = 'auto'
    audio.load()
  }

  _setupAmbientFx() {
    if (!this.ambient || this.ambientContext || typeof window === 'undefined') return

    const AudioContextClass = window.AudioContext || window.webkitAudioContext
    if (!AudioContextClass) return

    try {
      this.ambientContext = new AudioContextClass()
      this.ambientSource = this.ambientContext.createMediaElementSource(this.ambient)
      this.ambientDryGain = this.ambientContext.createGain()
      this.ambientWetGain = this.ambientContext.createGain()
      this.ambientLimiter = this.ambientContext.createDynamicsCompressor()
      this.ambientLimiterOutput = this.ambientContext.createGain()
      this.ambientDelay = this.ambientContext.createDelay(1)
      this.ambientFeedback = this.ambientContext.createGain()
      this.ambientLfo = this.ambientContext.createOscillator()
      const lfoDepth = this.ambientContext.createGain()

      this.ambientLimiter.threshold.value = -22
      this.ambientLimiter.knee.value = 8
      this.ambientLimiter.ratio.value = 12
      this.ambientLimiter.attack.value = 0.004
      this.ambientLimiter.release.value = 0.2
      this.ambientLimiterOutput.gain.value = 0
      this.ambientDryGain.gain.value = 0.82
      this.ambientWetGain.gain.value = 0.16
      this.ambientDelay.delayTime.value = 0.22
      this.ambientFeedback.gain.value = 0.28
      this.ambientLfo.type = 'sine'
      this.ambientLfo.frequency.value = 0.07
      lfoDepth.gain.value = 0.018

      this.ambientFilter = this.ambientContext.createBiquadFilter()
      this.ambientFilter.type = 'lowpass'
      this.ambientFilter.frequency.value = 14000
      this.ambientSource.connect(this.ambientFilter)
      this.ambientFilter.connect(this.ambientDryGain)
      this.ambientDryGain.connect(this.ambientLimiter)

      this.ambientFilter.connect(this.ambientDelay)
      this.ambientDelay.connect(this.ambientFeedback)
      this.ambientFeedback.connect(this.ambientDelay)
      this.ambientDelay.connect(this.ambientWetGain)
      this.ambientWetGain.connect(this.ambientLimiter)
      this.ambientLimiter.connect(this.ambientLimiterOutput)
      this.ambientLimiterOutput.connect(this.ambientContext.destination)

      this.ambientLfo.connect(lfoDepth)
      lfoDepth.connect(this.ambientDelay.delayTime)
      this.ambientLfo.start()
    } catch (error) {
      console.error('Ambient FX init failed:', error)
    }
  }

  _setupWindFx() {
    if (!this.wind || this.windContext || typeof window === 'undefined') return

    const AudioContextClass = window.AudioContext || window.webkitAudioContext
    if (!AudioContextClass) return

    try {
      this.windContext = new AudioContextClass()
      this.windSource = this.windContext.createMediaElementSource(this.wind)
      this.windFilter = this.windContext.createBiquadFilter()
      this.windGain = this.windContext.createGain()
      this.windLimiter = this.windContext.createDynamicsCompressor()
      this.windLimiterOutput = this.windContext.createGain()

      this.windFilter.type = 'lowpass'
      this.windFilter.frequency.value = 700
      this.windGain.gain.value = 0.006
      this.windLimiter.threshold.value = -20
      this.windLimiter.knee.value = 7
      this.windLimiter.ratio.value = 10
      this.windLimiter.attack.value = 0.003
      this.windLimiter.release.value = 0.16
      this.windLimiterOutput.gain.value = 0.58

      this.windSource.connect(this.windFilter)
      this.windFilter.connect(this.windGain)
      this.windGain.connect(this.windLimiter)
      this.windLimiter.connect(this.windLimiterOutput)
      this.windLimiterOutput.connect(this.windContext.destination)
    } catch (error) {
      console.error('Wind FX init failed:', error)
    }
  }

  _updateWindScrollTone() {
    if (!this.windFilter || !this.windGain || !this.windContext) return

    const progress = this.scrollProgress
    const currentTime = this.windContext.currentTime
    const activityBoost = this.scrollFade
    const targetGain = 0.005 + progress * 0.012 + activityBoost * (0.038 + progress * 0.04)
    const idleFrequency = 900 + progress * 1300
    const activeFrequency = 1800 * ((16000 / 1800) ** progress)
    const targetFrequency = idleFrequency + ((activeFrequency - idleFrequency) * activityBoost)

    this.windGain.gain.cancelScheduledValues(currentTime)
    this.windGain.gain.setTargetAtTime(targetGain, currentTime, activityBoost > 0.42 ? 0.012 : 0.045)

    this.windFilter.frequency.cancelScheduledValues(currentTime)
    this.windFilter.frequency.setTargetAtTime(targetFrequency, currentTime, activityBoost > 0.42 ? 0.014 : 0.056)
  }

  _scheduleWindScrollFade() {
    if (typeof window === 'undefined') {
      return
    }

    const tick = (time) => {
      if (!this.lastScrollToneUpdate) {
        this.lastScrollToneUpdate = time
      }

      const delta = Math.min(80, time - this.lastScrollToneUpdate)
      this.lastScrollToneUpdate = time
      this.scrollFade = Math.max(0, this.scrollFade - delta / 150)
      this._updateWindScrollTone()

      if (this.scrollFade > 0.01) {
        this.scrollFadeFrame = window.requestAnimationFrame(tick)
        return
      }

      this.scrollFade = 0
      this.scrollActive = false
      this.scrollFadeFrame = null
      this.lastScrollToneUpdate = 0
      this.lastScrollProgressInput = null
      this._updateWindScrollTone()
    }

    this.scrollFadeFrame = window.requestAnimationFrame(tick)
  }
}
