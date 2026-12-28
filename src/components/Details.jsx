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
      className="m-auto w-[min(92%,460px)] rounded-2xl p-6 text-ink shadow-xl backdrop:bg-[#06292166]">
      <button aria-label="Close" className="absolute top-4 right-4 rounded p-2 hover:bg-gray-100"
        onClick={onClose}><X size={20} /></button>
      <h2 id="title" className="mb-5 pr-9 text-xl font-semibold tracking-tight">
        {item === 'about' ? 'About the data' : item.name}
      </h2>
      {item === 'about' ? (
        <p className="text-sm leading-6 text-muted">
          This demo uses 600 fictional companies from the FileSure project.
          CIN stands for Corporate Identity Number. Each company has a unique number,
          even when several companies share a name.
        </p>
      ) : (
        <dl className="divide-y divide-line text-sm">
          {[
            ['CIN', item.company_number],
            ['Former name', item.old_name || 'None listed'],
            ['State', item.state],
            ['Incorporated', new Date(item.incorporated).toLocaleDateString('en-IN', { dateStyle: 'long', timeZone: 'UTC' })],
            ['Paid-up capital', '₹' + Number(item.paid_up_capital_inr).toLocaleString('en-IN')],
            ['Status', <Status value={item.status} />],
          ].map(([label, value]) => (
            <div key={label} className="flex flex-wrap items-baseline justify-between gap-2 py-3">
              <dt className="text-muted">{label}</dt>
              <dd className="font-medium">{value}</dd>
            </div>
          ))}
        </dl>
      )}
    </dialog>
  )
}
