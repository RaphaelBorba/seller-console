import type { Lead } from '../types'

interface LeadRowProps {
  lead: Lead
  onClick: (lead: Lead) => void
}

export function LeadRow({ lead, onClick }: LeadRowProps) {
  return (
    <tr
      className="h-12 cursor-pointer items-center hover:bg-gray-50"
      onClick={() => onClick(lead)}
    >
      <td className="whitespace-nowrap px-3 py-2 text-sm text-gray-500">{lead.id}</td>
      <td className="whitespace-nowrap px-3 py-2 text-sm font-medium text-gray-900">{lead.name}</td>
      <td className="whitespace-nowrap px-3 py-2 text-sm text-gray-700">{lead.company}</td>
      <td className="whitespace-nowrap px-3 py-2 text-sm text-gray-700">{lead.email}</td>
      <td className="whitespace-nowrap px-3 py-2 text-sm text-gray-700">{lead.source}</td>
      <td className="whitespace-nowrap px-3 py-2 text-sm text-gray-700">{lead.score}</td>
      <td className="px-3 py-2">
        <span className="inline-flex items-center rounded-full bg-gray-100 px-2 py-1 text-xs font-medium text-gray-800">
          {lead.status}
        </span>
      </td>
    </tr>
  )
}


