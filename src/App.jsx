import { lazy, Suspense, useEffect, useMemo, useRef, useState } from 'react'
import './App.css'
import './components/hero/PixelHero.css'
import './GameTheme.css'
import { SiteAudioEngine } from './audioEngine'
import { ChordMoodDecoder } from './components/ChordMoodDecoder'
import { PitchMemoryGame } from './components/PitchMemoryGame'
import { DiscCursor } from './components/DiscCursor'
import VideoReelPhone from './components/VideoReelPhone'
import ChannelPick, { VideoScreen } from './components/ChannelPick'
import { collectReelVideos } from './videoReel'
import AstraGuide from './components/AstraGuide'
import TimeMachine from './components/TimeMachine'
import './components/Astra.css'

const LazyHeroScene = lazy(() =>
  import('./components/hero/PixelHero').then((module) => ({ default: module.HeroScene })),
)

const Studio = lazy(() => import('./components/Studio'))

function HeroScene(props) {
  const [ready, setReady] = useState(false)

  useEffect(() => {
    if (window.requestIdleCallback) {
      const idle = window.requestIdleCallback(() => setReady(true), { timeout: 800 })
      return () => window.cancelIdleCallback(idle)
    }
    const timer = window.setTimeout(() => setReady(true), 200)
    return () => window.clearTimeout(timer)
  }, [])

  const fallback = (
    <div className="instrument-stage-placeholder" aria-hidden="true">
      <div className="instrument-stage-wave">
        {Array.from({ length: 36 }, (_, index) => (
          <span key={index} style={{ height: `${18 + Math.sin(index * 0.75) ** 2 * 56}px` }} />
        ))}
      </div>
    </div>
  )

  return ready ? (
    <Suspense fallback={fallback}><LazyHeroScene {...props} /></Suspense>
  ) : fallback
}

const RANDOM_SOUND_MANIFEST_PATH = '/audio/random-sounds/manifest.json'

const DEFAULT_RANDOM_SOUND_FX = {
  delay: 0.18,
  reverb: 0.36,
  modulation: 0.3,
  modulationRate: 0.42,
}

const RANDOM_SOUND_FALLBACK_VOLUME = 0.22

function createImpulseResponse(context, duration = 1.35, decay = 2.3) {
  const sampleRate = context.sampleRate
  const length = Math.max(1, Math.floor(sampleRate * duration))
  const impulse = context.createBuffer(2, length, sampleRate)

  for (let channel = 0; channel < impulse.numberOfChannels; channel += 1) {
    const data = impulse.getChannelData(channel)
    for (let index = 0; index < length; index += 1) {
      const progress = index / length
      const envelope = Math.pow(1 - progress, decay)
      data[index] = ((Math.random() * 2) - 1) * envelope
    }
  }

  return impulse
}

function shuffleIndices(length) {
  const indices = Array.from({ length }, (_, index) => index)

  for (let index = indices.length - 1; index > 0; index -= 1) {
    const swapIndex = Math.floor(Math.random() * (index + 1))
    ;[indices[index], indices[swapIndex]] = [indices[swapIndex], indices[index]]
  }

  return indices
}

const signalLinks = [
  { label: 'Instagram', href: 'https://www.instagram.com/vinayak.arora/' },
  { label: 'LinkedIn', href: 'https://www.linkedin.com/in/vinayak-arora-26735312b/' },
  { label: 'Buy Me a Coffee', href: 'https://buymeacoffee.com/vinayakarora' },
  {
    label: 'Resume PDF',
    href: '/cv/Vinayak_Arora_Creative_CV.pdf',
  },
]

const featuredCollections = [
  {
    id: 'personal',
    label: 'Personal Projects',
    eyebrow: 'Original music, synthesis, and experiments',
    intro:
      'Original works across synthesis, songwriting, immersive listening, and research-led experimentation.',
    items: [
      {
        title: 'Masters Project Overview',
        date: 'September 20, 2024',
        role: 'Research overview',
        blurb: 'A project overview tying together the larger Master’s body of work.',
        href: 'https://youtu.be/9kBb9KZOvAk',
        image:
          'https://media.journoportfolio.com/users/413008/images/2042128a-db1f-40c3-8294-86221857efec_max-600.jpg',
      },
      {
        title: 'Synth Fest',
        date: 'September 19, 2024',
        role: 'Modular and self-built instruments',
        blurb:
          'A performance-focused synthesis piece using Max patches, VCV Rack calibration, and modular systems.',
        href: 'https://youtu.be/hEikqy9pQBQ',
        image:
          'https://media.journoportfolio.com/users/413008/images/f29f706d-db7a-43cb-8017-cb24a036127e_max-600.jpg',
      },
      {
        title: 'Mata-e-Gair (Binaural)',
        date: 'September 19, 2024',
        role: 'Immersive listening piece',
        blurb: 'A headphone-first binaural work built around immersive spatial perception.',
        href: 'https://youtu.be/LzFbgUhEbPE?si=rRX86RfLbKTybPD0',
        image:
          'https://media.journoportfolio.com/users/413008/images/3e785a6f-36cf-4065-b8f4-957030c7fe14_max-600.jpg',
      },
      {
        title: 'Bassify',
        date: 'September 18, 2024',
        role: 'Max instrument design',
        blurb:
          'A bass-vocal harmonizer built in Max using pitch detection, synthesis, polyphony, and effects.',
        href: 'https://youtu.be/dJiPfBLYSCg',
        image:
          'https://media.journoportfolio.com/users/413008/images/84b25610-7db8-4917-a92b-fcb86a7e5a09_max-600.jpg',
      },
      {
        title: 'Innerspace Sound Design Overview',
        date: 'September 18, 2024',
        role: 'Game audio process',
        blurb:
          'An overview of creating and implementing sound design and music for the FPS game Innerspace.',
        href: 'https://youtu.be/FBYeA4uXRlI',
        image:
          'https://media.journoportfolio.com/users/413008/images/4f848926-7a5d-4589-839f-d169d3a0143c_max-600.jpg',
      },
      {
        title: 'Kaafile Bahaaron Ke',
        date: 'September 18, 2024',
        role: 'Analogue production study',
        blurb:
          'A making-of exploration covering composition, arrangement, production, mixing, and mastering.',
        href: 'https://youtu.be/RD__mfZLgRo',
        image:
          'https://media.journoportfolio.com/users/413008/images/a668a488-cb1e-4620-ae21-f339ea5d6719_max-600.jpg',
      },
      {
        title: 'Fuzzy Cuddly Scrampadoodlicious',
        date: 'January 10, 2023',
        role: 'Original release',
        blurb: 'An original release by Vinayak Arora, available on YouTube.',
        href: 'https://www.youtube.com/watch?v=I9PoD2GzJ-Q&ab_channel=VinayakArora-Topic',
        image:
          'https://media.journoportfolio.com/users/413008/images/63b481c8-bfca-43f1-9c0d-cc0c9ff0a667_max-600.jpg',
      },
      {
        title: 'F*ck You (feat. Apoorva Malik & Khushi Pallavi)',
        date: 'April 4, 2022',
        role: 'Official audio',
        blurb: 'A direct link to the official audio release on YouTube.',
        href: 'https://youtu.be/BxttGECt_iI',
        image:
          'https://media.journoportfolio.com/users/413008/images/c8136e2d-519a-47ce-9517-47da8b35b3d9_max-600.jpg',
      },
      {
        title: 'Aadmi Bann Zara',
        date: 'August 21, 2021',
        role: 'Debut single',
        blurb:
          'A debut single with streaming links to Apple Music, Spotify, and Amazon Music.',
        href: 'https://youtu.be/V_6hWmnEj_o',
        image:
          'https://media.journoportfolio.com/users/413008/images/b835e32f-478f-454d-ad75-65073d436ee3_max-600.jpg',
        supportingLinks: [
          {
            label: 'Apple Music',
            href: 'https://music.apple.com/in/album/aadmi-bann-zara/1581182881?i=1581182882',
          },
          {
            label: 'Spotify',
            href: 'https://open.spotify.com/track/2pZwlQWIfXTNZaNU5SRpOX?si=3556345b8f8b4ae2',
          },
          {
            label: 'Amazon Music',
            href: 'https://music.amazon.in/albums/B09CLQY8VV?trackAsin=B09CLRYB5H&ref=dm_sh_ZVg5cYuythbPqiLVhIpE6AY2u',
          },
        ],
      },
    ],
  },
  {
    id: 'moving-picture',
    label: 'Moving Picture',
    eyebrow: 'Film, fashion, ads, and screen-led sound work',
    intro:
      'Selected sound design, score, foley, and audio integration work for screen-based projects.',
    items: [
      {
        title: "Don't Witch Me Now Gameplay",
        date: 'March 2026',
        role: 'Sound design and music composition',
        blurb: 'Gameplay feature from Don’t Witch Me Now, with sound design and music composition by Vinayak Arora.',
        href: 'https://vimeo.com/1185325506?fl=pl&fe=sh',
        image: 'https://vumbnail.com/1185325506.jpg',
      },
      {
        title: 'Innerspace Gameplay - Game Audio and Music Portfolio',
        date: 'June 23, 2024',
        role: 'Gameplay reel',
        blurb: 'Sound design, music composition, and audio integration using Logic Pro X, Unity, and FMOD.',
        href: 'https://youtu.be/0yA1k-tsfcQ',
        image:
          'https://media.journoportfolio.com/users/413008/images/922f0611-d611-4daa-8002-44ca80f203c2_max-600.jpg',
      },
      {
        title: 'VR Video | Fashion',
        date: 'March 21, 2024',
        role: 'Sound design for VR',
        blurb: 'A fashion-focused VR sound design piece.',
        href: 'https://youtu.be/GUIdbRZ8I54',
        image:
          'https://media.journoportfolio.com/users/413008/images/4181fce5-6970-4193-bfd7-73201d3d8dc7_max-600.jpg',
      },
      {
        title: 'Short Film Khwaab',
        date: 'May 10, 2021',
        role: 'Score, sound design, and foley',
        blurb: 'Score, sound design, and foley for a client short film via TeevraMa Studio.',
        href: 'https://www.youtube.com/watch?v=-mc0_TlhVhc',
        image:
          'https://media.journoportfolio.com/users/413008/images/2ce15937-124c-4410-ac6d-835afb8fd88f_max-600.jpg',
      },
      {
        title: 'Sound Design / Foley',
        date: 'May 10, 2021',
        role: 'Portfolio recreation',
        blurb: 'A portfolio sound design remake for a famous ad campaign.',
        href: 'https://www.youtube.com/watch?v=HHn6owNK-Uw',
        image:
          'https://media.journoportfolio.com/users/413008/images/1d7f229d-a4ad-4f55-9a84-b4510a601b9d_max-600.jpg',
      },
      {
        title: 'Digital Ad - Sound Design and Mix',
        date: 'May 10, 2021',
        role: 'Ad sound redesign',
        blurb: 'A full redesign of a famous ad’s sonic identity and mix.',
        href: 'https://www.youtube.com/watch?v=uLXB5mLphvI',
        image:
          'https://media.journoportfolio.com/users/413008/images/7d95c1aa-c367-4ad3-8ec9-cb7f2abac1b0_max-600.jpg',
      },
    ],
  },
  {
    id: 'students',
    label: 'Student Performances',
    eyebrow: 'Mentoring and recital work',
    intro:
      'Mentored performances and recital work shaped through artist development, direction, and production.',
    items: [
      {
        title: 'Kriti Sethia covers Easy on Me',
        date: 'October 15, 2022',
        role: 'Fall recital 2022',
        blurb: 'A performance by a 13-year-old student, produced, filmed, recorded, and mixed at TeevraMa Studio.',
        href: 'https://youtu.be/MQY2nrHHRk0',
        image:
          'https://media.journoportfolio.com/users/413008/images/ac9d59b2-d0fc-4486-a5b5-bdf2c74cd6bb_max-600.jpg',
        supportingLinks: [{ label: 'TeevraMa Studio', href: 'https://www.instagram.com/teevramastudio/' }],
      },
      {
        title: 'Crazy (Cover) | Summer Recital 22',
        date: 'June 21, 2022',
        role: 'Student performance',
        blurb: 'A recital cover highlighting mentorship and performance polish.',
        href: 'https://youtu.be/P5D4mGURCR8',
        image:
          'https://media.journoportfolio.com/users/413008/images/2493f1b5-baa3-441f-a2fc-42bced574459_max-600.jpg',
        supportingLinks: [{ label: 'TeevraMa Studio', href: 'https://www.instagram.com/teevramastudio/' }],
      },
    ],
  },
]

const games = [
  {
    title: 'Cluck Yeah',
    note: 'Download via Gamegrafter’s Collective.',
    image: 'https://media.journoportfolio.com/users/413008/images/102e8c4b-1218-4730-a589-6ff3c68b8e87.png',
    links: [
      {
        label: 'Play Store',
        href: 'https://play.google.com/store/apps/details?id=com.GamecraftersCollective.CluckYeah&pcampaignid=web_share',
      },
      {
        label: 'App Store',
        href: 'https://apps.apple.com/in/app/cluck-yeah-endless-flyer/id6737695893',
      },
    ],
  },
  {
    title: "Don't Witch Me Now",
    note: 'Play via Gamecrafters Collective on Itch.io.',
    image: '/images/dont-witch-me-now.png',
    links: [
      {
        label: 'Play on Itch.io',
        href: 'https://gamecrafterscollective.itch.io/dont-witch-me-now',
      },
    ],
  },
]

const listeningRoom = {
  playlist: 'https://open.spotify.com/embed/playlist/4ajl5hUTFsev0qqEiJrmhQ?si=ee606a00f17a4473&utm_source=oembed',
  vocalArrangements: [
    'https://open.spotify.com/embed/track/5Uzx2UcwkheIqUAJy9HpBw?si=ea1ccd864f5a46ef&utm_source=oembed',
    'https://open.spotify.com/embed/track/1YQxlAnSeIaKb7POP2y6Vm?si=c7395d40999d4e68&utm_source=oembed',
    'https://open.spotify.com/embed/track/7cX2eDkTm0RRpcQOyhkbO0?si=4fb5fb9d8%2B4fd4530&utm_source=oembed',
    'https://open.spotify.com/embed/track/4Jdktu4oqI3YQDAaAeE24R?si=2d49f85948464a19&utm_source=oembed',
  ],
  liveVideos: [
    {
      title: 'Moventhisizer: Turning Body Movement into Music | Live Exhibition',
      href: 'https://www.youtube.com/embed/3c4PBIxCvmA?feature=oembed',
    },
    {
      title: 'Jacob Collier - Three Christmas Songs (An Abbey Road Live-To-Vinyl Cut)',
      href: 'https://www.youtube.com/embed/ojQI3clg40o?feature=oembed',
    },
    {
      title: 'Queen Acapella | Tribute to Freddie Mercury | Live at TEDX IIIT Delhi',
      href: 'https://www.youtube.com/embed/--2P_crmRKI?feature=oembed',
    },
    {
      title: 'Linkin Park Acapella | A tribute to Chester Bennington | Live at TEDXDTU',
      href: 'https://www.youtube.com/embed/LpYtlVjOlk0?feature=oembed',
    },
    {
      title: 'Vinayak and Manas - Khwaja Mere Khwaja',
      href: 'https://www.youtube.com/embed/Zl6tg2QAb6A?feature=oembed',
    },
    {
      title: 'AR Rahman - Tu Hi Re (Live)',
      href: 'https://www.youtube.com/embed/A1YpkFZY008?feature=oembed',
    },
  ],
  audioMasters: [
    'https://open.spotify.com/embed/track/3XncC2LfuurDCrljYLRSsk?si=3a4bf2d5b79c4f90&utm_source=oembed',
    'https://open.spotify.com/embed/track/3yNi20rdbNlZiJ3WJ90KCm?si=04125b2d1a1%2B640a6&utm_source=oembed',
    'https://open.spotify.com/embed/track/6iCRkCjvcftrvalseM67VX?si=c4b1a6346d7e4%2B4fb&utm_source=oembed',
  ],
  production: [
    'https://open.spotify.com/embed/track/2Irmz3r0YhxeqgvfePAYlp?si=33e126f415684e04&utm_source=oembed',
    'https://open.spotify.com/embed/track/435ZpMDOMhgTovMiG7HW0y?si=67c3479625c041fb&utm_source=oembed',
    'https://open.spotify.com/embed/track/6Bzjz8l59MJUPMW1doUGMu?si=e05a205064724ad6&utm_source=oembed',
    'https://open.spotify.com/embed/track/1XqFhInrkxdsWiv6KGPrnw?si=062678ec002%2B04169&utm_source=oembed',
    'https://open.spotify.com/embed/track/6y2a5Xx2FWw5503LFYe4ej?si=20fcd9459aff%2B4ee8&utm_source=oembed',
  ],
}

const eotd = {
  title: 'EOTD - A Daily Moment of Music',
  intro:
    'EOTD stands for End Of The Day. For over five years, I\'ve been going live on Instagram to play music. It\'s also an excuse to spend time with my instruments, mostly my piano.',
  body: [
    'Some days I try a song differently, work out harmonies, or play around with an arrangement. Other days I just improvise and see where it goes.',
    'EOTD has crossed 1,825 days (5 years) now. Looking back through the sessions, I can hear how my playing and ideas have changed.',
  ],
  outro:
    'I keep recordings on YouTube and Instagram. You can watch a few below, or join me live on Instagram.',
  links: [
    { label: 'Watch on YouTube', href: 'https://www.youtube.com/@vinayakaroraeotd' },
    { label: 'Join on Instagram', href: 'https://www.instagram.com/vinayak.arora/' },
  ],
  sessions: [
    { year: 2024, href: 'https://www.youtube.com/watch?v=m1vHmpnnyjc', videoId: 'm1vHmpnnyjc', embed: 'https://www.youtube-nocookie.com/embed/m1vHmpnnyjc?rel=0', title: 'EOTD 1000! 🏆' },
    { year: 2023, href: 'https://www.youtube.com/watch?v=iDqfHxVzLc0', videoId: 'iDqfHxVzLc0', embed: 'https://www.youtube-nocookie.com/embed/iDqfHxVzLc0?rel=0', title: 'EOTD 400' },
    { year: 2026, href: 'https://www.youtube.com/watch?v=VsV_L125HqM', videoId: 'VsV_L125HqM', embed: 'https://www.youtube-nocookie.com/embed/VsV_L125HqM?rel=0', title: 'EOTD 1542 Part 2' },
    { year: 2025, href: 'https://www.youtube.com/watch?v=2nuQVzx9hhk', videoId: '2nuQVzx9hhk', embed: 'https://www.youtube-nocookie.com/embed/2nuQVzx9hhk?rel=0', title: 'EOTD 1379' },
    { year: 2025, href: 'https://www.youtube.com/watch?v=kR239UOPSIQ', videoId: 'kR239UOPSIQ', embed: 'https://www.youtube-nocookie.com/embed/kR239UOPSIQ?rel=0', title: 'EOTD 1296' },
    { year: 2022, href: 'https://www.youtube.com/watch?v=gEQcofBlL4c', videoId: 'gEQcofBlL4c', embed: 'https://www.youtube-nocookie.com/embed/gEQcofBlL4c?rel=0', title: 'EOTD 282' },
    { year: 2025, href: 'https://www.youtube.com/watch?v=BHOZTAa3yzc', videoId: 'BHOZTAa3yzc', embed: 'https://www.youtube-nocookie.com/embed/BHOZTAa3yzc?rel=0', title: 'EOTD 1289' },
    { year: 2025, href: 'https://www.youtube.com/watch?v=KLBqRQSg7-o', videoId: 'KLBqRQSg7-o', embed: 'https://www.youtube-nocookie.com/embed/KLBqRQSg7-o?rel=0', title: 'EOTD 1162' },
    { year: 2025, href: 'https://www.youtube.com/watch?v=0FoNn_UwjW4', videoId: '0FoNn_UwjW4', embed: 'https://www.youtube-nocookie.com/embed/0FoNn_UwjW4?rel=0', title: 'EOTD 1105' },
    { year: 2026, href: 'https://www.youtube.com/watch?v=9uvnHLkdPGM', videoId: '9uvnHLkdPGM', embed: 'https://www.youtube-nocookie.com/embed/9uvnHLkdPGM?rel=0', title: 'EOTD 1800' },
  ],
}

const reelVideos = collectReelVideos([
  ...featuredCollections.flatMap((collection) => collection.items.map((item) => ({ ...item, category: collection.label }))),
  ...listeningRoom.liveVideos.map((item) => ({ ...item, category: 'Live videos' })),
  ...eotd.sessions.map((item) => ({ ...item, category: 'EOTD' })),
])

const songChallenge = {
  id: '24-hour-song',
  title: 'I went live for 24 hours to make a song.',
  category: '24-hour song challenge',
  playlist: 'PLGj0j1LOQ7ybr5K_WW1i9kJloBUQqOhl2',
  firstVideo: 'hUWPryICxwc',
}

const guideEntries = [
  songChallenge,
  ...featuredCollections.flatMap(collection => collection.items.map((item, i) => ({
    ...item, id: `work-${collection.id}-${i}`, collection: collection.id, category: collection.label,
  }))),
  ...games.map((game, i) => ({ ...game, id: `game-${i}`, category: 'Gamecrafters Collective' })),
  ...listeningRoom.liveVideos.map((item, i) => ({ ...item, id: `live-${i}`, category: 'Live videos', live: true })),
  ...eotd.sessions.map(session => ({ ...session, id: 'archive-' + session.videoId, category: 'EOTD ' + session.year, session })),
  { id: 'vocal', panel: 'vocal', title: 'Vocal arrangements & a cappella', category: 'Listening Room' },
  { id: 'production', panel: 'production', title: 'Production & mixing', category: 'Listening Room' },
  { id: 'masters', panel: 'masters', title: 'Audio masters', category: 'Listening Room' },
]

const services = [
  'Sound Design',
  'Music Production',
  'Music Composition',
  'Mixing',
  'Mastering',
  'Dolby Atmos Mixing',
  'Game Sound Design',
  'Game Music',
]

const contactActions = [
  {
    title: 'Email',
    icon: 'email',
    body: 'For collaborations, commissions, teaching enquiries, and project conversations.',
    href: 'mailto:vinayakarorayt@gmail.com',
    cta: 'Send email',
  },
  {
    title: 'Instagram',
    icon: 'instagram',
    body: 'Follow current work, releases, and behind-the-scenes updates.',
    href: 'https://www.instagram.com/vinayak.arora/',
    cta: 'Open Instagram',
  },
  {
    title: 'LinkedIn',
    icon: 'linkedin',
    body: 'Connect for professional opportunities, studio work, and long-form profile details.',
    href: 'https://www.linkedin.com/in/vinayak-arora-26735312b/',
    cta: 'Open LinkedIn',
  },
]

const STORAGE_SOUND = 'vinay-portfolio-sound-enabled'
const STORAGE_EXPERIENCE = 'vinay-portfolio-experience-mode'
const STORAGE_THEME = 'vinay-portfolio-theme'
const NAV_ITEMS = [
  ['Featured', 'featured'],
  ['Listening Room', 'listening-room'],
  ['Games', 'games'],
  ['Services', 'services'],
  ['Contact', 'contact'],
]

function SoundIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path
        d="M5 14H2V10H5L10 6V18L5 14Z"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.7"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M14 9.5C15.3333 10.5 16 11.3333 16 12C16 12.6667 15.3333 13.5 14 14.5"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.7"
        strokeLinecap="round"
      />
      <path
        d="M16.75 7C18.9167 8.66667 20 10.3333 20 12C20 13.6667 18.9167 15.3333 16.75 17"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.7"
        strokeLinecap="round"
      />
    </svg>
  )
}

function AmbientIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path
        d="M9.75 5.5V14.6C9.15 14.2 8.38 14 7.45 14C5.48 14 4 15.01 4 16.45C4 17.89 5.48 18.9 7.45 18.9C9.46 18.9 10.95 17.78 10.95 16.1V8.8L18.8 7.1V12.95C18.2 12.55 17.43 12.35 16.5 12.35C14.53 12.35 13.05 13.36 13.05 14.8C13.05 16.24 14.53 17.25 16.5 17.25C18.51 17.25 20 16.13 20 14.45V4L9.75 5.5Z"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.7"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  )
}

function ThemeIcon({ dark }) {
  if (dark) {
    return (
      <svg viewBox="0 0 24 24" aria-hidden="true">
        <path
          d="M11 3.25C7 3.8 4 7.2 4 11.3C4 15.8 7.7 19.5 12.2 19.5C16.3 19.5 19.7 16.5 20.25 12.5C19 13.4 17.45 13.9 15.8 13.9C11.45 13.9 8 10.45 8 6.1C8 4.45 8.5 2.95 9.4 1.75C9.85 1.65 10.4 1.65 11 3.25Z"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.7"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    )
  }

  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <circle cx="12" cy="12" r="4.2" fill="none" stroke="currentColor" strokeWidth="1.7" />
      <path d="M12 2.75V5.1" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" />
      <path d="M12 18.9V21.25" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" />
      <path d="M21.25 12H18.9" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" />
      <path d="M5.1 12H2.75" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" />
      <path d="M18.55 5.45L16.9 7.1" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" />
      <path d="M7.1 16.9L5.45 18.55" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" />
      <path d="M18.55 18.55L16.9 16.9" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" />
      <path d="M7.1 7.1L5.45 5.45" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" />
    </svg>
  )
}

function MenuIcon({ open }) {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      {open ? (
        <>
          <path
            d="M6.5 6.5L17.5 17.5"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.8"
            strokeLinecap="round"
          />
          <path
            d="M17.5 6.5L6.5 17.5"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.8"
            strokeLinecap="round"
          />
        </>
      ) : (
        <>
          <path d="M4.5 7.5H19.5" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
          <path d="M4.5 12H19.5" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
          <path d="M4.5 16.5H19.5" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
        </>
      )}
    </svg>
  )
}

function RandomSoundIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path
        d="M4.5 7.5H7.2L9.8 10.2L12.7 6.8H19.5"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.7"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M16.4 5.3L19.5 6.8L16.4 8.3"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.7"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M4.5 16.5H7.2L9.8 13.8L12.7 17.2H19.5"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.7"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M16.4 15.7L19.5 17.2L16.4 18.7"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.7"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  )
}

function EmailIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path d="M3.5 6.5H20.5V17.5H3.5V6.5Z" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinejoin="round" />
      <path d="M4.5 7.5L12 13L19.5 7.5" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  )
}

function InstagramIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <rect x="4.25" y="4.25" width="15.5" height="15.5" rx="4.5" fill="none" stroke="currentColor" strokeWidth="1.7" />
      <circle cx="12" cy="12" r="3.7" fill="none" stroke="currentColor" strokeWidth="1.7" />
      <circle cx="17.1" cy="6.9" r="0.9" fill="currentColor" />
    </svg>
  )
}

function LinkedinIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path d="M6.2 9.1V18" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" />
      <path d="M6.2 6.2H6.21" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" />
      <path d="M11 18V9.1" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" />
      <path d="M11 11.7C11.65 10.2333 12.85 9.5 14.6 9.5C17.25 9.5 18.8 11.15 18.8 14.45V18" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  )
}

function CoffeeIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path d="M5 10H15.5V13.5C15.5 16.2614 13.2614 18.5 10.5 18.5C7.73858 18.5 5.5 16.2614 5.5 13.5V10Z" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinejoin="round" />
      <path d="M15.5 11H17.2C18.7464 11 20 12.2536 20 13.8C20 15.3464 18.7464 16.6 17.2 16.6H15.8" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M7.6 5.6C8.2 6.2 8.2 6.9 7.6 7.7" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" />
      <path d="M11 4.8C11.6 5.4 11.6 6.1 11 6.9" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" />
    </svg>
  )
}

function DocumentIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path d="M7 3.75H13.5L18 8.25V20.25H7V3.75Z" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinejoin="round" />
      <path d="M13.5 3.75V8.25H18" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinejoin="round" />
      <path d="M9.5 12H15.5" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" />
      <path d="M9.5 15.5H15.5" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" />
    </svg>
  )
}

function LinkIcon({ type }) {
  switch (type) {
    case 'email':
      return <EmailIcon />
    case 'instagram':
      return <InstagramIcon />
    case 'linkedin':
      return <LinkedinIcon />
    case 'coffee':
      return <CoffeeIcon />
    case 'document':
      return <DocumentIcon />
    default:
      return <ThemeIcon dark={false} />
  }
}

function PortfolioApp() {
  const shellRef = useRef(null)
  const engineRef = useRef(null)
  const randomSoundDeckRef = useRef([])
  const recentRandomSoundIndicesRef = useRef([])
  const randomSoundAudioCacheRef = useRef(new Map())
  const randomSoundCacheOrderRef = useRef([])
  const activeRandomSoundRef = useRef(null)
  const randomSoundFxContextRef = useRef(null)
  const randomSoundFxRef = useRef(null)
  const randomSoundSourceNodesRef = useRef(new Map())
  const heroAudioDataRef = useRef({
    active: false,
    level: 0,
    bass: 0,
    spectrum: Array.from({ length: 32 }, () => 0),
  })
  const [guide, setGuide] = useState(null)
  const [activeCollection, setActiveCollection] = useState(featuredCollections[0].id)
  const [activeAudioPanel, setActiveAudioPanel] = useState('live')
  const [isEotdOpen, setIsEotdOpen] = useState(false)
  const [archiveVisit, setArchiveVisit] = useState(0)
  const [activeEotdSession, setActiveEotdSession] = useState(() => eotd.sessions[1] ?? eotd.sessions[0])
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false)
  const [soundEnabled, setSoundEnabled] = useState(() => localStorage.getItem(STORAGE_SOUND) !== 'false')
  const [experienceMode, setExperienceMode] = useState(() => localStorage.getItem(STORAGE_EXPERIENCE) === 'true')
  const [themeMode, setThemeMode] = useState(() => localStorage.getItem(STORAGE_THEME) || 'light')
  const [activeSection, setActiveSection] = useState('top')
  const [randomSoundLibrary, setRandomSoundLibrary] = useState([])
  const [randomSoundFxControls, setRandomSoundFxControls] = useState(DEFAULT_RANDOM_SOUND_FX)
  const [isMobileFxLayout, setIsMobileFxLayout] = useState(() =>
    typeof window !== 'undefined' ? window.innerWidth <= 760 : false,
  )
  const [isFxUnitOpen, setIsFxUnitOpen] = useState(false)

  const ensureEngine = () => {
    if (!engineRef.current) {
      try {
        engineRef.current = new SiteAudioEngine()
        engineRef.current.setExperienceMode(experienceMode)
        if (soundEnabled) {
          engineRef.current.setEnabled(true, { silent: true }).catch((error) => {
            console.error('Audio enable failed:', error)
            setSoundEnabled(false)
          })
        }
      } catch (error) {
        console.error('Audio engine init failed:', error)
        return null
      }
    }
    return engineRef.current
  }

  useEffect(() => {
    const shell = shellRef.current
    if (!shell) {
      return undefined
    }

    const handlePointerMove = (event) => {
      const { clientX, clientY } = event
      shell.style.setProperty('--spotlight-x', `${clientX}px`)
      shell.style.setProperty('--spotlight-y', `${clientY}px`)
    }

    window.addEventListener('pointermove', handlePointerMove)
    return () => window.removeEventListener('pointermove', handlePointerMove)
  }, [])

  useEffect(() => {
    if (typeof window === 'undefined') {
      return undefined
    }

    const handleResize = () => {
      const mobileViewport = window.innerWidth <= 760
      setIsMobileFxLayout(mobileViewport)
    }

    handleResize()
    window.addEventListener('resize', handleResize)
    return () => window.removeEventListener('resize', handleResize)
  }, [])

  useEffect(() => {
    localStorage.setItem(STORAGE_SOUND, String(soundEnabled))
    if (engineRef.current) {
      engineRef.current.setEnabled(soundEnabled).catch((error) => {
        console.error('Audio enable failed:', error)
        setSoundEnabled(false)
      })
    }
  }, [soundEnabled])

  useEffect(() => {
    if (soundEnabled) {
      ensureEngine()
    }
  }, [soundEnabled])

  useEffect(() => {
    localStorage.setItem(STORAGE_EXPERIENCE, String(experienceMode))
    engineRef.current?.setExperienceMode(experienceMode)
  }, [experienceMode])

  useEffect(() => {
    localStorage.setItem(STORAGE_THEME, themeMode)
    document.documentElement.dataset.theme = themeMode
  }, [themeMode])

  useEffect(() => {
    engineRef.current?.setSection(activeSection)
  }, [activeSection, soundEnabled])

  useEffect(() => {
    const updateScrollProgress = () => {
      const scrollable = document.documentElement.scrollHeight - window.innerHeight
      const progress = scrollable > 0 ? window.scrollY / scrollable : 0
      engineRef.current?.setScrollProgress(progress)
    }

    updateScrollProgress()
    window.addEventListener('scroll', updateScrollProgress, { passive: true })
    window.addEventListener('resize', updateScrollProgress)

    return () => {
      window.removeEventListener('scroll', updateScrollProgress)
      window.removeEventListener('resize', updateScrollProgress)
    }
  }, [])

  useEffect(() => {
    const ids = ['top', 'featured', 'listening-room', 'games', 'services', 'contact']
    const elements = ids.map((id) => document.getElementById(id)).filter(Boolean)

    // Large collections can be many viewports tall. Follow a reading line, not % visible.
    const updateSection = () => {
      const bottom = window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 2
      const section = bottom ? elements.at(-1) : elements.findLast(el =>
        el.getBoundingClientRect().top <= window.innerHeight * 0.4)
      setActiveSection(section?.id || 'top')
    }
    updateSection()
    window.addEventListener('scroll', updateSection, { passive: true })
    window.addEventListener('resize', updateSection)
    return () => {
      window.removeEventListener('scroll', updateSection)
      window.removeEventListener('resize', updateSection)
    }
  }, [])

  useEffect(() => {
    const previousOverflow = document.body.style.overflow

    if (isMobileMenuOpen) {
      document.body.style.overflow = 'hidden'
    }

    return () => {
      document.body.style.overflow = previousOverflow
    }
  }, [isMobileMenuOpen])

  useEffect(() => {
    if (typeof window === 'undefined') {
      return undefined
    }

    let cancelled = false

    const loadRandomSoundManifest = async () => {
      try {
        const response = await fetch(RANDOM_SOUND_MANIFEST_PATH, { cache: 'no-store' })
        if (!response.ok) {
          throw new Error(`Manifest request failed with ${response.status}`)
        }

        const manifest = await response.json()
        if (!Array.isArray(manifest) || cancelled) {
          return
        }

        const sanitized = manifest
          .map((entry) => {
            if (typeof entry === 'string') {
              return { label: entry, src: entry }
            }
            if (entry && typeof entry.src === 'string') {
              return {
                label: typeof entry.label === 'string' && entry.label.trim() ? entry.label : entry.src,
                src: entry.src,
              }
            }
            return null
          })
          .filter(Boolean)

        setRandomSoundLibrary(sanitized)
      } catch (error) {
        console.error('Failed to load random sound manifest:', error)
        setRandomSoundLibrary([])
      }
    }

    loadRandomSoundManifest()

    return () => {
      cancelled = true
    }
  }, [])

  useEffect(() => {
    if (typeof window === 'undefined') {
      return undefined
    }

    randomSoundDeckRef.current = shuffleIndices(randomSoundLibrary.length)
    recentRandomSoundIndicesRef.current = []
    activeRandomSoundRef.current?.pause()
    if (activeRandomSoundRef.current) {
      activeRandomSoundRef.current.currentTime = 0
    }
    activeRandomSoundRef.current = null

    if (!randomSoundLibrary.length || typeof Audio === 'undefined') {
      return undefined
    }

    const idleSchedule =
      typeof window.requestIdleCallback === 'function'
        ? window.requestIdleCallback
        : (callback) => window.setTimeout(() => callback({ didTimeout: false, timeRemaining: () => 0 }), 240)
    const idleCancel =
      typeof window.cancelIdleCallback === 'function'
        ? window.cancelIdleCallback
        : (handle) => window.clearTimeout(handle)

    const warmCount = Math.min(8, randomSoundLibrary.length)
    const warmIndices = shuffleIndices(randomSoundLibrary.length).slice(0, warmCount)
    const warmHandle = idleSchedule(() => {
      warmIndices.forEach((index) => {
        const clip = randomSoundLibrary[index]
        if (!clip) {
          return
        }
        const existing = randomSoundAudioCacheRef.current.get(clip.src)
        const audio = existing ?? new Audio(clip.src)
        audio.preload = 'metadata'
        if (!existing) {
          randomSoundAudioCacheRef.current.set(clip.src, audio)
          randomSoundCacheOrderRef.current.push(clip.src)
        }
      })
    })

    return () => {
      idleCancel(warmHandle)
    }
  }, [randomSoundLibrary])

  useEffect(
    () => () => {
      randomSoundAudioCacheRef.current.forEach((audio) => {
        audio.pause()
        audio.src = ''
      })
      randomSoundAudioCacheRef.current.clear()
      randomSoundCacheOrderRef.current = []
      activeRandomSoundRef.current = null
      randomSoundDeckRef.current = []
      recentRandomSoundIndicesRef.current = []
      randomSoundSourceNodesRef.current.forEach((sourceNode) => {
        try {
          sourceNode.disconnect()
        } catch {}
      })
      randomSoundSourceNodesRef.current.clear()
      if (randomSoundFxRef.current?.lfo) {
        try {
          randomSoundFxRef.current.lfo.stop()
        } catch {}
      }
      if (randomSoundFxRef.current?.chorusLfo) {
        try {
          randomSoundFxRef.current.chorusLfo.stop()
        } catch {}
      }
      if (randomSoundFxRef.current?.ringOscillator) {
        try {
          randomSoundFxRef.current.ringOscillator.stop()
        } catch {}
      }
      if (randomSoundFxRef.current?.lfoGain) {
        try {
          randomSoundFxRef.current.lfoGain.disconnect()
        } catch {}
      }
      randomSoundFxRef.current = null
      randomSoundFxContextRef.current?.close().catch(() => {})
      randomSoundFxContextRef.current = null
      engineRef.current?.dispose()
      engineRef.current = null
    },
    [],
  )

  const activeSectionData = useMemo(
    () => featuredCollections.find((section) => section.id === activeCollection) ?? featuredCollections[0],
    [activeCollection],
  )

  const audioPanels = useMemo(
    () => ({
      vocal: listeningRoom.vocalArrangements,
      masters: listeningRoom.audioMasters,
      production: listeningRoom.production,
      live: listeningRoom.liveVideos,
    }),
    [],
  )

  const audioTitles = {
    vocal: 'Vocal Arrangements & A capella Pieces',
    masters: 'Audio Masters',
    production: 'Production, Mix & Masters',
    live: 'Live Videos',
  }

  const currentNavTarget = activeSection === 'top' ? 'featured' : activeSection
  const footerLinks = [
    { label: 'Instagram', href: 'https://www.instagram.com/vinayak.arora/', icon: 'instagram' },
    { label: 'LinkedIn', href: 'https://www.linkedin.com/in/vinayak-arora-26735312b/', icon: 'linkedin' },
    { label: 'Buy Me a Coffee', href: 'https://buymeacoffee.com/vinayakarora', icon: 'coffee' },
    { label: 'Creative CV', href: '/cv/index.html', icon: 'document' },
    {
      label: 'Resume PDF',
      href: '/cv/Vinayak_Arora_Creative_CV.pdf',
      icon: 'document',
    },
  ]

  const attachHover = (index = 0) => ({
    onMouseEnter: () => engineRef.current?.playHover(index),
    onFocus: () => engineRef.current?.playHover(index),
  })

  const handleSoundToggle = async () => {
    const engine = ensureEngine()
    if (!engine) return
    const nextValue = !soundEnabled
    try {
      await engine.setEnabled(nextValue)
      setSoundEnabled(nextValue)
      if (nextValue) {
        engine.playClick()
      }
    } catch (error) {
      console.error('Sound toggle failed:', error)
      setSoundEnabled(false)
    }
  }

  const handleExperienceToggle = () => {
    if (!ensureEngine()) return
    setExperienceMode((current) => !current)
  }

  const handleActionClick = (event) => {
    event?.stopPropagation?.()
    ensureEngine()?.playClick()
  }

  const handleSectionNav = (sectionId) => {
    ensureEngine()?.playClick()
    setIsMobileMenuOpen(false)
    document.getElementById(sectionId)?.scrollIntoView({ behavior: 'smooth', block: 'start' })
  }

  const handleCollectionSwitch = (sectionId) => {
    const engine = ensureEngine()
    engine?.playDropdown()
    setActiveCollection(sectionId)
  }

  const handleAudioSwitch = (panel) => {
    const engine = ensureEngine()
    engine?.playDropdown()
    setActiveAudioPanel(panel)
  }

  const handleThemeToggle = () => {
    ensureEngine()
    setThemeMode((current) => (current === 'dark' ? 'light' : 'dark'))
  }

  const getOrCreateRandomAudio = (src) => {
    const existing = randomSoundAudioCacheRef.current.get(src)
    if (existing) {
      return existing
    }

    if (typeof Audio === 'undefined') {
      return null
    }

    const audio = new Audio(src)
    audio.preload = 'metadata'
    randomSoundAudioCacheRef.current.set(src, audio)
    randomSoundCacheOrderRef.current.push(src)

    const maxCacheSize = 40
    while (randomSoundCacheOrderRef.current.length > maxCacheSize) {
      const oldestSrc = randomSoundCacheOrderRef.current.shift()
      if (!oldestSrc || oldestSrc === src) {
        continue
      }
      const oldestAudio = randomSoundAudioCacheRef.current.get(oldestSrc)
      if (!oldestAudio || oldestAudio === activeRandomSoundRef.current) {
        randomSoundCacheOrderRef.current.push(oldestSrc)
        break
      }
      const oldestSource = randomSoundSourceNodesRef.current.get(oldestAudio)
      if (oldestSource) {
        try {
          oldestSource.disconnect()
        } catch {}
        randomSoundSourceNodesRef.current.delete(oldestAudio)
      }
      oldestAudio.pause()
      oldestAudio.src = ''
      randomSoundAudioCacheRef.current.delete(oldestSrc)
    }

    return audio
  }

  const applyRandomSoundFxControls = (
    controls,
    context = randomSoundFxContextRef.current,
    fxNodes = randomSoundFxRef.current,
  ) => {
    if (!context || !fxNodes) {
      return
    }

    const safeDelay = Math.max(0.04, Math.min(0.42, controls.delay))
    const safeReverb = Math.max(0, Math.min(1, controls.reverb))
    const safeModulation = Math.max(0, Math.min(1, controls.modulation))
    const safeModulationRate = Math.max(0, Math.min(1, controls.modulationRate ?? DEFAULT_RANDOM_SOUND_FX.modulationRate))
    const modulationMix = safeModulation
    const chorusRateHz = 0.18 + safeModulationRate * 7.2
    const ringRateHz = 18 + safeModulationRate * 300
    const chorusDepthSeconds = 0.001 + safeModulation * 0.018

    fxNodes.delay.delayTime.setTargetAtTime(safeDelay, context.currentTime, 0.03)
    fxNodes.feedback.gain.setTargetAtTime(0.1 + safeDelay * 0.74, context.currentTime, 0.03)
    fxNodes.wetGain.gain.setTargetAtTime(0.04 + safeDelay * 0.42, context.currentTime, 0.03)
    fxNodes.reverbSend.gain.setTargetAtTime(0.08 + safeReverb * 1.42, context.currentTime, 0.03)
    fxNodes.reverbGain.gain.setTargetAtTime(safeReverb * 1.16, context.currentTime, 0.03)
    fxNodes.chorusDelay.delayTime.setTargetAtTime(0.012 + safeModulation * 0.018, context.currentTime, 0.03)
    fxNodes.chorusLfoGain.gain.setTargetAtTime(chorusDepthSeconds, context.currentTime, 0.04)
    fxNodes.chorusMix.gain.setTargetAtTime(0.02 + safeModulation * 0.46, context.currentTime, 0.05)
    fxNodes.ringGain.gain.setTargetAtTime(0.16 + safeModulation * 0.26, context.currentTime, 0.05)
    fxNodes.ringDepth.gain.setTargetAtTime(safeModulation * 0.95, context.currentTime, 0.04)
    fxNodes.ringMix.gain.setTargetAtTime(0.01 + safeModulation * 0.23, context.currentTime, 0.05)
    fxNodes.lfoGain.gain.setTargetAtTime(safeModulation * 0.06, context.currentTime, 0.03)
    fxNodes.lfo.frequency.setTargetAtTime(chorusRateHz, context.currentTime, 0.05)
    fxNodes.filterLfoGain.gain.setTargetAtTime(90 + modulationMix * 2800, context.currentTime, 0.05)
    fxNodes.chorusLfo.frequency.setTargetAtTime(chorusRateHz, context.currentTime, 0.05)
    fxNodes.ringOscillator.frequency.setTargetAtTime(ringRateHz, context.currentTime, 0.05)
    fxNodes.toneFilter.frequency.setTargetAtTime(
      1800 + (safeReverb * 3200),
      context.currentTime,
      0.05,
    )
  }

  const ensureRandomSoundFx = async () => {
    if (typeof window === 'undefined') {
      return null
    }

    const AudioContextClass = window.AudioContext || window.webkitAudioContext
    if (!AudioContextClass) {
      return null
    }

    if (!randomSoundFxContextRef.current) {
      randomSoundFxContextRef.current = new AudioContextClass()
    }

    const context = randomSoundFxContextRef.current
    if (context.state === 'suspended') {
      await context.resume()
    }

    if (!randomSoundFxRef.current) {
      const masterGain = context.createGain()
      const limiter = context.createDynamicsCompressor()
      const limiterOutput = context.createGain()
      const dryGain = context.createGain()
      const fxInputGain = context.createGain()
      const delay = context.createDelay(0.6)
      const feedback = context.createGain()
      const wetGain = context.createGain()
      const convolver = context.createConvolver()
      const reverbSend = context.createGain()
      const reverbGain = context.createGain()
      const chorusDelay = context.createDelay(0.12)
      const chorusMix = context.createGain()
      const chorusLfo = context.createOscillator()
      const chorusLfoGain = context.createGain()
      const ringGain = context.createGain()
      const ringMix = context.createGain()
      const ringOscillator = context.createOscillator()
      const ringDepth = context.createGain()
      const toneFilter = context.createBiquadFilter()
      const lfo = context.createOscillator()
      const lfoGain = context.createGain()
      const filterLfoGain = context.createGain()

      masterGain.gain.value = 0.26
      limiter.threshold.value = -20
      limiter.knee.value = 8
      limiter.ratio.value = 14
      limiter.attack.value = 0.003
      limiter.release.value = 0.18
      limiterOutput.gain.value = 0.86
      dryGain.gain.value = 0.62
      fxInputGain.gain.value = 0.34
      delay.delayTime.value = DEFAULT_RANDOM_SOUND_FX.delay
      feedback.gain.value = 0.1 + (DEFAULT_RANDOM_SOUND_FX.delay * 0.74)
      wetGain.gain.value = 0.04 + (DEFAULT_RANDOM_SOUND_FX.delay * 0.42)
      reverbSend.gain.value = 0.08 + (DEFAULT_RANDOM_SOUND_FX.reverb * 1.42)
      reverbGain.gain.value = DEFAULT_RANDOM_SOUND_FX.reverb * 1.16
      chorusDelay.delayTime.value = 0.012 + (DEFAULT_RANDOM_SOUND_FX.modulation * 0.018)
      chorusMix.gain.value = 0.02 + (DEFAULT_RANDOM_SOUND_FX.modulation * 0.46)
      chorusLfo.type = 'sine'
      chorusLfo.frequency.value = 0.18 + (DEFAULT_RANDOM_SOUND_FX.modulationRate * 7.2)
      chorusLfoGain.gain.value = 0.001 + (DEFAULT_RANDOM_SOUND_FX.modulation * 0.018)
      ringGain.gain.value = 0.16 + (DEFAULT_RANDOM_SOUND_FX.modulation * 0.26)
      ringMix.gain.value = 0.01 + (DEFAULT_RANDOM_SOUND_FX.modulation * 0.23)
      ringOscillator.type = 'sine'
      ringOscillator.frequency.value = 18 + (DEFAULT_RANDOM_SOUND_FX.modulationRate * 300)
      ringDepth.gain.value = DEFAULT_RANDOM_SOUND_FX.modulation * 0.95
      toneFilter.type = 'lowpass'
      toneFilter.frequency.value = 1800 + (DEFAULT_RANDOM_SOUND_FX.reverb * 3200)
      toneFilter.Q.value = 0.4
      convolver.buffer = createImpulseResponse(context)

      lfo.type = 'sine'
      lfo.frequency.value = 0.18 + (DEFAULT_RANDOM_SOUND_FX.modulationRate * 7.2)
      lfoGain.gain.value = DEFAULT_RANDOM_SOUND_FX.modulation * 0.06
      filterLfoGain.gain.value = 90 + (DEFAULT_RANDOM_SOUND_FX.modulation * 2800)

      dryGain.connect(masterGain)
      fxInputGain.connect(toneFilter)
      toneFilter.connect(delay)
      toneFilter.connect(reverbSend)
      toneFilter.connect(chorusDelay)
      toneFilter.connect(ringGain)
      reverbSend.connect(convolver)
      chorusDelay.connect(chorusMix)
      ringGain.connect(ringMix)
      delay.connect(feedback)
      feedback.connect(delay)
      delay.connect(wetGain)
      delay.connect(convolver)
      convolver.connect(reverbGain)
      wetGain.connect(masterGain)
      reverbGain.connect(masterGain)
      chorusMix.connect(masterGain)
      ringMix.connect(masterGain)
      masterGain.connect(limiter)
      limiter.connect(limiterOutput)
      limiterOutput.connect(context.destination)
      lfo.connect(lfoGain)
      lfoGain.connect(delay.delayTime)
      lfo.connect(filterLfoGain)
      filterLfoGain.connect(toneFilter.frequency)
      chorusLfo.connect(chorusLfoGain)
      chorusLfoGain.connect(chorusDelay.delayTime)
      ringOscillator.connect(ringDepth)
      ringDepth.connect(ringGain.gain)
      lfo.start()
      chorusLfo.start()
      ringOscillator.start()

      randomSoundFxRef.current = {
        masterGain,
        limiter,
        limiterOutput,
        dryGain,
        fxInputGain,
        delay,
        feedback,
        wetGain,
        convolver,
        reverbSend,
        reverbGain,
        chorusDelay,
        chorusMix,
        chorusLfo,
        chorusLfoGain,
        ringGain,
        ringMix,
        ringOscillator,
        ringDepth,
        toneFilter,
        lfo,
        lfoGain,
        filterLfoGain,
      }

      applyRandomSoundFxControls(randomSoundFxControls, context, randomSoundFxRef.current)
    }

    return randomSoundFxRef.current
  }

  const handleRandomSoundFxControlChange = (key, value) => {
    const nextControls = {
      ...randomSoundFxControls,
      [key]: value,
    }

    setRandomSoundFxControls(nextControls)
    applyRandomSoundFxControls(nextControls)
  }

  const handleRandomSoundFxReset = () => {
    ensureEngine()?.playClick()
    setRandomSoundFxControls(DEFAULT_RANDOM_SOUND_FX)
    applyRandomSoundFxControls(DEFAULT_RANDOM_SOUND_FX)
  }

  const handleFxUnitToggle = () => {
    ensureEngine()?.playClick()
    setIsFxUnitOpen((current) => !current)
  }

  const handleRandomSoundPlay = async () => {
    const poolSize = randomSoundLibrary.length
    if (!poolSize) {
      return
    }

    let hasFxChain = false
    let fxNodes = null

    try {
      fxNodes = await ensureRandomSoundFx()
      hasFxChain = Boolean(fxNodes)
    } catch (error) {
      console.error('Random sound FX init failed:', error)
    }

    const recentLimit = Math.max(3, Math.min(9, poolSize - 1))

    if (!randomSoundDeckRef.current.length) {
      randomSoundDeckRef.current = shuffleIndices(poolSize)
    }

    let nextIndex = randomSoundDeckRef.current.pop()
    let safety = poolSize * 3

    while (
      poolSize > 1 &&
      typeof nextIndex === 'number' &&
      recentRandomSoundIndicesRef.current.includes(nextIndex) &&
      safety > 0
    ) {
      if (!randomSoundDeckRef.current.length) {
        randomSoundDeckRef.current = shuffleIndices(poolSize)
      }
      randomSoundDeckRef.current.unshift(nextIndex)
      nextIndex = randomSoundDeckRef.current.pop()
      safety -= 1
    }

    if (typeof nextIndex !== 'number') {
      nextIndex = 0
    }

    const nextClip = randomSoundLibrary[nextIndex]
    if (!nextClip?.src) {
      return
    }

    const nextAudio = getOrCreateRandomAudio(nextClip.src)
    if (!nextAudio) {
      return
    }

    if (activeRandomSoundRef.current && activeRandomSoundRef.current !== nextAudio) {
      activeRandomSoundRef.current.pause()
      activeRandomSoundRef.current.currentTime = 0
    }

    nextAudio.volume = hasFxChain ? 1 : RANDOM_SOUND_FALLBACK_VOLUME
    nextAudio.currentTime = 0

    if (hasFxChain && fxNodes && !randomSoundSourceNodesRef.current.has(nextAudio)) {
      const sourceNode = randomSoundFxContextRef.current.createMediaElementSource(nextAudio)
      sourceNode.connect(fxNodes.dryGain)
      sourceNode.connect(fxNodes.fxInputGain)
      randomSoundSourceNodesRef.current.set(nextAudio, sourceNode)
    }

    nextAudio.play().catch((error) => {
      console.error('Random sound playback failed:', error)
    })
    activeRandomSoundRef.current = nextAudio

    recentRandomSoundIndicesRef.current = [
      ...recentRandomSoundIndicesRef.current.filter((index) => index !== nextIndex),
      nextIndex,
    ].slice(-recentLimit)
  }

  const handleMobileMenuToggle = () => {
    ensureEngine()?.playClick()
    setIsMobileMenuOpen((current) => !current)
  }

  const handleEotdToggle = () => {
    ensureEngine()?.playClick()
    setIsEotdOpen((current) => !current)
  }

  const visit = (entry) => {
    setGuide(null)
    if (entry.collection) setActiveCollection(entry.collection)
    if (entry.panel || entry.live) setActiveAudioPanel(entry.panel || 'live')
    if (entry.id === 'archive' || entry.session) {
      setIsEotdOpen(true)
      setArchiveVisit(number => number + 1)
    }
    if (entry.session) setActiveEotdSession(entry.session)
    const id = entry.session ? 'archive' : entry.panel ? 'listening-collection' : entry.id
    requestAnimationFrame(() => {
      const target = document.getElementById(id)
      target?.focus({ preventScroll: true })
      target?.scrollIntoView({ block: id === 'archive' ? 'start' : 'center', behavior: 'instant' })
    })
  }

  const handleGlobalClick = (event) => {
    if (!(event.target instanceof Element)) {
      return
    }

    const interactive = event.target.closest('a, button, [role="button"]')
    if (!interactive) {
      return
    }

    if (interactive.closest('.site-header')) {
      return
    }

    if (interactive instanceof HTMLElement && interactive.dataset.soundVariant === 'random') {
      return
    }

    ensureEngine()?.playClick()
  }

  useEffect(() => {
    applyRandomSoundFxControls(randomSoundFxControls)
  }, [randomSoundFxControls])

  const isFxUnitCollapsed = !isFxUnitOpen
  const isHeroScenePreview = typeof window !== 'undefined'
    && new URLSearchParams(window.location.search).get('view') === '3d'

  if (isHeroScenePreview) {
    return (
      <main className="hero-scene-preview" aria-label="3D music scene preview">
        <HeroScene
          soundEnabled={soundEnabled} dark={themeMode === 'dark'}
        />
        <p className="hero-scene-instructions">
          Touch the pixels to reveal the studio
        </p>
      </main>
    )
  }

  return (
    <div className="portfolio-shell" ref={shellRef} onClickCapture={handleGlobalClick}>
      <VideoReelPhone videos={reelVideos} />
      {guide && <AstraGuide pet={guide} entries={guideEntries} onVisit={visit} onClose={() => setGuide(null)} />}
      <div className={`random-fx-unit${isFxUnitCollapsed ? ' collapsed' : ''}`} aria-label="Random sound effects unit">
        <div className="random-fx-unit-head">
          <div>
            <p className="panel-label">FX unit</p>
            <strong>Shape the random sound</strong>
          </div>
          <div className="random-fx-head-actions">
            <button
              type="button"
              className="random-fx-toggle"
              aria-expanded={!isFxUnitCollapsed}
              onClick={handleFxUnitToggle}
            >
              {isFxUnitCollapsed ? 'FX unit' : 'Hide FX'}
            </button>
            <button type="button" className="random-fx-reset" onClick={handleRandomSoundFxReset}>
              Reset
            </button>
          </div>
        </div>

        <div className="random-fx-grid">
          <label className="random-fx-control">
            <span className="random-fx-label-row">
              <span>Delay</span>
              <strong>{Math.round((randomSoundFxControls.delay / 0.42) * 100)}%</strong>
            </span>
            <input
              type="range"
              min="0.04"
              max="0.42"
              step="0.01"
              value={randomSoundFxControls.delay}
              onChange={(event) => handleRandomSoundFxControlChange('delay', Number(event.target.value))}
            />
          </label>

          <label className="random-fx-control">
            <span className="random-fx-label-row">
              <span>Reverb</span>
              <strong>{Math.round(randomSoundFxControls.reverb * 100)}%</strong>
            </span>
            <input
              type="range"
              min="0"
              max="1"
              step="0.01"
              value={randomSoundFxControls.reverb}
              onChange={(event) => handleRandomSoundFxControlChange('reverb', Number(event.target.value))}
            />
          </label>

          <label className="random-fx-control">
            <span className="random-fx-label-row">
              <span>Modulation</span>
              <strong>{Math.round(randomSoundFxControls.modulation * 100)}%</strong>
            </span>
            <input
              type="range"
              min="0"
              max="1"
              step="0.001"
              value={randomSoundFxControls.modulation}
              onChange={(event) => handleRandomSoundFxControlChange('modulation', Number(event.target.value))}
            />
          </label>

          <label className="random-fx-control">
            <span className="random-fx-label-row">
              <span>Mod rate</span>
              <strong>{Math.round((0.18 + randomSoundFxControls.modulationRate * 7.2) * 10) / 10} Hz</strong>
            </span>
            <input
              type="range"
              min="0"
              max="1"
              step="0.001"
              value={randomSoundFxControls.modulationRate}
              onChange={(event) => handleRandomSoundFxControlChange('modulationRate', Number(event.target.value))}
            />
          </label>
        </div>
      </div>

      <div className="audio-dock">
        <button
          type="button"
          className={`audio-chip icon-chip${soundEnabled ? ' active' : ''}`}
          onClick={handleSoundToggle}
          aria-pressed={soundEnabled}
          aria-label={soundEnabled ? 'Turn sound off' : 'Turn sound on'}
          title={soundEnabled ? 'Sound on' : 'Sound off'}
        >
          <SoundIcon />
          <span className="sr-only">{soundEnabled ? 'Sound on' : 'Sound off'}</span>
        </button>
        <button
          type="button"
          className={`audio-chip secondary icon-chip${experienceMode ? ' active' : ''}`}
          onClick={handleExperienceToggle}
          aria-pressed={experienceMode}
          aria-label={experienceMode ? 'Turn audio experience off' : 'Turn audio experience on'}
          title={experienceMode ? 'Adaptive soundtrack on' : 'Adaptive soundtrack off'}
        >
          <AmbientIcon />
          <span className="sr-only">{experienceMode ? 'Audio experience on' : 'Audio experience off'}</span>
        </button>
        <button
          type="button"
          className={`audio-chip icon-chip${themeMode === 'dark' ? ' active' : ''}`}
          onClick={handleThemeToggle}
          aria-pressed={themeMode === 'dark'}
          aria-label={themeMode === 'dark' ? 'Switch to light theme' : 'Switch to dark theme'}
          title={themeMode === 'dark' ? 'Dark theme on' : 'Light theme on'}
        >
          <ThemeIcon dark={themeMode === 'dark'} />
          <span className="sr-only">{themeMode === 'dark' ? 'Dark theme on' : 'Light theme on'}</span>
        </button>
      </div>

      <div className="portfolio-layout">
        <header className={`site-header${isMobileMenuOpen ? ' menu-open' : ''}`}>
          <div className="site-header-bar">
            <button
              type="button"
              className="brand brand-button"
              aria-label="Vinayak Arora portfolio home"
              onClick={() => handleSectionNav('top')}
              {...attachHover(0)}
            >
              <span className="brand-mark brand-photo-mark">
                <img src="/images/radisson-blu-upright.jpg" alt="Vinayak Arora performing live" />
              </span>
              <span className="brand-copy">
                <strong>Vinayak Arora</strong>
                <span>Composer, producer, sound designer</span>
              </span>
            </button>

            <button
              type="button"
              className="header-sound-button"
              onClick={handleRandomSoundPlay}
              aria-label="Play a new random sound"
              title="Play a new sound"
            >
              <RandomSoundIcon />
              <span>Play a new sound</span>
            </button>

            <button
              type="button"
              className={`menu-toggle${isMobileMenuOpen ? ' open' : ''}`}
              aria-label={isMobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
              aria-expanded={isMobileMenuOpen}
              onClick={handleMobileMenuToggle}
            >
              <MenuIcon open={isMobileMenuOpen} />
            </button>

            {isMobileMenuOpen ? (
              <button
                type="button"
                className="mobile-nav-scrim"
                aria-label="Close navigation menu"
                onClick={handleMobileMenuToggle}
              />
            ) : null}

            <nav className={`site-nav${isMobileMenuOpen ? ' open' : ''}`} aria-label="Primary">
              {NAV_ITEMS.map(([label, sectionId], index) => (
                <button
                  key={label}
                  type="button"
                  className={`site-nav-link${currentNavTarget === sectionId ? ' active' : ''}`}
                  onClick={() => handleSectionNav(sectionId)}
                  {...attachHover(index + 1)}
                >
                  {label}
                </button>
              ))}
            </nav>
          </div>
        </header>

        <div className="content-column">
      <main>
        <section className="hero-section hero-section--pixels" id="top">
          <HeroScene soundEnabled={soundEnabled} dark={themeMode === 'dark'} onGuide={setGuide} />
          <div className="pixel-hero-copy">
            <p className="eyebrow">Composer, producer, sound designer</p>
            <h1><span>Vinayak</span>{' '}<span>Arora</span></h1>
            <p>Music, sound, teaching, and interactive audio. Original work, shared discoveries, and a studio you can play.</p>

            <div className="hero-actions">
              <a className="primary-button" href="#featured" onClick={handleActionClick} {...attachHover(2)}>
                View featured work
              </a>
              <a className="secondary-button" href="#contact" onClick={handleActionClick} {...attachHover(3)}>
                Get in touch
              </a>
            </div>
          </div>

        </section>

        <section className="featured-section" id="featured">
          <div className="section-heading">
            <p className="eyebrow">Featured work</p>
          </div>

          <div className="filter-bar" role="tablist" aria-label="Portfolio sections">
            {featuredCollections.map((section, index) => (
              <button
                key={section.id}
                type="button"
                className={`filter-chip${section.id === activeCollection ? ' active' : ''}`}
                onClick={() => handleCollectionSwitch(section.id)}
                data-sound-variant="random"
                {...attachHover(index + 12)}
              >
                {section.label}
              </button>
            ))}
          </div>

          <div className="active-collection">
            <div className="collection-copy">
              <p className="collection-eyebrow">{activeSectionData.eyebrow}</p>
              <h3>{activeSectionData.label}</h3>
              <p>{activeSectionData.intro}</p>
            </div>

            <div className="collection-grid">
              {activeSectionData.items.map((item, index) => (
                <article className="work-card" id={`work-${activeCollection}-${index}`} tabIndex={-1} key={item.title} {...attachHover(index + 20)}>
                  <div className="work-cover">
                    <div className="work-cover-media">
                      <img className="work-cover-image" src={item.image} alt={item.title} loading="lazy" decoding="async" />
                    </div>
                    <span>{item.role}</span>
                  </div>
                  <div className="work-copy">
                    <div className="work-meta">
                      <strong>{item.title}</strong>
                      <span>{item.date}</span>
                    </div>
                    <p>{item.blurb}</p>
                    <div className="work-links">
                      <a href={item.href} target="_blank" rel="noreferrer" onClick={handleActionClick}>
                        Open project
                      </a>
                      {item.supportingLinks?.map((link) => (
                        <a
                          key={link.label}
                          href={link.href}
                          target="_blank"
                          rel="noreferrer"
                          onClick={handleActionClick}
                        >
                          {link.label}
                        </a>
                      ))}
                    </div>
                  </div>
                </article>
              ))}
            </div>
          </div>
        </section>

        <section className="listening-section" id="listening-room">
          <div className="section-heading">
            <p className="eyebrow">Listening room</p>
            <h2>Listen across vocal arrangements, masters, production work, and live performance.</h2>
          </div>

          <div className="playlist-shell">
            <article className="playlist-panel" {...attachHover(32)}>
              <p className="panel-label">Spotify playlist</p>
              <h3>Listen on Spotify</h3>
              <iframe
                title="Vinayak Arora Spotify playlist"
                src={listeningRoom.playlist}
                width="100%"
                height="352"
                allow="autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture"
                loading="lazy"
              />
              <h3>Aadmi Bann Zara</h3>
              <div className="support-link-grid streaming-links">
                {featuredCollections[0].items
                  .find((item) => item.title === 'Aadmi Bann Zara')
                  ?.supportingLinks?.map((link) => (
                    <a
                      key={link.label}
                      href={link.href}
                      target="_blank"
                      rel="noreferrer"
                      onClick={handleActionClick}
                    >
                      {link.label}
                    </a>
                  ))}
              </div>
            </article>
            <ChannelPick />
          </div>

          <article id={songChallenge.id} tabIndex={-1} className="playlist-panel song-challenge" aria-labelledby="challenge-heading">
            <div>
              <p className="panel-label">Live session · 9 videos</p>
              <h3 id="challenge-heading">{songChallenge.title}</h3>
              <a href={`https://www.youtube.com/playlist?list=${songChallenge.playlist}`} target="_blank" rel="noreferrer">
                Full playlist on YouTube ↗
              </a>
            </div>
            <VideoScreen id={songChallenge.firstVideo} title={songChallenge.title} playlist={songChallenge.playlist} />
          </article>

          <div className="audio-switcher">
            <div className="filter-bar" role="tablist" aria-label="Audio collections">
              {[
                ['live', 'Live Videos'],
                ['vocal', 'Vocal Arrangements'],
                ['masters', 'Audio Masters'],
                ['production', 'Production / Mix'],
              ].map(([value, label], index) => (
                <button
                  key={value}
                  type="button"
                  className={`filter-chip${activeAudioPanel === value ? ' active' : ''}`}
                  onClick={() => handleAudioSwitch(value)}
                  data-sound-variant="random"
                  {...attachHover(index + 34)}
                >
                  {label}
                </button>
              ))}
            </div>

            <div className="embed-section">
              <div className="collection-copy" id="listening-collection" tabIndex={-1}>
                <p className="collection-eyebrow">Listening collection</p>
                <h3>{audioTitles[activeAudioPanel]}</h3>
              </div>

              <div className={`embed-grid${activeAudioPanel === 'live' ? ' video-grid' : ''}`}>
                {audioPanels[activeAudioPanel].map((item, index) =>
                  typeof item === 'string' ? (
                    <iframe
                      key={item}
                      title={`${activeAudioPanel}-${index}`}
                      src={item}
                      width="100%"
                      height="152"
                      allow="autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture"
                      loading="lazy"
                    />
                  ) : (
                    <article className="video-card" id={`live-${index}`} tabIndex={-1} key={item.href} {...attachHover(index + 40)}>
                      <iframe
                        title={item.title}
                        src={item.href}
                        width="100%"
                        height="220"
                        allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                        loading="lazy"
                        referrerPolicy="strict-origin-when-cross-origin"
                        allowFullScreen
                      />
                      <p>{item.title}</p>
                    </article>
                  ),
                )}
              </div>
            </div>
          </div>

          <article className={`eotd-accordion${isEotdOpen ? ' open' : ''}`} {...attachHover(34)}>
            <button
              type="button"
              className="eotd-toggle"
              onClick={handleEotdToggle}
              aria-expanded={isEotdOpen}
            >
              <span className="eotd-toggle-copy">
                <span className="panel-label">EOTD</span>
                <strong>{eotd.title}</strong>
                <span>
                  Songs, ideas, and time at the piano. Live on Instagram.
                </span>
              </span>
              <span className="eotd-toggle-indicator">{isEotdOpen ? 'Close' : 'Open'}</span>
            </button>

            {isEotdOpen ? (
              <div className="eotd-content">
                <div className="eotd-copy">
                  <p>{eotd.intro}</p>
                  {eotd.body.map((paragraph) => (
                    <p key={paragraph}>{paragraph}</p>
                  ))}
                  <p>{eotd.outro}</p>
                </div>

                <div className="support-link-grid eotd-links">
                  {eotd.links.map((link) => (
                    <a
                      key={link.label}
                      href={link.href}
                      target="_blank"
                      rel="noreferrer"
                      onClick={handleActionClick}
                    >
                      {link.label}
                    </a>
                  ))}
                </div>

                <TimeMachine key={archiveVisit} sessions={eotd.sessions} selected={activeEotdSession}
                  onSelect={setActiveEotdSession} />
              </div>
            ) : null}
          </article>
        </section>

        <section className="games-section" id="games">
          <div className="section-heading">
            <p className="eyebrow">Games</p>
            <h2>Gamecrafters Collective</h2>
            <div className="work-links">
              <a
                href="https://www.gamecrafterscollective.com/"
                target="_blank"
                rel="noreferrer"
                onClick={handleActionClick}
              >
                Visit Gamecrafters Collective
              </a>
            </div>
          </div>

          <div className="games-grid">
            {games.map((game, index) => (
              <article className="game-card" id={`game-${index}`} tabIndex={-1} key={game.title} {...attachHover(index + 48)}>
                <div className="game-art">
                  <div className="game-art-media">
                    <img className="game-art-image" src={game.image} alt={game.title} loading="lazy" decoding="async" />
                  </div>
                </div>
                <div className="game-copy">
                  <p className="panel-label">Gamegrafter&apos;s Collective</p>
                  <h3>{game.title}</h3>
                  <p>{game.note}</p>
                  <div className="work-links">
                    {game.links.map((link) => (
                      <a
                        key={link.label}
                        href={link.href}
                        target="_blank"
                        rel="noreferrer"
                        onClick={handleActionClick}
                      >
                        {link.label}
                      </a>
                    ))}
                  </div>
                </div>
              </article>
            ))}
          </div>

          <div className="section-heading games-subheading">
            <p className="eyebrow">Website games</p>
            <h2>Play a small audio challenge and explore released interactive work.</h2>
          </div>

          <div className="games-mini-grid">
            <PitchMemoryGame />
            <ChordMoodDecoder />
          </div>
        </section>

        <section className="services-section" id="services">
          <div className="services-copy">
            <p className="eyebrow">Services</p>
            <h2>Sound, music, mixing, mastering, and game-audio services.</h2>
            <p>
              Available for collaborations across artists, studios, films, games, and education-led
              creative work.
            </p>
          </div>

          <div className="services-grid">
            {services.map((service, index) => (
              <article className="service-card" key={service} {...attachHover(index + 52)}>
                <strong>{service}</strong>
              </article>
            ))}
          </div>
        </section>

        <section className="contact-section" id="contact">
          <div className="section-heading">
            <p className="eyebrow">Contact me</p>
            <h2>Reach out for music, sound, teaching, and creative collaborations.</h2>
          </div>

          <div className="contact-grid">
            {contactActions.map((item, index) => (
              <article className="contact-card" key={item.title} {...attachHover(index + 70)}>
                <span className="contact-icon" aria-hidden="true">
                  <LinkIcon type={item.icon} />
                </span>
                <h3>{item.title}</h3>
                <p>{item.body}</p>
                <a href={item.href} target="_blank" rel="noreferrer" onClick={handleActionClick}>
                  {item.cta}
                </a>
              </article>
            ))}
          </div>
        </section>
      </main>

      <footer className="site-footer">
        <div className="footer-copy">
          <p className="eyebrow">Contact & links</p>
          <h2>Connect across music, collaboration, teaching, and studio work.</h2>
        </div>

        <div className="footer-links footer-link-grid">
          {footerLinks.map((item, index) => (
            <a
              key={item.label}
              href={item.href}
              target="_blank"
              rel="noreferrer"
              onClick={handleActionClick}
              {...attachHover(index + 60)}
            >
              <span className="footer-link-icon" aria-hidden="true">
                <LinkIcon type={item.icon} />
              </span>
              <span>{item.label}</span>
            </a>
          ))}
          <a
            href="https://www.instagram.com/teevramastudio/"
            target="_blank"
            rel="noreferrer"
            onClick={handleActionClick}
            {...attachHover(64)}
          >
            <span className="footer-link-icon" aria-hidden="true">
              <InstagramIcon />
            </span>
            <span>TeevraMa Studio</span>
          </a>
        </div>
      </footer>
        </div>
      </div>
    </div>
  )
}

export default function App() {
  const view = new URLSearchParams(window.location.search).get('view')
  return (
    <>
      <DiscCursor />
      {view === 'studio' ? (
        <Suspense fallback={<main style={{ padding: '3rem' }}>Opening the studio…</main>}><Studio /></Suspense>
      ) : <PortfolioApp />}
    </>
  )
}
