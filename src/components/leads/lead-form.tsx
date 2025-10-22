"use client"

import { useState, useEffect } from "react"
import { useRouter } from "next/navigation"
import { zodResolver } from "@hookform/resolvers/zod"
import { useForm } from "react-hook-form"
import { z } from "zod"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { Checkbox } from "@/components/ui/checkbox"
import { Loader2, ArrowLeft, Bot, Phone } from "lucide-react"
import { toast } from "sonner"
import Link from "next/link"

const leadFormSchema = z.object({
  name: z.string().min(2, "Name must be at least 2 characters"),
  email: z.string().email("Invalid email address").optional().or(z.literal("")),
  phone: z.string().optional(),
  company: z.string().optional(),
  source: z.enum(['website', 'referral', 'cold_call', 'trade_show', 'advertisement', 'email_campaign', 'social_media', 'unknown']),
  status: z.enum(['new', 'contacted', 'qualified', 'unqualified', 'converted']),
  value: z.string().optional(),
})

type LeadFormData = z.infer<typeof leadFormSchema>

interface LeadFormProps {
  initialData?: Partial<LeadFormData>
  leadId?: string
  mode: 'create' | 'edit'
}

export function LeadForm({ initialData, leadId, mode }: LeadFormProps) {
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState("")
  const [success, setSuccess] = useState(false)
  const [makeAICall, setMakeAICall] = useState(false)
  const [templates, setTemplates] = useState<any[]>([])
  const [selectedTemplate, setSelectedTemplate] = useState("")
  const [customTask, setCustomTask] = useState("")
  const [selectedVoice, setSelectedVoice] = useState("maya")
  const [maxDuration, setMaxDuration] = useState(300)
  const router = useRouter()

  useEffect(() => {
    if (makeAICall) {
      fetchTemplates()
    }
  }, [makeAICall])

  const fetchTemplates = async () => {
    try {
      const response = await fetch('/api/call-templates')
      const data = await response.json()
      if (data.success) {
        setTemplates(data.templates)
        // Auto-select first template if available, otherwise custom
        if (data.templates.length > 0) {
          setSelectedTemplate(data.templates[0].id)
        } else {
          setSelectedTemplate('custom')
        }
      }
    } catch (error) {
      console.error('Error fetching templates:', error)
      setSelectedTemplate('custom')
    }
  }

  const {
    register,
    handleSubmit,
    setValue,
    watch,
    formState: { errors },
  } = useForm<LeadFormData>({
    resolver: zodResolver(leadFormSchema),
    defaultValues: {
      name: initialData?.name || "",
      email: initialData?.email || "",
      phone: initialData?.phone || "",
      company: initialData?.company || "",
      source: initialData?.source || 'website',
      status: initialData?.status || 'new',
      value: initialData?.value || "",
    },
  })

  const onSubmit = async (data: LeadFormData) => {
    setIsLoading(true)
    setError("")
    setSuccess(false)

    try {
      const payload = {
        ...data,
        email: data.email || undefined,
        phone: data.phone || undefined,
        company: data.company || undefined,
        value: data.value ? parseFloat(data.value) : undefined,
      }

      const url = mode === 'create' ? '/api/leads' : `/api/leads/${leadId}`
      const method = mode === 'create' ? 'POST' : 'PUT'

      const response = await fetch(url, {
        method,
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(payload),
      })

      const result = await response.json()

      if (!response.ok) {
        setError(result.error || "An error occurred")
        return
      }

      setSuccess(true)

      // If AI call is requested, initiate it (but don't block redirect)
      if (makeAICall && mode === 'create' && result.lead && data.phone) {
        // Initiate AI call in background
        fetch('/api/ai-calls', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            leadId: result.lead.id,
            phoneNumber: data.phone,
            templateId: selectedTemplate !== 'custom' ? selectedTemplate : undefined,
            customTask: selectedTemplate === 'custom' ? customTask : undefined,
            voice: selectedVoice,
            maxDuration: maxDuration,
          })
        })
        .then(callResponse => callResponse.json())
        .then(callResult => {
          if (callResult.success) {
            toast.success("AI call initiated successfully!")
          } else {
            toast.error("Lead created but AI call failed")
          }
        })
        .catch(callError => {
          console.error('AI call error:', callError)
          toast.error("Lead created but AI call failed")
        })
      }

      // Always redirect after 1.5 seconds, regardless of AI call status
      setTimeout(() => {
        router.push("/dashboard/leads")
        router.refresh()
      }, 1500)
    } catch (error) {
      setError("An error occurred. Please try again.")
    } finally {
      setIsLoading(false)
    }
  }

  if (success) {
    return (
      <Card className="w-full max-w-2xl mx-auto">
        <CardContent className="pt-6">
          <div className="text-center space-y-4">
            <div className="text-green-500 text-4xl">✓</div>
            <div>
              <h3 className="text-lg font-semibold">
                Lead {mode === 'create' ? 'created' : 'updated'} successfully!
              </h3>
              <p className="text-sm text-muted-foreground">
                Redirecting to leads list...
              </p>
            </div>
          </div>
        </CardContent>
      </Card>
    )
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-4">
        <Link href="/dashboard/leads">
          <Button variant="outline" size="sm">
            <ArrowLeft className="h-4 w-4 mr-2" />
            Back to Leads
          </Button>
        </Link>
        <div>
          <h1 className="text-2xl font-bold">
            {mode === 'create' ? 'Create New Lead' : 'Edit Lead'}
          </h1>
          <p className="text-muted-foreground">
            {mode === 'create' 
              ? 'Add a new lead to your sales pipeline' 
              : 'Update lead information and status'
            }
          </p>
        </div>
      </div>

      <Card className="w-full max-w-2xl">
        <CardHeader>
          <CardTitle>{mode === 'create' ? 'Lead Information' : 'Update Lead'}</CardTitle>
          <CardDescription>
            Fill in the lead details below
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
            {error && (
              <Alert variant="destructive">
                <AlertDescription>{error}</AlertDescription>
              </Alert>
            )}

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="name">Full Name *</Label>
                <Input
                  id="name"
                  placeholder="Enter lead's full name"
                  {...register("name")}
                  disabled={isLoading}
                />
                {errors.name && (
                  <p className="text-sm text-destructive">{errors.name.message}</p>
                )}
              </div>

              <div className="space-y-2">
                <Label htmlFor="email">Email</Label>
                <Input
                  id="email"
                  type="email"
                  placeholder="Enter email address"
                  {...register("email")}
                  disabled={isLoading}
                />
                {errors.email && (
                  <p className="text-sm text-destructive">{errors.email.message}</p>
                )}
              </div>

              <div className="space-y-2">
                <Label htmlFor="phone">Phone</Label>
                <Input
                  id="phone"
                  placeholder="Enter phone number"
                  {...register("phone")}
                  disabled={isLoading}
                />
                {errors.phone && (
                  <p className="text-sm text-destructive">{errors.phone.message}</p>
                )}
              </div>

              <div className="space-y-2">
                <Label htmlFor="company">Company</Label>
                <Input
                  id="company"
                  placeholder="Enter company name"
                  {...register("company")}
                  disabled={isLoading}
                />
                {errors.company && (
                  <p className="text-sm text-destructive">{errors.company.message}</p>
                )}
              </div>

              <div className="space-y-2">
                <Label htmlFor="source">Lead Source</Label>
                <Select
                  value={watch("source")}
                  onValueChange={(value) => setValue("source", value as any)}
                  disabled={isLoading}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Select lead source" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="website">Website</SelectItem>
                    <SelectItem value="referral">Referral</SelectItem>
                    <SelectItem value="cold_call">Cold Call</SelectItem>
                    <SelectItem value="trade_show">Trade Show</SelectItem>
                    <SelectItem value="advertisement">Advertisement</SelectItem>
                    <SelectItem value="email_campaign">Email Campaign</SelectItem>
                    <SelectItem value="social_media">Social Media</SelectItem>
                    <SelectItem value="unknown">Unknown</SelectItem>
                  </SelectContent>
                </Select>
                {errors.source && (
                  <p className="text-sm text-destructive">{errors.source.message}</p>
                )}
              </div>

              <div className="space-y-2">
                <Label htmlFor="status">Status</Label>
                <Select
                  value={watch("status")}
                  onValueChange={(value) => setValue("status", value as any)}
                  disabled={isLoading}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Select status" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="new">New</SelectItem>
                    <SelectItem value="contacted">Contacted</SelectItem>
                    <SelectItem value="qualified">Qualified</SelectItem>
                    <SelectItem value="unqualified">Unqualified</SelectItem>
                    <SelectItem value="converted">Converted</SelectItem>
                  </SelectContent>
                </Select>
                {errors.status && (
                  <p className="text-sm text-destructive">{errors.status.message}</p>
                )}
              </div>

              <div className="space-y-2 md:col-span-2">
                <Label htmlFor="value">Potential Value ($)</Label>
                <Input
                  id="value"
                  type="number"
                  step="0.01"
                  min="0"
                  placeholder="Enter potential deal value"
                  {...register("value")}
                  disabled={isLoading}
                />
                {errors.value && (
                  <p className="text-sm text-destructive">{errors.value.message}</p>
                )}
              </div>
            </div>

            {/* AI Call Option - Only for create mode */}
            {mode === 'create' && (
              <div className="border-t pt-4 mt-4">
                <div className="flex items-center space-x-2 mb-4">
                  <Checkbox
                    id="makeAICall"
                    checked={makeAICall}
                    onCheckedChange={(checked) => setMakeAICall(checked as boolean)}
                    disabled={isLoading}
                  />
                  <Label
                    htmlFor="makeAICall"
                    className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70 flex items-center gap-2 cursor-pointer"
                  >
                    <Bot className="h-4 w-4 text-blue-600" />
                    Make AI call immediately after creating lead
                  </Label>
                </div>

                {makeAICall && (
                  <div className="ml-6 space-y-3 p-4 bg-blue-50 dark:bg-blue-950/20 rounded-lg border border-blue-200 dark:border-blue-900">
                    <div className="flex items-start gap-2">
                      <Phone className="h-4 w-4 text-blue-600 mt-0.5" />
                      <div className="flex-1 space-y-3">
                        <p className="text-sm text-blue-900 dark:text-blue-100">
                          An AI-powered call will be initiated to the phone number you provide above.
                        </p>
                        
                        {!watch("phone") && (
                          <Alert>
                            <AlertDescription className="text-sm">
                              ⚠️ Please enter a phone number above to enable AI calling
                            </AlertDescription>
                          </Alert>
                        )}

                        <div className="space-y-2">
                          <Label htmlFor="template">Call Template (Optional)</Label>
                          <Select
                            value={selectedTemplate}
                            onValueChange={setSelectedTemplate}
                            disabled={isLoading || templates.length === 0}
                          >
                            <SelectTrigger>
                              <SelectValue placeholder={templates.length === 0 ? "Loading templates..." : "Select template or use custom task"} />
                            </SelectTrigger>
                            <SelectContent>
                              <SelectItem value="custom">Custom Task (Write your own)</SelectItem>
                              {templates.map((template) => (
                                <SelectItem key={template.id} value={template.id}>
                                  <div className="flex flex-col">
                                    <span className="font-medium">{template.name}</span>
                                    {template.description && (
                                      <span className="text-xs text-muted-foreground">{template.description}</span>
                                    )}
                                  </div>
                                </SelectItem>
                              ))}
                            </SelectContent>
                          </Select>
                        </div>

                        {selectedTemplate === 'custom' && (
                          <div className="space-y-2">
                            <Label htmlFor="customTask">Custom Task *</Label>
                            <textarea
                              id="customTask"
                              value={customTask}
                              onChange={(e) => setCustomTask(e.target.value)}
                              placeholder="Describe what the AI should accomplish in this call...&#10;&#10;Example: You are calling to introduce our CRM solution. Ask about their current challenges and offer a demo."
                              className="w-full min-h-[120px] px-3 py-2 text-sm rounded-md border border-input bg-background resize-none focus:outline-none focus:ring-2 focus:ring-ring"
                              disabled={isLoading}
                            />
                            <p className="text-xs text-muted-foreground">
                              Write clear instructions for what the AI should say and accomplish during the call.
                            </p>
                          </div>
                        )}

                        <div className="grid grid-cols-2 gap-4">
                          <div className="space-y-2">
                            <Label htmlFor="voice">Voice</Label>
                            <Select
                              value={selectedVoice}
                              onValueChange={setSelectedVoice}
                              disabled={isLoading}
                            >
                              <SelectTrigger>
                                <SelectValue />
                              </SelectTrigger>
                              <SelectContent>
                                <SelectItem value="maya">🎤 Maya (Female, Professional)</SelectItem>
                                <SelectItem value="ryan">🎤 Ryan (Male, Friendly)</SelectItem>
                                <SelectItem value="sophia">🎤 Sophia (Female, Warm)</SelectItem>
                                <SelectItem value="alex">🎤 Alex (Male, Confident)</SelectItem>
                                <SelectItem value="emma">🎤 Emma (Female, Energetic)</SelectItem>
                              </SelectContent>
                            </Select>
                          </div>

                          <div className="space-y-2">
                            <Label htmlFor="maxDuration">Max Duration (seconds)</Label>
                            <Input
                              id="maxDuration"
                              type="number"
                              min="30"
                              max="600"
                              value={maxDuration}
                              onChange={(e) => setMaxDuration(parseInt(e.target.value))}
                              disabled={isLoading}
                            />
                            <p className="text-xs text-muted-foreground">30-600 seconds</p>
                          </div>
                        </div>

                        <p className="text-xs text-blue-700 dark:text-blue-300">
                          💡 The AI will call the lead with your personalized settings. Track the call status in the AI Calls dashboard.
                        </p>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            )}

            <div className="flex gap-2 pt-4">
              <Button type="submit" disabled={isLoading}>
                {isLoading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                {mode === 'create' ? 'Create Lead' : 'Update Lead'}
              </Button>
              <Link href="/dashboard/leads">
                <Button type="button" variant="outline" disabled={isLoading}>
                  Cancel
                </Button>
              </Link>
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
  )
}