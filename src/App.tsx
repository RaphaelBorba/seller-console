import { useEffect, useMemo, useState } from 'react'
import './App.css'
import type { Lead, Opportunity } from './types'
import { LeadsList } from './components/LeadsList'
import { LeadDetailPanel } from './components/LeadDetailPanel'
import { OpportunitiesTable } from './components/OpportunitiesTable'
import { convertLeadToOpportunity, fetchLeads, fetchOpportunities, updateLead } from './lib/fakeApi'

function App() {
  const [leads, setLeads] = useState<Lead[] | null>(null)
  const [opps, setOpps] = useState<Opportunity[]>([])
  const [selected, setSelected] = useState<Lead | null>(null)
  const [panelOpen, setPanelOpen] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [loading, setLoading] = useState(true)

  async function loadAll() {
    try {
      setLoading(true)
      const [ls, os] = await Promise.all([fetchLeads(), fetchOpportunities()])
      setLeads(ls)
      setOpps(os)
    } catch (e: any) {
      setError(e?.message || 'Failed to load')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadAll()
  }, [])

  const handleSelect = (l: Lead) => {
    setSelected(l)
    setPanelOpen(true)
  }

  async function handleSave(id: string, updates: Partial<Lead>) {
    const updated = await updateLead(id, updates)
    setLeads((prev) => (prev ? prev.map((l) => (l.id === id ? updated : l)) : prev))
  }

  async function handleConvert(id: string) {
    const { lead, opportunity } = await convertLeadToOpportunity(id)
    setLeads((prev) => (prev ? prev.map((l) => (l.id === id ? lead : l)) : prev))
    setOpps((prev) => [opportunity, ...prev])
  }

  const content = useMemo(() => {
    if (loading) return <div className="p-8 text-sm text-gray-500">Loading...</div>
    if (error) return <div className="p-8 text-sm text-red-600">{error}</div>
    if (!leads || leads.length === 0) return <div className="p-8 text-sm text-gray-500">No leads to display</div>
    return (
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <div className="lg:col-span-2">
          <LeadsList leads={leads} onSelect={handleSelect} onRefresh={loadAll} />
        </div>
        <div className="space-y-3 my-auto">
          <h2 className="text-lg font-semibold">Opportunities</h2>
          <OpportunitiesTable opportunities={opps} />
        </div>
      </div>
    )
  }, [loading, error, leads, opps])

  return (
    <div className="mx-auto max-w-7xl p-3 sm:p-4">
      <header className="mb-4 sm:mb-6 flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
        <h1 className="text-xl font-bold sm:text-2xl">Mini Seller Console</h1>
      </header>
      {content}
      <LeadDetailPanel
        lead={selected}
        open={panelOpen}
        onClose={() => setPanelOpen(false)}
        onSave={handleSave}
        onConvert={handleConvert}
      />
    </div>
  )
}

export default App
