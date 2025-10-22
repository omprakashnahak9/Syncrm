import { LeadForm } from "@/components/leads/lead-form"

export default function NewLeadPage() {
  return (
    <div className="container mx-auto py-6">
      <LeadForm mode="create" />
    </div>
  )
}