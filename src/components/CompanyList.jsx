import { useState } from 'react'
import { ArrowDown, Building2, ChevronRight, History } from 'lucide-react'

const capital = new Intl.NumberFormat('en-IN', {
  style: 'currency', currency: 'INR', maximumFractionDigits: 0,
})
const date = new Intl.DateTimeFormat('en-GB', {
  day: '2-digit', month: 'short', year: 'numeric', timeZone: 'UTC',
})

const colors = {
  Active: 'bg-[#e6f7ef] text-[#13714d]',
  'Strike Off': 'bg-[#fceceb] text-[#a33c37]',
  Amalgamated: 'bg-[#edf2ff] text-[#435ca0]',
  'Under Liquidation': 'bg-[#fff4de] text-[#945910]',
}

export function Status({ value }) {
  return <span className={`inline-flex w-fit items-center gap-1.5 rounded-[5px] px-2 py-1 text-xs font-medium whitespace-nowrap ${colors[value]}`}>
    <span className="size-1.5 rounded-full bg-current" />{value}
  </span>
}

const pageSize = 20

function FormerNameMatches({ matches, onOpen }) {
  return (
    <section id="former-names" aria-labelledby="former-names-title" tabIndex={-1}
      className="mt-6 scroll-mt-5 overflow-hidden rounded-lg border border-[#bedbd2] bg-white focus-visible:outline-pine">
      <h3 id="former-names-title" className="flex items-center gap-2 bg-[#edf7f4] px-4 py-3 font-semibold tracking-tight text-pine md:px-6">
        <History size={18} /> Did you mean?
      </h3>
      {matches.map(({ company }) => (
        <button key={company.company_number} onClick={() => onOpen(company)}
          className="group flex w-full items-center gap-3 border-t border-line px-4 py-4 text-left hover:bg-[#f5fbf9] focus-visible:-outline-offset-2 md:px-6">
          <span className="min-w-0 flex-1">
            <span className="block text-sm leading-6 text-muted">
              <span className="font-medium text-ink">{company.old_name}</span>{' '}
              <span className="whitespace-nowrap">is now<span className="hidden md:inline"> registered as</span></span>{' '}
              <strong className="block text-[15px] font-semibold text-pine group-hover:underline md:inline">{company.name}</strong>
            </span>
            <span className="mt-1.5 flex flex-wrap items-center gap-x-3 gap-y-1 text-[13px] text-muted">
              <span className="basis-full font-mono md:basis-auto">{company.company_number}</span>
              <span>{company.state}</span>
              <Status value={company.status} />
            </span>
          </span>
          <ChevronRight size={16} className="shrink-0 text-muted group-hover:text-pine" />
        </button>
      ))}
    </section>
  )
}

export default function CompanyList({ results, onOpen }) {
  const [limit, setLimit] = useState(pageSize)
  const formerMatches = results.filter(hit => hit.former)

  return (
    <>
      {formerMatches.length > 0 && results.length > 5 && (
        <a href="#former-names" className="mb-3 inline-flex items-center gap-1.5 text-sm font-medium text-pine hover:underline">
          <History size={16} />
          {formerMatches.length === 1 ? 'See 1 former name match' : `See ${formerMatches.length} former name matches`}
          <ArrowDown size={14} />
        </a>
      )}
      <div className="overflow-hidden rounded-lg border border-line bg-white">
        <div aria-hidden="true" className="company-grid hidden bg-[#f1f6f5] py-3 text-[11px] font-semibold tracking-[0.065em] text-muted uppercase md:grid">
          <span>Company name &amp; CIN</span>
          <span>State</span>
          <span>Incorporated</span>
          <span className="capital">Paid-up capital</span>
          <span>Status</span>
        </div>
        <ul>
          {results.slice(0, limit).map(({ company, former, approximateNumber }) => (
            <li key={company.company_number} className="border-line max-md:first:border-none border-t">
              <button onClick={() => onOpen(company)}
                className="company-grid group grid w-full items-center gap-y-2.5 py-3.5 text-left text-sm text-[#364e4b] tabular-nums hover:bg-[#f5fbf9] focus-visible:-outline-offset-2">
                <span className="col-span-2 flex items-center gap-3 md:col-span-1">
                  <span className="hidden size-9 shrink-0 items-center justify-center rounded-md border border-[#dcebe7] bg-[#eef7f4] text-pine lg:flex">
                    <Building2 size={18} />
                  </span>
                  <span>
                    <span className="block text-[15px] font-semibold tracking-[-0.015em] text-ink group-hover:text-pine">{company.name}</span>
                    <span className="mt-0.5 block font-mono text-[13px] tracking-[0.015em] text-muted">{company.company_number}</span>
                    {former && <span className="mt-1 block text-xs text-pine">Formerly {company.old_name}</span>}
                    {approximateNumber && <span className="mt-1 block text-xs text-pine">Similar CIN · Check the number</span>}
                  </span>
                </span>
                <span className="max-md:text-[13px]">{company.state}</span>
                <span className="hidden md:block">
                  <span className="sr-only">Incorporated </span>{date.format(new Date(company.incorporated))}
                </span>
                <span className="capital font-medium text-ink">
                  <span className="sr-only">Paid-up capital </span>{capital.format(company.paid_up_capital_inr)}
                </span>
                <span className="max-md:col-span-2 max-md:justify-self-end"><Status value={company.status} /></span>
                <ChevronRight size={16} className="text-[#77918a] group-hover:text-pine max-md:col-start-3 max-md:row-start-1" />
              </button>
            </li>
          ))}
        </ul>
      </div>
      {limit < results.length && (
        <div className="mt-6 text-center">
          <button className="rounded-lg border border-line bg-white px-4 py-2.5 text-sm font-semibold text-pine hover:border-pine"
            onClick={() => setLimit(limit + pageSize)}>Show more companies</button>
        </div>
      )}
      {formerMatches.length > 0 && <FormerNameMatches matches={formerMatches} onOpen={onOpen} />}
    </>
  )
}
