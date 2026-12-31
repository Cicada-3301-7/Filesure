// Validate the original input before normalization can turn symbols into spaces.
export function hasSymbols(query) {
  return /[^\p{L}0-9 ]/u.test(query)
}

function normalize(text) {
  return text.toLowerCase()
    .replace(/[^\p{L}\p{N}]+/gu, ' ')
    // Include in-progress abbreviations, even in "PvtLtd".
    .replace(/\b(?:private|p\s*v(?:\s*t)?)(?=\b|l)/g, 'private ')
    .replace(/\bl\s*t(?:\s*d)?\b/g, 'limited')
    .replace(/ +/g, ' ')
    .trim()
}

function parseQuery(text) {
  const compact = text.replaceAll(' ', '')
  if (/\d/.test(compact)) return { number: compact.replace(/^cin/, '') }
  return {
    text,
    // A pasted name can run directly into its legal ending, e.g. ManthanLogisticsPvtLtd.
    compact: compact.replace(/pvt?(?=l|$)/, 'private').replace(/ltd?$/, 'limited'),
    // Reserve specific words before ambiguous initials, e.g. "l logistics".
    terms: text.split(' ').sort((a, b) => b.length - a.length),
  }
}

// A single insertion, deletion, substitution or swap of neighbouring characters.
function oneEdit(a, b) {
  if (Math.abs(a.length - b.length) > 1) return false
  if (a.length > b.length) return oneEdit(b, a)
  let i = 0
  while (i < a.length && a[i] === b[i]) i++
  if (a.length !== b.length) return a.slice(i) === b.slice(i + 1)
  return a.slice(i + 1) === b.slice(i + 1) ||
    (a[i] === b[i + 1] && a[i + 1] === b[i] && a.slice(i + 2) === b.slice(i + 2))
}

function nearPart(term, word) {
  for (let size = term.length - 1; size <= term.length + 1; size++) {
    for (let start = 0; start + size <= word.length; start++) {
      if (oneEdit(term, word.slice(start, start + size))) return true
    }
  }
  return false
}

function isSubsequence(term, word) {
  let next = 0
  for (const letter of term) {
    const index = word.indexOf(letter, next)
    if (index < 0) return false
    next = index + letter.length
  }
  return true
}

function isLegalWord(word) {
  return word === 'private' || word === 'limited'
}

function scoreName(name, { text, compact, terms }) {
  if (!name) return 0
  const normal = normalize(name)
  if (normal === text) return 100

  // Allow spaces to move or disappear, while preserving the original spelling for display.
  const joined = normal.replaceAll(' ', '')
  if (joined === compact) return 98
  if (joined.startsWith(compact)) {
    const base = normal.replace(/ (private )?limited$/, '')
    const lastWordStart = base.slice(0, base.lastIndexOf(' ') + 1).replaceAll(' ', '').length
    return compact.length > lastWordStart ? 94 : 90
  }
  if (normal.includes(' ' + text)) return 86

  const words = normal.split(' ')
  if (terms.length > words.length) return 0
  let score = 80
  for (const term of terms) {
    let index = words.indexOf(term)
    if (index < 0) {
      index = words.findIndex(word => word.startsWith(term))
      score = Math.min(score, 70)
    }
    if (index < 0 && term.length >= 3) {
      index = words.findIndex(word => !isLegalWord(word) && oneEdit(term, word))
      score = Math.min(score, 50)
    }
    if (index < 0) {
      index = words.findIndex(word => word.includes(term))
      score = Math.min(score, 40)
    }
    if (index < 0 && term.length >= 5) {
      index = words.findIndex(word => !isLegalWord(word) && nearPart(term, word))
      score = Math.min(score, 30)
    }
    if (index < 0) {
      index = words.findIndex(word => isSubsequence(term, word))
      if (index < 0) return 0
      // A subsequence of a legal ending is less specific than one in the company name.
      score = Math.min(score, isLegalWord(words[index]) ? 10 : 20)
    }
    // For short fragments like "ld", prefer Lotusfield over a match inside Jaldhara.
    const word = words[index]
    if (terms.length === 1 && term.length === 2 && score <= 40 &&
        !isLegalWord(word) && word.startsWith(term[0]) && word.endsWith(term[1])) {
      score += 2
    }
    words.splice(index, 1)
  }
  // Missing legal endings matter less than an extra distinguishing word like India.
  const coversName = words.every(isLegalWord)
  return score + (coversName ? 4 : 0)
}

function match(company, query) {
  if (!query) return { score: 0 }
  if (query.number) {
    const number = company.company_number.toLowerCase()
    if (number === query.number) return { score: 110 }
    if (number.startsWith(query.number)) return { score: 90 }
    // A fragment inside a CIN must start with a digit, so "a1" cannot match e.g. "KA1994".
    if (/^\d/.test(query.number) && number.includes(query.number)) return { score: 85 }
    if (oneEdit(number, query.number)) return { score: 60, approximateNumber: true }
    return null
  }

  const current = scoreName(company.name, query)
  const previous = scoreName(company.old_name, query)
  if (previous > current) return { score: previous - 1, former: true }
  if (current) return { score: current }
  if (query.text === 'u' && company.company_number.toLowerCase().startsWith('u')) return { score: 85 }
  return null
}

export function searchCompanies(companies, { query = '', state = '', status = '', sort = 'best' } = {}) {
  if (hasSymbols(query)) return []
  const text = normalize(query)
  // No directory name or CIN approaches this length. Avoid scoring long pastes.
  if (text.length > 150) return []

  const parsed = text ? parseQuery(text) : null
  const results = []
  for (const company of companies) {
    if (state && company.state !== state) continue
    if (status && company.status !== status) continue
    const hit = match(company, parsed)
    if (hit) results.push({ company, ...hit })
  }
  return results.sort((a, b) => {
    if (sort === 'best' && a.score !== b.score) return b.score - a.score
    if (sort === 'newest' && a.company.incorporated !== b.company.incorporated) {
      return b.company.incorporated.localeCompare(a.company.incorporated)
    }
    return a.company.name.localeCompare(b.company.name) ||
      a.company.company_number.localeCompare(b.company.company_number)
  })
}
