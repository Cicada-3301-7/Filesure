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
    query: '  manthan LOGISTICS pvt. ltd. ', state: 'Telangana', status: 'Active',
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
