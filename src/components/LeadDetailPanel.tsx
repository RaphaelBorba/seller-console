import { useEffect, useMemo, useState } from 'react'
import type { Lead, LeadStatus } from '../types'
import { isValidEmail } from '../lib/validators'

interface LeadDetailPanelProps {
  lead: Lead | null
  open: boolean
  onClose: () => void
  onSave: (leadId: string, updates: Partial<Lead>) => Promise<void>
  onConvert: (leadId: string) => Promise<void>
}

const statuses: LeadStatus[] = ['New', 'Contacted', 'Qualified', 'Unqualified', 'Converted', 'Archived']

export function LeadDetailPanel({ lead, open, onClose, onSave, onConvert }: LeadDetailPanelProps) {
  const [email, setEmail] = useState('')
  const [status, setStatus] = useState<LeadStatus>('New')
  const [error, setError] = useState<string | null>(null)
  const [saving, setSaving] = useState(false)

  useEffect(() => {
    if (lead) {
      setEmail(lead.email)
      setStatus(lead.status)
      setError(null)
    }
  }, [lead])

  const isOpen = open && !!lead
  const canConvert = useMemo(() => lead && lead.status !== 'Converted', [lead])

  async function handleSave() {
    setError(null)
    if (!isValidEmail(email)) {
      setError('Please enter a valid email address')
      return
    }
    try {
      setSaving(true)
      await onSave(lead!.id, { email, status })
      onClose()
    } catch (e: any) {
      setError(e?.message || 'Failed to save')
    } finally {
      setSaving(false)
    }
  }

  async function handleConvert() {
    if (!lead) return
    try {
      setSaving(true)
      await onConvert(lead.id)
      onClose()
    } catch (e: any) {
      setError(e?.message || 'Failed to convert')
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className={`fixed inset-0 z-30 ${isOpen ? '' : 'pointer-events-none'}`} aria-hidden={!isOpen}>
      <div
        className={`absolute inset-0 bg-black/30 transition-opacity ${isOpen ? 'opacity-100' : 'opacity-0'}`}
        onClick={onClose}
      />
      <aside
        className={`absolute right-0 top-0 h-full w-full sm:max-w-md transform bg-white shadow-xl transition-transform ${
          isOpen ? 'translate-x-0' : 'translate-x-full'
        }`}
      >
        <div className="flex items-center justify-between border-b px-4 py-3">
          <h2 className="text-lg font-semibold">Lead Details</h2>
          <button className="text-gray-500 hover:text-gray-700" onClick={onClose}>
            ✕
          </button>
        </div>
        {lead ? (
          <div className="space-y-4 p-4">
            <div>
              <label className="block text-sm font-medium text-gray-700">Name</label>
              <div className="mt-1 text-gray-900">{lead.name}</div>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700">Company</label>
              <div className="mt-1 text-gray-900">{lead.company}</div>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700">Email</label>
              <input
                className="mt-1 w-full rounded border border-gray-300 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="name@example.com"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700">Status</label>
              <select
                className="mt-1 w-full rounded border border-gray-300 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none"
                value={status}
                onChange={(e) => setStatus(e.target.value as LeadStatus)}
              >
                {statuses.map((s) => (
                  <option key={s} value={s}>
                    {s}
                  </option>
                ))}
              </select>
            </div>
            {error && <div className="rounded bg-red-50 p-2 text-sm text-red-700">{error}</div>}
            <div className="flex gap-2 pt-2">
              <button
                className="rounded bg-gray-100 px-3 py-2 text-sm font-medium text-gray-700 hover:bg-gray-200"
                onClick={onClose}
                disabled={saving}
              >
                Cancel
              </button>
              <button
                className="rounded bg-indigo-600 px-3 py-2 text-sm font-medium text-white hover:bg-indigo-700 disabled:opacity-50"
                onClick={handleSave}
                disabled={saving}
              >
                Save
              </button>
              {canConvert && (
                <button
                  className="ml-auto rounded bg-emerald-600 px-3 py-2 text-sm font-medium text-white hover:bg-emerald-700 disabled:opacity-50"
                  onClick={handleConvert}
                  disabled={saving}
                >
                  Convert Lead
                </button>
              )}
            </div>
          </div>
        ) : (
          <div className="p-4 text-sm text-gray-500">No lead selected</div>
        )}
      </aside>
    </div>
  )
}


