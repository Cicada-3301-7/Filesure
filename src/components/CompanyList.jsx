import { useState } from 'react'
import {
  Building2, ChevronRight, Factory, FlaskConical, Leaf, Truck, Zap,
} from 'lucide-react'

const industries = {
  Agro: [Leaf, 'bg-[#e5f4eb] text-[#25735c]'],
  Chemicals: [FlaskConical, 'bg-[#f1ecfc] text-[#7655af]'],
  Electricals: [Zap, 'bg-[#fff3dd] text-[#a76b17]'],
  Textiles: [Factory, 'bg-[#f1ecfc] text-[#7655af]'],
  Logistics: [Truck, 'bg-[#eaf1fe] text-[#436cb3]'],
}

function IndustryIcon({ name }) {
  const [Icon, style] = industries[name.split(' ')[1]] ?? [Building2, 'bg-[#ebf1fa] text-[#49638b]']
  return <span className={`hidden size-10 shrink-0 items-center justify-center rounded-[10px] sm:flex ${style}`}>
    <Icon size={20} />
  </span>
}

const colors = {
  Active: 'bg-[#e6f7ef] text-[#13714d]',
  'Strike Off': 'bg-[#fceceb] text-[#a33c37]',
  Amalgamated: 'bg-[#edf2ff] text-[#435ca0]',
  'Under Liquidation': 'bg-[#fff4de] text-[#945910]',
}

export function Status({ value }) {
  return <span className={`inline-flex w-fit items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-medium ${colors[value]}`}>
    <span className="size-1.5 rounded-full bg-current" />{value}
  </span>
}

const pageSize = 20

export default function CompanyList({ results, onOpen }) {
  const [limit, setLimit] = useState(pageSize)

  return (
    <>
      <div className="overflow-hidden rounded-xl border border-line bg-white shadow-xs">
        <div aria-hidden="true" className="company-grid hidden bg-[#f5f8f7] py-3.5 text-xs font-semibold tracking-[0.05em] text-muted uppercase md:grid">
          <span>Company name &amp; CIN</span><span>State</span>
          <span><span className="hidden lg:inline">Incorporated</span><span className="lg:hidden">Year</span></span>
          <span>Status</span>
        </div>
        <ul>
          {results.slice(0, limit).map(({ company, former, approximateNumber }) => (
            <li key={company.company_number} className="border-line max-md:first:border-none border-t">
              <button onClick={() => onOpen(company)}
                className="company-grid group grid w-full items-center gap-y-3 py-4 text-left text-sm hover:bg-[#f7fcfa] focus-visible:-outline-offset-2">
                <span className="col-span-3 flex items-center gap-3.5 md:col-span-1">
                  <IndustryIcon name={company.name} />
                  <span>
                    <span className="block text-[15px] font-semibold tracking-[-0.015em] group-hover:text-pine">{company.name}</span>
                    <span className="mt-1 block font-mono text-[13px] tracking-[0.015em] text-muted">{company.company_number}</span>
                    {former && <span className="mt-1 block text-xs text-pine">Formerly {company.old_name}</span>}
                    {approximateNumber && <span className="mt-1 block text-xs text-pine">Similar CIN · Check the number</span>}
                  </span>
                </span>
                <span className="text-[#445753]">{company.state}</span>
                <span className="hidden text-[#445753] md:block">{company.incorporated.split('-')[0]}</span>
                <span className="max-md:col-span-2 max-md:justify-self-end"><Status value={company.status} /></span>
                <ChevronRight size={17} className="text-[#84938f] max-md:col-start-4 max-md:row-start-1" />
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
    </>
  )
}
