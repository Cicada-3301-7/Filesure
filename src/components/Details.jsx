import { useEffect, useRef } from 'react'
import { X } from 'lucide-react'
import { Status } from './CompanyList.jsx'

export default function Details({ item, onClose }) {
  const dialog = useRef(null)
  useEffect(() => {
    const element = dialog.current
    element.showModal()
    return () => element.close()
  }, [])

  return (
    <dialog ref={dialog} onCancel={onClose} aria-labelledby="title"
      className="m-auto w-[min(92%,480px)] rounded-xl text-ink shadow-xl backdrop:bg-[#06292166]">
      <button aria-label="Close" className="absolute top-3 right-3 rounded p-2 hover:bg-white"
        onClick={onClose}><X size={20} /></button>
      <div className="border-b border-line bg-[#edf7f4] py-5 pr-14 pl-5 sm:pl-6">
        {item !== 'about' && <p className="mb-1.5 text-[11px] font-semibold tracking-[0.08em] text-pine uppercase">Company record</p>}
        <h2 id="title" className="text-xl font-semibold tracking-tight">
          {item === 'about' ? 'About the data' : item.name}
        </h2>
      </div>
      {item === 'about' ? (
        <p className="p-5 text-sm leading-6 text-muted sm:p-6">
          This demo uses 600 fictional companies from the FileSure project.
          CIN stands for Corporate Identity Number. Each company has a unique number,
          even when several companies share a name.
        </p>
      ) : (
        <dl className="divide-y divide-line px-5 py-2 text-sm tabular-nums sm:px-6">
          {[
            ['CIN', <span className="font-mono">{item.company_number}</span>],
            ['Former name', item.old_name || 'None listed'],
            ['State', item.state],
            ['Incorporated', new Date(item.incorporated).toLocaleDateString('en-IN', { dateStyle: 'long', timeZone: 'UTC' })],
            ['Paid-up capital', '₹' + Number(item.paid_up_capital_inr).toLocaleString('en-IN')],
            ['Status', <Status value={item.status} />],
          ].map(([label, value]) => (
            <div key={label} className="flex flex-wrap items-baseline justify-between gap-2 py-3">
              <dt className="text-muted">{label}</dt>
              <dd className="font-medium sm:max-w-2/3 sm:text-right">{value}</dd>
            </div>
          ))}
        </dl>
      )}
    </dialog>
  )
}
