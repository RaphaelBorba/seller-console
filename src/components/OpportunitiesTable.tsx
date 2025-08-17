import { useEffect, useMemo, useState } from 'react'
import type { Opportunity } from '../types'

interface OpportunitiesTableProps {
  opportunities: Opportunity[]
}

export function OpportunitiesTable({ opportunities }: OpportunitiesTableProps) {
  const [page, setPage] = useState(1)
  const pageSize = 5

  const total = opportunities.length
  const totalPages = Math.max(1, Math.ceil(total / pageSize))
  const currentPage = Math.min(page, totalPages)
  const startIndex = (currentPage - 1) * pageSize
  const pageItems = useMemo(
    () => opportunities.slice(startIndex, startIndex + pageSize),
    [opportunities, startIndex, pageSize]
  )

  useEffect(() => {
    if (page > totalPages) setPage(totalPages)
  }, [totalPages, page])

  if (opportunities.length === 0) {
    return <div className="text-sm text-gray-500">No opportunities yet</div>
  }
  return (
    <>
      {/* Desktop/Tablet table */}
      <div className="hidden overflow-x-auto rounded border sm:block">
        <table className="min-w-full divide-y divide-gray-200">
          <thead className="bg-gray-50">
            <tr>
              <th className="px-3 py-2 text-left text-xs font-medium uppercase tracking-wider text-gray-500">ID</th>
              <th className="px-3 py-2 text-left text-xs font-medium uppercase tracking-wider text-gray-500">Name</th>
              <th className="px-3 py-2 text-left text-xs font-medium uppercase tracking-wider text-gray-500">Stage</th>
              <th className="px-3 py-2 text-left text-xs font-medium uppercase tracking-wider text-gray-500">Amount</th>
              <th className="px-3 py-2 text-left text-xs font-medium uppercase tracking-wider text-gray-500">Account</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-200 bg-white">
            {pageItems.map((o) => (
              <tr key={o.id}>
                <td className="px-3 py-2 text-sm text-gray-500">{o.id}</td>
                <td className="px-3 py-2 text-sm font-medium text-gray-900">{o.name}</td>
                <td className="px-3 py-2 text-sm text-gray-700">{o.stage}</td>
                <td className="px-3 py-2 text-sm text-gray-700">{o.amount ?? '-'}</td>
                <td className="px-3 py-2 text-sm text-gray-700">{o.accountName}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Mobile list */}
      <div className="space-y-2 sm:hidden">
        {pageItems.map((o) => (
          <div key={o.id} className="rounded border bg-white p-3">
            <div className="flex items-center justify-between">
              <div className="font-medium text-gray-900">{o.name}</div>
              <div className="text-xs text-gray-500">{o.id}</div>
            </div>
            <div className="mt-1 text-sm text-gray-700">{o.accountName}</div>
            <div className="mt-2 flex items-center gap-2">
              <span className="inline-flex items-center rounded-full bg-gray-100 px-2 py-0.5 text-xs font-medium text-gray-800">
                {o.stage}
              </span>
              <span className="text-xs text-gray-500">{o.amount ?? '-'}</span>
            </div>
          </div>
        ))}
      </div>

      <div className="mt-2 flex flex-col items-center justify-end gap-2 text-sm text-gray-600 sm:flex-row">
        <div className="flex items-center gap-2">
          <button
            className="rounded border border-gray-300 px-2 py-1 hover:bg-gray-50 disabled:opacity-50"
            onClick={() => setPage(1)}
            disabled={currentPage === 1}
          >
            « First
          </button>
          <button
            className="rounded border border-gray-300 px-2 py-1 hover:bg-gray-50 disabled:opacity-50"
            onClick={() => setPage((p) => Math.max(1, p - 1))}
            disabled={currentPage === 1}
          >
            ‹ Prev
          </button>
          <span className="px-2">Page {currentPage} / {totalPages}</span>
          <button
            className="rounded border border-gray-300 px-2 py-1 hover:bg-gray-50 disabled:opacity-50"
            onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
            disabled={currentPage === totalPages}
          >
            Next ›
          </button>
          <button
            className="rounded border border-gray-300 px-2 py-1 hover:bg-gray-50 disabled:opacity-50"
            onClick={() => setPage(totalPages)}
            disabled={currentPage === totalPages}
          >
            Last »
          </button>
        </div>
      </div>
    </>
  )
}



