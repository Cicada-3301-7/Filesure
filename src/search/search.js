function normalize(text) {
  return text.toLowerCase()
    .replace(/[^a-z0-9]+/g, ' ')
    .replace(/\bpvt\b/g, 'private')
    .replace(/\bltd\b/g, 'limited')
    .trim()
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

function scoreName(name, query) {
  if (!name) return 0
  const normal = normalize(name)
  if (normal === query) return 100
  if (normal.startsWith(query)) return 90
  const words = normal.split(' ')
  let score = 80
  for (const term of query.split(' ')) {
    if (words.includes(term)) continue
    if (words.some(word => word.startsWith(term))) score = Math.min(score, 70)
    else if (term.length >= 4 && words.some(word => oneEdit(term, word))) score = 50
    else return 0
  }
  return score
}

function match(company, query) {
  if (!query) return { score: 0 }
  const number = company.company_number.toLowerCase()
  const compact = query.replaceAll(' ', '')
  if (number === compact) return { score: 110 }
  if (/\d/.test(compact) && number.includes(compact)) return { score: 85 }
  if (oneEdit(number, compact)) return { score: 60, approximateNumber: true }

  const current = scoreName(company.name, query)
  const previous = scoreName(company.old_name, query)
  if (previous > current) return { score: previous - 1, former: true }
  if (current) return { score: current }
  return null
}

export function searchCompanies(companies, { query = '', state = '', status = '', sort = 'best' } = {}) {
  const text = normalize(query)
  // No directory name or CIN approaches this length. Avoid scoring long pastes.
  if ((query.trim() && !text) || text.length > 150) return []

  const results = []
  for (const company of companies) {
    if (state && company.state !== state) continue
    if (status && company.status !== status) continue
    const hit = match(company, text)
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
