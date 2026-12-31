import { useEffect, useRef, useState } from 'react'
import {
  ArrowDownUp, ChevronDown, Database, Search, SearchX, X,
} from 'lucide-react'
import { companies, states, statuses } from './data/companies.js'
import { hasSymbols, searchCompanies } from './search/search.js'
import CompanyList from './components/CompanyList.jsx'
import Details from './components/Details.jsx'

const initial = { query: '', state: '', status: '', sort: 'best' }
const nameLengths = companies.map(company => company.name.length)
const minNameLength = Math.min(...nameLengths)
const maxNameLength = Math.max(...nameLengths)

function noResultsHint(query, filtered) {
  const length = query.trim().replace(/ +/g, ' ').length
  const prefix = length < minNameLength ? 'Try more words. '
    : length > maxNameLength ? 'Try fewer words. '
    : ''
  if (hasSymbols(query)) return prefix + "Don't use symbols in a company name or CIN."
  const alternative = filtered ? 'clear your filters' : 'try a former name'
  return prefix ? prefix + `Check the company number or ${alternative}.`
    : `Check the spelling, verify the company number or ${alternative}.`
}

function Filter({ label, options, value, onChange }) {
  return (
    <label className={`registry-select max-md:flex-1 ${value ? 'selected' : ''}`}>
      <span className="leading-tight">{value || label}</span>
      <ChevronDown size={15} className="ml-auto shrink-0 text-muted" />
      <select aria-label={label} value={value} onChange={e => onChange(e.target.value)}>
        <option value="">{label}</option>
        {options.map(option => <option key={option}>{option}</option>)}
      </select>
    </label>
  )
}

function App() {
  const [filters, setFilters] = useState(initial)
  const [details, setDetails] = useState(null)
  const input = useRef(null)
  const { query, state, status, sort } = filters
  const searching = Boolean(query.trim())
  const results = searchCompanies(companies, filters)

  function update(key, value) {
    const next = { ...filters, [key]: value }
    if (!next.query.trim() && next.sort === 'name') next.sort = 'best'
    setFilters(next)
  }

  useEffect(() => {
    function shortcut(event) {
      if (event.key === '/' && !details && !event.ctrlKey && !event.metaKey &&
          !event.target.matches('input, select, textarea')) {
        event.preventDefault()
        input.current.focus()
      }
    }
    window.addEventListener('keydown', shortcut)
    return () => window.removeEventListener('keydown', shortcut)
  }, [details])

  return (
    <>
      <header className="border-b border-line bg-white">
        <div className="wrap flex h-15 items-center sm:h-17">
          <div className="flex items-center gap-2 text-[23px] font-bold tracking-[-0.04em] text-ink">
            <img width="28" height="31" src="/mark.svg" alt="" />
            FileSure
          </div>
          <span className="ml-5 hidden border-l border-[#cddbd7] pl-5 text-sm font-medium text-muted sm:block">
            Corporate records
          </span>
          <button className="ml-auto flex items-center gap-2 py-3 text-[13px] font-medium text-pine hover:underline sm:text-sm"
            onClick={() => setDetails('about')}>
            <Database size={16} /> About the data
          </button>
        </div>
      </header>
      <main>
        <section className="hero border-b border-line">
          <div className="wrap relative py-6 sm:py-9">
            <h1 className="text-[30px] font-semibold leading-tight tracking-[-0.04em] sm:text-[39px]">Company search</h1>
            <p className="mt-2 text-sm text-muted sm:text-[15px]">
              Search by company name, former name or CIN.
            </p>
            <div role="search" className="search-field mt-5 sm:mt-6">
              <Search size={20} className="shrink-0 text-pine" />
              <input ref={input} type="search" aria-label="Company name, former name or CIN"
                className="h-full min-w-0 flex-1 text-base outline-none placeholder:text-[#687c77]"
                value={query} placeholder="Enter company name or CIN"
                onChange={e => update('query', e.target.value)} />
              {query ? (
                <button aria-label="Clear search" className="p-2" onClick={() => {
                  update('query', '')
                  input.current.focus()
                }}><X size={18} /></button>
              ) : <kbd className="hidden rounded border border-line bg-[#f8faf9] px-2 py-0.5 text-sm text-muted sm:block">/</kbd>}
            </div>
          </div>
        </section>
        <section className="wrap pt-5 pb-12 sm:pt-7" aria-label="Companies">
          <div className="mb-3 flex flex-wrap items-center gap-2.5 sm:mb-4">
            <h2 aria-live="polite" className="flex items-center gap-2.5 text-[17px] font-semibold tracking-tight sm:text-[19px]">
              {searching || state || status ? 'Results' : 'All companies'}
              <span className="rounded bg-[#e2f1ed] px-2 py-0.5 text-[13px] font-semibold tracking-normal text-pine tabular-nums">{results.length}</span>
            </h2>
            {(state || status) && (
              <button className="text-[13px] font-medium text-pine hover:underline max-md:order-last max-md:ml-auto"
                onClick={() => setFilters({ ...filters, state: '', status: '' })}>Clear filters</button>
            )}
            <div className="ml-auto flex gap-2.5 max-md:order-3 max-md:w-full">
              <Filter label="All states" options={states}
                value={state} onChange={value => update('state', value)} />
              <Filter label="All statuses" options={statuses}
                value={status} onChange={value => update('status', value)} />
            </div>
            {results.length > 1 && (
              <label className="registry-select max-md:ml-auto max-md:min-w-0 max-md:border-none max-md:bg-transparent max-md:px-0">
                <ArrowDownUp size={15} className="text-pine" />
                {sort === 'newest' ? 'Newest first' : sort === 'best' && searching ? 'Relevance' : 'Name (A–Z)'}
                <ChevronDown size={15} />
                <select aria-label="Sort by" value={sort} onChange={e => update('sort', e.target.value)}>
                  <option value="best">{searching ? 'Relevance' : 'Name (A–Z)'}</option>
                  {searching && <option value="name">Name (A–Z)</option>}
                  <option value="newest">Newest first</option>
                </select>
              </label>
            )}
          </div>
          {results.length ? (
            <CompanyList key={JSON.stringify(filters)} results={results} onOpen={setDetails} />
          ) : (
            <div className="rounded-lg border border-line bg-white px-5 py-14 text-center">
              <SearchX className="mx-auto mb-4 text-pine" size={32} />
              <h3 className="text-lg font-semibold">No companies found</h3>
              <p role="status" className="mt-1 text-sm text-muted">
                {noResultsHint(query, state || status)}
              </p>
              <button className="mt-5 rounded-lg bg-pine px-4 py-2 text-sm font-medium text-white"
                onClick={() => { setFilters(initial); input.current.focus() }}>Reset search</button>
            </div>
          )}
        </section>
      </main>
      {details && <Details item={details} onClose={() => setDetails(null)} />}
    </>
  )
}

export default App
