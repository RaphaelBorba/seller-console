import { useEffect, useMemo, useState } from 'react'
import type { Lead, LeadStatus } from '../types'
import { LeadRow } from './LeadRow'

export type SortKey = 'score'

interface LeadsListProps {
  leads: Lead[]
  onSelect: (lead: Lead) => void
  onRefresh: () => void
}

const statusOptions: (LeadStatus | 'All')[] = ['All', 'New', 'Contacted', 'Qualified', 'Unqualified', 'Converted', 'Archived']

export function LeadsList({ leads, onSelect, onRefresh }: LeadsListProps) {
  const loadPrefs = () => {
    try {
      const saved = localStorage.getItem('leads:list:prefs')
      if (saved) {
        const parsed = JSON.parse(saved)
        return {
          query: (parsed.query as string) ?? '',
          status: (parsed.status as LeadStatus | 'All') ?? 'All',
          sortDesc: (parsed.sortDesc as boolean) ?? true,
          page: (parsed.page as number) ?? 1,
          pageSize: (parsed.pageSize as number) ?? 10,
        }
      }
    } catch {}
    return { query: '', status: 'All' as const, sortDesc: true, page: 1, pageSize: 10 }
  }

  const [query, setQuery] = useState<string>(() => loadPrefs().query)
  const [status, setStatus] = useState<LeadStatus | 'All'>(() => loadPrefs().status)
  const [sortDesc, setSortDesc] = useState<boolean>(() => loadPrefs().sortDesc)
  const [page, setPage] = useState<number>(() => loadPrefs().page)
  const [pageSize, setPageSize] = useState<number>(() => loadPrefs().pageSize)

  

  useEffect(() => {
    localStorage.setItem('leads:list:prefs', JSON.stringify({ query, status, sortDesc, page, pageSize }))
  }, [query, status, sortDesc, page, pageSize])

  const filtered = useMemo(() => {
    const q = query.toLowerCase().trim()
    let result = leads
    if (q) {
      result = result.filter((l) => l.name.toLowerCase().includes(q) || l.company.toLowerCase().includes(q))
    }
    if (status !== 'All') {
      result = result.filter((l) => l.status === status)
    }
    return [...result].sort((a, b) => (sortDesc ? b.score - a.score : a.score - b.score))
  }, [leads, query, status, sortDesc])

  const total = filtered.length
  const totalPages = Math.max(1, Math.ceil(total / pageSize))
  const currentPage = Math.min(page, totalPages)
  const startIndex = (currentPage - 1) * pageSize
  const pageItems = filtered.slice(startIndex, startIndex + pageSize)
  const placeholderCount = Math.max(0, pageSize - pageItems.length)
  useEffect(() => {
    if (page > totalPages) setPage(totalPages)
  }, [totalPages, page])

  return (
    <div className="space-y-3">
      <div className="flex flex-col gap-2 sm:flex-row sm:flex-wrap sm:items-center">
        <div className="flex gap-2 sm:gap-2">
          <input
            className="w-full sm:w-60 rounded border border-gray-300 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none"
            placeholder="Search name or company..."
            value={query}
            onChange={(e) => {
              setQuery(e.target.value)
              setPage(1)
            }}
          />
          <select
            className="rounded border border-gray-300 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none"
            value={status}
            onChange={(e) => {
              setStatus(e.target.value as any)
              setPage(1)
            }}
          >
            {statusOptions.map((s) => (
              <option key={s} value={s}>
                {s}
              </option>
            ))}
          </select>
          <button
            className="rounded border border-gray-300 px-2 py-2 text-sm hover:bg-gray-50"
            onClick={() => setSortDesc((v) => !v)}
            title="Sort by score"
          >
            Score {sortDesc ? '↓' : '↑'}
          </button>
        </div>
        <div className="flex items-center ml-0 justify-start gap-2 ">
          <button
            className="rounded bg-white px-3 py-2 text-sm font-medium text-gray-700 ring-1 ring-gray-300 hover:bg-gray-50"
            onClick={() => {
              setQuery('')
              setStatus('All')
              setSortDesc(true)
              setPage(1)
            }}
            title="Reset filters"
          >
            Reset
          </button>
          <button
            className="rounded bg-white px-3 py-2 text-sm font-medium text-gray-700 ring-1 ring-gray-300 hover:bg-gray-50"
            onClick={onRefresh}
          >
            Refresh
          </button>
          <label className="hidden text-xs text-gray-500 sm:block">Rows:</label>
          <select
            className="rounded border border-gray-300 px-2 py-2 text-sm focus:border-indigo-500 focus:outline-none"
            value={pageSize}
            onChange={(e) => {
              setPageSize(Number(e.target.value))
              setPage(1)
            }}
          >
            {[10, 20, 30, 50].map((n) => (
              <option key={n} value={n}>
                {n}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Desktop/Tablet table */}
      <div className="hidden overflow-x-auto rounded border sm:block">
        <table className="min-w-full table-fixed divide-y divide-gray-200">
          <thead className="bg-gray-50">
            <tr>
              <th className="px-3 py-2 text-left text-xs font-medium uppercase tracking-wider text-gray-500">ID</th>
              <th className="px-3 py-2 text-left text-xs font-medium uppercase tracking-wider text-gray-500">Name</th>
              <th className="px-3 py-2 text-left text-xs font-medium uppercase tracking-wider text-gray-500">Company</th>
              <th className="px-3 py-2 text-left text-xs font-medium uppercase tracking-wider text-gray-500">Email</th>
              <th className="px-3 py-2 text-left text-xs font-medium uppercase tracking-wider text-gray-500">Source</th>
              <th className="px-3 py-2 text-left text-xs font-medium uppercase tracking-wider text-gray-500">Score</th>
              <th className="px-3 py-2 text-left text-xs font-medium uppercase tracking-wider text-gray-500">Status</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-200 bg-white">
            {filtered.length === 0 ? (
              <tr>
                <td className="px-3 py-6 text-center text-sm text-gray-500" colSpan={7}>
                  No results
                </td>
              </tr>
            ) : (
              <>
                {pageItems.map((lead) => (
                  <LeadRow key={lead.id} lead={lead} onClick={onSelect} />
                ))}
                {Array.from({ length: placeholderCount }).map((_, i) => (
                  <tr key={`placeholder-${i}`} className="h-12">
                    <td colSpan={7}></td>
                  </tr>
                ))}
              </>
            )}
          </tbody>
        </table>
      </div>

      {/* Mobile card list */}
      <div className="space-y-2 sm:hidden">
        {filtered.length === 0 ? (
          <div className="px-3 py-6 text-center text-sm text-gray-500">No results</div>
        ) : (
          pageItems.map((l) => (
            <button
              key={l.id}
              className="w-full rounded border bg-white px-3 py-3 text-left shadow-sm active:scale-[0.99]"
              onClick={() => onSelect(l)}
            >
              <div className="flex items-center justify-between">
                <div className="font-medium text-gray-900">{l.name}</div>
                <div className="text-xs text-gray-500">{l.id}</div>
              </div>
              <div className="mt-1 text-sm text-gray-700">{l.company}</div>
              <div className="mt-2 flex items-center gap-2">
                <span className="inline-flex items-center rounded-full bg-gray-100 px-2 py-0.5 text-xs font-medium text-gray-800">
                  {l.status}
                </span>
                <span className="text-xs text-gray-500">Score {l.score}</span>
              </div>
            </button>
          ))
        )}
      </div>

      <div className="flex flex-col items-center justify-between gap-2 text-sm text-gray-600 sm:flex-row">
        <div>
          Showing {Math.min(total, startIndex + 1)}–{Math.min(total, startIndex + pageItems.length)} of {total}
        </div>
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
    </div>
  )
}


