"use client"

import { useEffect, useState } from "react"
import { useParams } from "next/navigation"
import { LeadForm } from "@/components/leads/lead-form"
import { Loader2 } from "lucide-react"
import { Alert, AlertDescription } from "@/components/ui/alert"

export default function EditLeadPage() {
  const params = useParams()
  const leadId = params.id as string
  const [leadData, setLeadData] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState("")

  useEffect(() => {
    const fetchLead = async () => {
      try {
        const response = await fetch(`/api/leads/${leadId}`)
        const result = await response.json()

        if (!response.ok) {
          setError(result.error || "Failed to fetch lead")
          return
        }

        setLeadData(result.lead)
      } catch (error) {
        setError("Failed to fetch lead data")
      } finally {
        setLoading(false)
      }
    }

    if (leadId) {
      fetchLead()
    }
  }, [leadId])

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="flex items-center gap-2">
          <Loader2 className="h-6 w-6 animate-spin" />
          <span>Loading lead data...</span>
        </div>
      </div>
    )
  }

  if (error) {
    return (
      <div className="container mx-auto py-6">
        <Alert variant="destructive">
          <AlertDescription>{error}</AlertDescription>
        </Alert>
      </div>
    )
  }

  if (!leadData) {
    return (
      <div className="container mx-auto py-6">
        <Alert>
          <AlertDescription>Lead not found</AlertDescription>
        </Alert>
      </div>
    )
  }

  return (
    <div className="container mx-auto py-6">
      <LeadForm 
        mode="edit" 
        leadId={leadId}
        initialData={leadData}
      />
    </div>
  )
}