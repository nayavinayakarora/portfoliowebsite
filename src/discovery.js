const themes = {
  experimental: /modular|binaural|harmonizer|moventhisizer|synthesis|spatial/,
  games: /gameplay|game audio|gamecrafters|game music|witch me now/,
  vocals: /vocals?|a ?cap+ella|choir|harmony|singing/,
  teaching: /student|recital|mentoring|teaching/,
  film: /short film|foley|fashion|redesign|digital ad/,
  live: /live videos|eotd/,
  instruments: /moventhisizer|modular|instrument design/,
  originals: /debut single|original release|official audio/,
}

const aliases = {
  experiments: 'experimental', experiment: 'experimental', unusual: 'experimental',
  synth: 'instruments', synths: 'instruments', game: 'games', gaming: 'games', gameplay: 'games',
  singing: 'vocals', vocal: 'vocals', acapella: 'vocals',
  teacher: 'teaching', students: 'teaching', student: 'teaching',
  films: 'film', cinema: 'film', movies: 'film', original: 'originals',
}

export function findWork(entries, query) {
  const terms = query.toLowerCase().match(/[a-z0-9]+/g) || []
  if (!terms.length) return []
  return entries.map(entry => {
    const title = entry.title.toLowerCase()
    const text = [title, entry.category, entry.role, entry.blurb, entry.note].join(' ').toLowerCase()
    let score = title === query.trim().toLowerCase() ? 100 : 0
    for (const word of new Set(terms)) {
      if (word.length < 2 || /^(vinayak|arora|the|and|for|me|show|most|his|your|work|of|with|in|is|on|to|an|some|can|you|by|it|my|like|play|find|videos?)$/.test(word)) continue
      if (terms.length > 1 && (word === 'music' || word === 'audio')) continue
      const theme = themes[aliases[word] ?? word]
      if (theme instanceof RegExp && theme.test(text)) score += 6
      if (title.includes(word)) score += 5
      else if (text.includes(word)) score += 2
    }
    return { entry, score }
  }).filter(result => result.score > 0).sort((a, b) => b.score - a.score)
    .slice(0, 4).map(result => result.entry)
}

export function filterArchive(sessions, tags, filters) {
  return sessions.filter(({ year, videoId }) =>
    (!filters.year || year === filters.year) &&
    (!filters.mood || tags[videoId]?.mood === filters.mood) &&
    (!filters.instrument || tags[videoId]?.instrument === filters.instrument))
}
