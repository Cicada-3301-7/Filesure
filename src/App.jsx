import { useEffect, useRef, useState } from 'react'
import {
  ArrowDownUp, ChevronDown, CircleDot, CircleHelp, MapPin, Search, SearchX, X,
} from 'lucide-react'
import { companies, states, statuses } from './data/companies.js'
import { searchCompanies } from './search/search.js'
import CompanyList from './components/CompanyList.jsx'
import Details from './components/Details.jsx'

const initial = { query: '', state: '', status: '', sort: 'best' }

function Filter({ label, options, icon: Icon, value, onChange }) {
  return (
    <label className="control relative flex items-center gap-1.5 px-3 sm:gap-2.5 sm:px-4">
      <Icon size={18} className="hidden shrink-0 text-pine min-[380px]:block" />
      <span className="leading-tight">{value || label}</span>
      <ChevronDown size={16} className="ml-auto shrink-0" />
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
        <div className="wrap flex h-16 items-center justify-between sm:h-[72px]">
          <div className="flex items-center gap-2 text-[24px] font-bold tracking-[-1px] text-ink">
            <img width="31" height="35" src="/mark.svg" alt="" />
            FileSure
          </div>
          <button className="flex items-center gap-2 py-3 text-sm font-medium text-pine hover:underline"
            onClick={() => setDetails('about')}>
            <CircleHelp size={17} /> About the data
          </button>
        </div>
      </header>
      <main>
        <section className="hero border-b border-line">
          <div className="wrap relative pt-8 pb-7 sm:pt-11 sm:pb-9">
            <h1 className="text-[32px] font-semibold tracking-[-0.045em] sm:text-[44px]">Company search</h1>
            <p className="mt-1 text-[15px] text-muted sm:text-base">
              Search by company name, former name or CIN.
            </p>
            <div role="search" className="mt-6 grid grid-cols-2 gap-3 min-[870px]:grid-cols-[1fr_185px_205px]">
              <div className="control col-span-2 flex items-center gap-3 px-4 min-[870px]:col-span-1">
                <Search size={21} className="shrink-0 text-pine" />
                <input ref={input} type="search" aria-label="Company name, former name or CIN"
                  className="h-full min-w-0 flex-1 text-base outline-none placeholder:text-[#788985]"
                  value={query} placeholder="Company name or CIN"
                  onChange={e => update('query', e.target.value)} />
                {query ? (
                  <button aria-label="Clear search" className="p-2" onClick={() => {
                    update('query', '')
                    input.current.focus()
                  }}><X size={18} /></button>
                ) : <kbd className="hidden rounded border border-line bg-[#f8faf9] px-2 py-0.5 text-muted sm:block">/</kbd>}
              </div>
              <Filter icon={MapPin} label="All states" options={states}
                value={state} onChange={value => update('state', value)} />
              <Filter icon={CircleDot} label="All statuses" options={statuses}
                value={status} onChange={value => update('status', value)} />
            </div>
          </div>
        </section>
        <section className="wrap pt-6 pb-12 sm:pt-8" aria-label="Companies">
          <div className="mb-4 flex flex-wrap items-center gap-3">
            <h2 aria-live="polite" className="flex items-center gap-2.5 text-lg font-semibold tracking-tight sm:text-xl">
              {searching || state || status ? 'Results' : 'All companies'}
              <span className="rounded-full bg-[#dff3eb] px-2.5 py-0.5 text-sm font-semibold text-pine">{results.length}</span>
            </h2>
            {(state || status) && (
              <button className="text-sm font-medium text-pine hover:underline"
                onClick={() => setFilters({ ...filters, state: '', status: '' })}>Clear filters</button>
            )}
            {results.length > 1 && (
              <label className="relative ml-auto flex items-center gap-2 rounded py-2 text-sm font-medium">
                <ArrowDownUp size={16} className="text-muted" />
                <span className="hidden font-normal text-muted sm:inline">Sort by</span>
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
            <div className="rounded-xl border border-line bg-white px-5 py-14 text-center">
              <SearchX className="mx-auto mb-4 text-pine" size={32} />
              <h3 className="text-lg font-semibold">No companies found</h3>
              <p className="mt-1 text-sm text-muted">
                Try fewer words, check the company number{state || status ? ' or clear your filters' : ' or try a former name'}.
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
