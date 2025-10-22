"use client"

import { useState, useEffect } from "react"
import { zodResolver } from "@hookform/resolvers/zod"
import { useForm } from "react-hook-form"
import { z } from "zod"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { Loader2, Phone, Bot, Clock, Mic } from "lucide-react"
import { toast } from "sonner"

const aiCallSchema = z.object({
  phoneNumber: z.string().min(10, "Valid phone number required"),
  templateId: z.string().optional(),
  customTask: z.string().optional(),
  voice: z.string().default('maya'),
  maxDuration: z.number().min(30).max(600).default(300),
}).refine(data => data.templateId || data.customTask, {
  message: "Either select a template or provide a custom task",
  path: ["customTask"]
})

type AICallFormData = z.infer<typeof aiCallSchema>

interface CallTemplate {
  id: string
  name: string
  description: string
  task: string
  voice: string
  maxDuration: number
  isDefault: boolean
}

interface AICallDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  leadId?: string
  customerId?: string
  defaultPhoneNumber?: string
  onCallInitiated?: () => void
}

const voices = [
  { value: 'maya', label: 'Maya (Female, Professional)' },
  { value: 'ryan', label: 'Ryan (Male, Friendly)' },
  { value: 'sophia', label: 'Sophia (Female, Warm)' },
  { value: 'alex', label: 'Alex (Male, Confident)' },
  { value: 'emma', label: 'Emma (Female, Energetic)' },
]

export function AICallDialog({ 
  open, 
  onOpenChange, 
  leadId, 
  customerId, 
  defaultPhoneNumber,
  onCallInitiated 
}: AICallDialogProps) {
  const [isLoading, setIsLoading] = useState(false)
  const [templates, setTemplates] = useState<CallTemplate[]>([])
  const [loadingTemplates, setLoadingTemplates] = useState(true)
  const [error, setError] = useState("")
  const [useCustomTask, setUseCustomTask] = useState(false)

  const {
    register,
    handleSubmit,
    setValue,
    watch,
    reset,
    formState: { errors },
  } = useForm<AICallFormData>({
    resolver: zodResolver(aiCallSchema),
    defaultValues: {
      phoneNumber: defaultPhoneNumber || "",
      voice: 'maya',
      maxDuration: 300,
    },
  })

  const selectedTemplateId = watch("templateId")
  const selectedTemplate = templates.find(t => t.id === selectedTemplateId)

  useEffect(() => {
    if (open) {
      fetchTemplates()
      if (defaultPhoneNumber) {
        setValue("phoneNumber", defaultPhoneNumber)
      }
    }
  }, [open, defaultPhoneNumber, setValue])

  useEffect(() => {
    if (selectedTemplate && !useCustomTask) {
      setValue("voice", selectedTemplate.voice)
      setValue("maxDuration", selectedTemplate.maxDuration)
    }
  }, [selectedTemplate, useCustomTask, setValue])

  const fetchTemplates = async () => {
    try {
      setLoadingTemplates(true)
      const response = await fetch("/api/call-templates")
      const result = await response.json()

      if (!response.ok) {
        throw new Error(result.error || "Failed to fetch templates")
      }

      setTemplates(result.templates)
      
      // Auto-select default template
      const defaultTemplate = result.templates.find((t: CallTemplate) => t.isDefault)
      if (defaultTemplate) {
        setValue("templateId", defaultTemplate.id)
      }
    } catch (error) {
      console.error("Error fetching templates:", error)
      toast.error("Failed to load call templates")
    } finally {
      setLoadingTemplates(false)
    }
  }

  const onSubmit = async (data: AICallFormData) => {
    setIsLoading(true)
    setError("")

    try {
      const payload = {
        leadId,
        customerId,
        phoneNumber: data.phoneNumber,
        templateId: useCustomTask ? undefined : data.templateId,
        customTask: useCustomTask ? data.customTask : undefined,
        voice: data.voice,
        maxDuration: data.maxDuration,
      }

      const response = await fetch("/api/ai-calls", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(payload),
      })

      const result = await response.json()

      if (!response.ok) {
        setError(result.error || "Failed to initiate call")
        return
      }

      toast.success("AI call initiated successfully!")
      onCallInitiated?.()
      onOpenChange(false)
      reset()
    } catch (error) {
      setError("An error occurred. Please try again.")
    } finally {
      setIsLoading(false)
    }
  }

  const handleClose = () => {
    onOpenChange(false)
    reset()
    setError("")
    setUseCustomTask(false)
  }

  return (
    <Dialog open={open} onOpenChange={handleClose}>
      <DialogContent className="sm:max-w-[600px]">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Bot className="h-5 w-5" />
            Initiate AI Call
          </DialogTitle>
          <DialogDescription>
            Start an AI-powered call to engage with your lead or customer automatically.
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          {error && (
            <Alert variant="destructive">
              <AlertDescription>{error}</AlertDescription>
            </Alert>
          )}

          <div className="space-y-2">
            <Label htmlFor="phoneNumber">Phone Number *</Label>
            <Input
              id="phoneNumber"
              placeholder="+1 (555) 123-4567"
              {...register("phoneNumber")}
              disabled={isLoading}
            />
            {errors.phoneNumber && (
              <p className="text-sm text-destructive">{errors.phoneNumber.message}</p>
            )}
          </div>

          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <Label>Call Script</Label>
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => setUseCustomTask(!useCustomTask)}
                disabled={isLoading}
              >
                {useCustomTask ? "Use Template" : "Custom Task"}
              </Button>
            </div>

            {!useCustomTask ? (
              <div className="space-y-2">
                <Label htmlFor="templateId">Call Template</Label>
                {loadingTemplates ? (
                  <div className="flex items-center gap-2 p-3 border rounded-md">
                    <Loader2 className="h-4 w-4 animate-spin" />
                    <span className="text-sm text-muted-foreground">Loading templates...</span>
                  </div>
                ) : (
                  <Select
                    value={watch("templateId")}
                    onValueChange={(value) => setValue("templateId", value)}
                    disabled={isLoading}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Select a call template" />
                    </SelectTrigger>
                    <SelectContent>
                      {templates.map((template) => (
                        <SelectItem key={template.id} value={template.id}>
                          <div className="flex flex-col">
                            <span className="font-medium">{template.name}</span>
                            {template.description && (
                              <span className="text-xs text-muted-foreground">
                                {template.description}
                              </span>
                            )}
                          </div>
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                )}
                {selectedTemplate && (
                  <div className="p-3 bg-muted rounded-md">
                    <p className="text-sm text-muted-foreground mb-2">Template Preview:</p>
                    <p className="text-sm">{selectedTemplate.task.substring(0, 200)}...</p>
                  </div>
                )}
              </div>
            ) : (
              <div className="space-y-2">
                <Label htmlFor="customTask">Custom Task *</Label>
                <Textarea
                  id="customTask"
                  placeholder="Describe what the AI should accomplish in this call..."
                  rows={4}
                  {...register("customTask")}
                  disabled={isLoading}
                />
                {errors.customTask && (
                  <p className="text-sm text-destructive">{errors.customTask.message}</p>
                )}
              </div>
            )}
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="voice">Voice</Label>
              <Select
                value={watch("voice")}
                onValueChange={(value) => setValue("voice", value)}
                disabled={isLoading}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {voices.map((voice) => (
                    <SelectItem key={voice.value} value={voice.value}>
                      <div className="flex items-center gap-2">
                        <Mic className="h-3 w-3" />
                        {voice.label}
                      </div>
                    </SelectItem>
                  ))}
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
                {...register("maxDuration", { valueAsNumber: true })}
                disabled={isLoading}
              />
            </div>
          </div>

          <div className="flex items-center gap-2 p-3 bg-blue-50 dark:bg-blue-950/20 rounded-md">
            <Clock className="h-4 w-4 text-blue-600" />
            <p className="text-sm text-blue-700 dark:text-blue-300">
              The AI will call the number and engage based on your script. 
              {typeof window !== 'undefined' && window.location.protocol === 'http:' && (
                <span className="block mt-1 text-xs">
                  Note: Real-time webhook updates require HTTPS. Use ngrok or deploy to production for live status updates.
                </span>
              )}
            </p>
          </div>

          <div className="flex gap-2 pt-4">
            <Button type="submit" disabled={isLoading} className="flex-1">
              {isLoading ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Initiating Call...
                </>
              ) : (
                <>
                  <Phone className="mr-2 h-4 w-4" />
                  Start AI Call
                </>
              )}
            </Button>
            <Button type="button" variant="outline" onClick={handleClose} disabled={isLoading}>
              Cancel
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  )
}