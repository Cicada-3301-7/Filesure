import Papa from 'papaparse'
import csv from './companies.csv?raw'

const { data, errors } = Papa.parse(csv, {
  header: true,
  skipEmptyLines: 'greedy',
  transform: value => value.trim(),
})

if (errors.length || !data.length || data.some(row => !row.company_number || !row.name)) {
  throw new Error('Invalid company directory. Check src/data/companies.csv.')
}

export const companies = data
export const states = [...new Set(data.map(row => row.state))].sort()
export const statuses = [...new Set(data.map(row => row.status))].sort()
