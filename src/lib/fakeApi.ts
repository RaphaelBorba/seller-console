import leadsSeed from '../data/leads.json'
import type { Lead, Opportunity, LeadStatus } from '../types'

function pad3(n: number): string {
  return String(n).padStart(3, '0')
}

function generateLeadsFromSeed(seed: Lead[], desiredCount: number): Lead[] {
  // Exclude 'Converted' from initial generation. Leads should only become Converted via user action.
  const statuses: LeadStatus[] = ['New', 'Contacted', 'Qualified', 'Unqualified', 'Archived']
  const result: Lead[] = []
  let idCounter = 1
  while (result.length < desiredCount) {
    for (const base of seed) {
      if (result.length >= desiredCount) break
      const id = `L-${pad3(idCounter)}`
      const status: LeadStatus = statuses[idCounter % statuses.length]
      const score = Math.max(40, Math.min(99, (base.score ?? 70) + ((idCounter * 7) % 23) - 10))
      const name = `${base.name} ${idCounter}`
      const email = base.email.replace('@', `+${idCounter}@`)
      result.push({
        id,
        name,
        company: base.company,
        email,
        source: base.source,
        score,
        status: status,
      })
      idCounter++
    }
  }
  return result
}

const seedTyped = (leadsSeed as unknown as Lead[])
let leads: Lead[] = generateLeadsFromSeed(seedTyped.length ? seedTyped : [
  {
    id: 'L-001',
    name: 'Sample Lead',
    company: 'Sample Co',
    email: 'sample@example.com',
    source: 'Website',
    score: 70,
    status: 'New',
  },
], 100)
let opportunities: Opportunity[] = []

function delay<T>(value: T, ms = 500): Promise<T> {
  return new Promise((resolve) => setTimeout(() => resolve(value), ms))
}

export async function fetchLeads(): Promise<Lead[]> {
  return delay([...leads])
}

export async function updateLead(id: string, updates: Partial<Lead>): Promise<Lead> {
  const index = leads.findIndex((l) => l.id === id)
  if (index === -1) throw new Error('Lead not found')
  leads[index] = { ...leads[index], ...updates }
  return delay(leads[index])
}

export async function convertLeadToOpportunity(leadId: string): Promise<{ lead: Lead; opportunity: Opportunity }> {
  const lead = leads.find((l) => l.id === leadId)
  if (!lead) throw new Error('Lead not found')
  const opportunity: Opportunity = {
    id: `O-${Math.floor(Math.random() * 100000)}`,
    name: lead.name,
    stage: 'Prospecting',
    amount: undefined,
    accountName: lead.company,
  }
  opportunities = [opportunity, ...opportunities]
  await updateLead(leadId, { status: 'Converted' })
  return delay({ lead: { ...lead, status: 'Converted' }, opportunity })
}

export async function fetchOpportunities(): Promise<Opportunity[]> {
  return delay([...opportunities])
}


