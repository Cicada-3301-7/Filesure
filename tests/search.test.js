import { expect, test } from 'vitest'
import { companies } from '../src/data/companies.js'
import { searchCompanies } from '../src/search/search.js'

test('the supplied directory has 600 distinct company numbers', () => {
  expect(companies).toHaveLength(600)
  expect(new Set(companies.map(c => c.company_number)).size).toBe(600)
  expect(searchCompanies(companies, { query: ' ' })).toHaveLength(600)
})

test('identical names are separate results, even in the same state', () => {
  const results = searchCompanies(companies, {
    query: '  manthan LOGISTICS pvt ltd ', state: 'Telangana', status: 'Active',
  })
  expect(results.map(r => r.company.company_number)).toEqual([
    'U16488TG1997PTC100685', 'U98736TG2000PTC157129',
  ])
})

test('a former name surfaces the current company and explains the match', () => {
  const [hit] = searchCompanies(companies, { query: 'Everline Foods Private Limited' })
  expect(hit.former).toBe(true)
  expect(hit.company.name).toBe('Quillon Agro India Private Limited')
})

test.each(['Chandkia textiles', 'Chandka textiles', 'Chandikka textiles',
  'Chandiga textiles', 'u63241up2023ptc100000', 'U63241UP2023PTC100009'])(
  'finds Chandika Textiles for %s', query => {
    const hits = searchCompanies(companies, { query })
    expect(hits.some(hit => hit.company.company_number === 'U63241UP2023PTC100000')).toBe(true)
  },
)

test.each(['@#$', 'z'.repeat(5000), 'Manthan nonexistent'])('rejects unmatched input %#', query => {
  expect(searchCompanies(companies, { query })).toEqual([])
})

test.each([
  'as/$%@un', '#Everline', 'Ever@line', 'Everline!', 'Everline 🏢', 'Ever\tline',
  'Manthan Logistics Pvt. Ltd.', 'P.V.T. L.T.D.', 'CIN: U63241-UP-2023-PTC-100000',
  'U63241UP2023PTC100000!', 'Ever1line', 'Everline2', 'a1',
])('rejects invalid characters before matching %s', query => {
  expect(searchCompanies(companies, { query })).toEqual([])
})

test('a near CIN is labelled and an exact CIN takes priority', () => {
  const exact = companies[0]
  const near = { ...exact, company_number: 'U63241UP2023PTC100009' }
  const hits = searchCompanies([near, exact], { query: exact.company_number })
  expect(hits[0].company).toBe(exact)
  expect(hits[1].approximateNumber).toBe(true)
})

test('matches a typo in a former name when words are reordered', () => {
  const hits = searchCompanies(companies, { query: 'electricals harbourlyy' })
  expect(hits.some(hit => hit.former && hit.company.company_number === 'U16488TG1997PTC100685')).toBe(true)
})

const search = query => searchCompanies(companies, { query })
const numbers = hits => hits.map(hit => hit.company.company_number)

test.each([
  ['lt', 'limited'], ['ltd', 'limited'], ['pv', 'private'], ['pvt', 'private'],
  ['pv lt', 'private limited'], ['pvt lt', 'private limited'],
  ['P V T L T D', 'private limited'], ['PvtLtd', 'private limited'],
])('%s returns the same companies as %s', (query, expanded) => {
  expect(numbers(search(query))).toEqual(numbers(search(expanded)))
})

test('typing abbreviated suffixes never drops the matching private companies', () => {
  const expected = numbers(search('manthan logistics private limited'))
  for (const suffix of ['p', 'pv', 'pvt', 'pvt l', 'pvt lt', 'pvt ltd']) {
    expect(numbers(search('manthan logistics ' + suffix))).toEqual(expected)
  }
})

test('partial abbreviations work for former names and with both filters', () => {
  const hits = searchCompanies(companies, {
    query: 'everline foods pv lt', state: 'West Bengal', status: 'Active',
  })
  expect(numbers(hits)).toEqual(['U91543WB1991PTC100411'])
  expect(hits[0].former).toBe(true)
})

test.each(['manthan logistics', 'manthan logis', 'manthan logstics', 'logistics manthan',
  'manthanlogistics', 'man than logistics'])('ranks the shorter registered variants first for %s', query => {
  const hits = search(query)
  expect(hits).toHaveLength(7)
  expect(hits.at(-1).company.name).toBe('Manthan Logistics India Private Limited')
})

test('exact current names precede exact former names, then longer variants', () => {
  const hits = search('harbourly electricals pvt ltd')
  expect(hits.map(hit => hit.former || false)).toEqual([false, true, true, false])
  expect(hits[0].company.name).toBe('Harbourly Electricals Private Limited')
  expect(hits.at(-1).company.name).toBe('Harbourly Electricals India Private Limited')
})

test('a query cannot reuse one name word for multiple terms', () => {
  expect(search('agro agro')).toHaveLength(0)
  expect(search('pvt private')).toHaveLength(0)
})

test('short queries allow an omitted letter or letters in order', () => {
  expect(search('aarohan ago')[0]?.company.name).toBe('Aarohan Agro Limited')
  const agro = companies.filter(c => c.name.startsWith('Aarohan Agro '))
  expect(search('aarohan ao').map(hit => hit.company)).toEqual(expect.arrayContaining(agro))
  expect(searchCompanies(agro, { query: 'aarohan oa' })).toHaveLength(0)
})

test.each(['lfield', 'lield', 'ld', 'ltfd'])('%s brings Lotusfield to the top', query => {
  const hits = search(query)
  expect(hits[0].company.name).toMatch(/^Lotusfield /)
  expect(hits.some(hit => hit.former && hit.company.old_name.startsWith('Lotusfield '))).toBe(true)
})

test('subsequences cannot reuse letters or cross word boundaries', () => {
  const lotus = [{ name: 'Lotusfield Agro Limited' }]
  expect(searchCompanies(lotus, { query: 'lffd' })).toHaveLength(0)
  expect(searchCompanies(lotus, { query: 'lfag' })).toHaveLength(0)
})

test('legal endings accept skipped letters but not fuzzy substitutions', () => {
  expect(search('pve')).toHaveLength(506)
  expect(search('lmtd')).toHaveLength(600)
  expect(search('prxvate')).toHaveLength(0)
  expect(search('limxted')).toHaveLength(0)
})

test('CIN prefixes, number fragments and spaces still work', () => {
  expect(search('U')).toHaveLength(600)
  expect(search('U6').length).toBeGreaterThan(0)
  expect(numbers(search('100000'))).toEqual(['U63241UP2023PTC100000'])
  expect(numbers(search('CIN U63241 UP 2023 PTC 100000'))).toEqual(['U63241UP2023PTC100000'])
})

test('an ambiguous initial does not take the word needed by a later term', () => {
  expect(numbers(search('l logistics')).sort()).toEqual(numbers(search('logistics l')).sort())
})

test('adjacent words rank above matches with intervening words', () => {
  const hits = search('agro lt')
  expect(hits[0].company.name).toBe('Aarohan Agro Limited')
  expect(hits[1].company.name).toBe('Bluepeak Agro Limited')
})
