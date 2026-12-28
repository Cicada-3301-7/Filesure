import { expect, test } from 'vitest'
import { companies } from '../src/data/companies.js'
import { searchCompanies } from '../src/search/search.js'

test('every company is findable while typing its abbreviated current or former name', () => {
  const missing = []
  for (const company of companies) {
    for (const name of [company.name, company.old_name].filter(Boolean)) {
      const short = name.replace(/[()]/g, '').replace('Private', 'Pvt').replace('Limited', 'Ltd')
      const inputs = [short.replaceAll(' ', ''), short.split(' ').reverse().join(' ')]
      for (let i = 1; i <= short.length; i++) inputs.push(short.slice(0, i))

      // Isolate one record to check inclusion, independent of ranking and pagination.
      for (const query of inputs) {
        if (!searchCompanies([company], { query }).length) missing.push({ name, query })
      }
    }
  }
  expect(missing).toEqual([])
})

test('every CIN ranks first, even when the last digit is changed in this directory', () => {
  for (const company of companies) {
    const cin = company.company_number
    const typo = cin.slice(0, -1) + ((Number(cin.at(-1)) + 1) % 10)
    const [exact] = searchCompanies(companies, { query: cin })
    const [near] = searchCompanies(companies, { query: typo })
    expect(exact.company).toBe(company)
    expect(near.company).toBe(company)
    expect(near.approximateNumber).toBe(true)
  }
})
