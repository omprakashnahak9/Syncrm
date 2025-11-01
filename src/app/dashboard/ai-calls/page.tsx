"use client"

import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Separator } from "@/components/ui/separator"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { 
  Bot, 
  Phone, 
  Clock, 
  CheckCircle, 
  Loader2, 
  TrendingUp,
  Timer,
  Eye
} from "lucide-react"
import { AICallDialog } from "@/components/ai-calls/ai-call-dialog"
import { CallDetailsDialog } from "@/components/ai-calls/call-details-dialog"
import { format } from "date-fns"
import { toast } from "sonner"

interface AICall {
  id: string
  blandCallId: string
  phoneNumber: string
  task: string
  status: string
  answeredBy?: string
  callLength?: number
  recordingUrl?: string
  summary?: string
  transcript?: Array<{
    user: 'assistant' | 'human'
    text: string
    timestamp: number
  }>
  analysis?: {
    call_successful: boolean
    user_engaged: boolean
    user_sentiment: 'positive' | 'neutral' | 'negative'
    call_summary: string
    next_steps?: string[]
  }
  callSuccessful?: boolean
  userEngaged?: boolean
  userSentiment?: string
  nextSteps?: string[] | string  // Can be array or newline-separated string
  createdAt: string
  completedAt?: string
  Lead?: { name: string; company: string }
  Customer?: { name: string; company: string }
}

const statusColors = {
  queued: "bg-blue-100 text-blue-800",
  ringing: "bg-yellow-100 text-yellow-800", 
  'in-progress': "bg-orange-100 text-orange-800",
  completed: "bg-green-100 text-green-800",
  failed: "bg-red-100 text-red-800",
  cancelled: "bg-gray-100 text-gray-800",
}

const sentimentColors = {
  positive: "bg-green-100 text-green-800",
  neutral: "bg-yellow-100 text-yellow-800",
  negative: "bg-red-100 text-red-800",
}

export default function AICallsPage() {
  const [calls, setCalls] = useState<AICall[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState("")
  const [showAICallDialog, setShowAICallDialog] = useState(false)
  const [selectedCallId, setSelectedCallId] = useState<string | null>(null)
  const [showDetailsDialog, setShowDetailsDialog] = useState(false)
  const [isPolling, setIsPolling] = useState(false)

  // Initial fetch
  useEffect(() => {
    fetchCalls()
  }, [])

  // Auto-refresh polling for active calls
  useEffect(() => {
    // Check if there are any active calls (queued, ringing, or in-progress)
    const hasActiveCalls = calls.some((call) =>
      ["queued", "ringing", "in-progress"].includes(call.status),
    );

    if (hasActiveCalls) {
      setIsPolling(true);
      console.log("🔄 Starting auto-refresh for active calls...");

      // Poll every 5 seconds
      const interval = setInterval(() => {
        console.log("🔄 Auto-refreshing call status...");
        fetchCalls(true); // Silent refresh (no loading state)
      }, 5000);

      return () => {
        console.log("⏹️  Stopping auto-refresh");
        clearInterval(interval);
        setIsPolling(false);
      };
    } else {
      setIsPolling(false);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [calls])

  const fetchCalls = async (silent = false) => {
    try {
      if (!silent) {
        setLoading(true)
      }
      
      const response = await fetch("/api/ai-calls")
      const result = await response.json()

      if (!response.ok) {
        throw new Error(result.error || "Failed to fetch AI calls")
      }

      // Check if any call status changed from active to completed
      if (silent && calls.length > 0) {
        const previousActiveCalls = calls.filter(c => 
          ['queued', 'ringing', 'in-progress'].includes(c.status)
        )
        const newCompletedCalls = result.calls.filter((newCall: AICall) => 
          newCall.status === 'completed' && 
          previousActiveCalls.some(oldCall => oldCall.id === newCall.id)
        )
        
        if (newCompletedCalls.length > 0) {
          toast.success(`${newCompletedCalls.length} call(s) completed!`)
        }
      }

      setCalls(result.calls)
      setError("")
    } catch (error) {
      if (!silent) {
        setError(error instanceof Error ? error.message : "Failed to load AI calls")
      }
    } finally {
      if (!silent) {
        setLoading(false)
      }
    }
  }

  const formatDuration = (seconds: number) => {
    const minutes = Math.floor(seconds / 60)
    const remainingSeconds = seconds % 60
    return `${minutes}m ${remainingSeconds}s`
  }

  const getContactName = (call: AICall) => {
    if (call.Lead) return `${call.Lead.name} (${call.Lead.company})`
    if (call.Customer) return `${call.Customer.name} (${call.Customer.company})`
    return call.phoneNumber
  }

  const completedCalls = calls.filter(call => call.status === 'completed')
  const successfulCalls = completedCalls.filter(call => call.callSuccessful)
  const totalDuration = completedCalls.reduce((sum, call) => sum + (call.callLength || 0), 0)
  const avgDuration = completedCalls.length > 0 ? totalDuration / completedCalls.length : 0

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="flex items-center gap-2">
          <Loader2 className="h-6 w-6 animate-spin" />
          <span>Loading AI calls...</span>
        </div>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">AI Calls</h1>
          <p className="text-muted-foreground">
            Manage and monitor your AI-powered sales calls
            {isPolling && (
              <span className="ml-2 inline-flex items-center gap-1 text-xs text-blue-600">
                <Loader2 className="h-3 w-3 animate-spin" />
                Auto-refreshing...
              </span>
            )}
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Button 
            variant="outline" 
            size="sm"
            onClick={() => fetchCalls()}
            disabled={loading}
          >
            <Loader2 className={`mr-2 h-4 w-4 ${loading ? 'animate-spin' : ''}`} />
            Refresh
          </Button>
          <Button onClick={() => setShowAICallDialog(true)}>
            <Bot className="mr-2 h-4 w-4" />
            New AI Call
          </Button>
        </div>
      </div>

      {error && (
        <Alert variant="destructive">
          <AlertDescription>{error}</AlertDescription>
        </Alert>
      )}

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-2">
              <Phone className="h-4 w-4 text-blue-600" />
              <div>
                <p className="text-sm font-medium">Total Calls</p>
                <p className="text-2xl font-bold">{calls.length}</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-2">
              <CheckCircle className="h-4 w-4 text-green-600" />
              <div>
                <p className="text-sm font-medium">Success Rate</p>
                <p className="text-2xl font-bold">
                  {completedCalls.length > 0 
                    ? Math.round((successfulCalls.length / completedCalls.length) * 100)
                    : 0}%
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-2">
              <Timer className="h-4 w-4 text-orange-600" />
              <div>
                <p className="text-sm font-medium">Avg Duration</p>
                <p className="text-2xl font-bold">
                  {avgDuration > 0 ? formatDuration(Math.round(avgDuration)) : "0m 0s"}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-2">
              <TrendingUp className="h-4 w-4 text-purple-600" />
              <div>
                <p className="text-sm font-medium">Engaged Calls</p>
                <p className="text-2xl font-bold">
                  {completedCalls.filter(call => call.userEngaged).length}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Calls List */}
      <div className="space-y-4">
        {calls.length === 0 ? (
          <Card>
            <CardContent className="flex flex-col items-center justify-center py-12">
              <Bot className="h-12 w-12 text-muted-foreground mb-4" />
              <h3 className="text-lg font-semibold mb-2">No AI calls yet</h3>
              <p className="text-muted-foreground text-center mb-4">
                Start engaging with your leads and customers using AI-powered calls
              </p>
              <Button onClick={() => setShowAICallDialog(true)}>
                <Bot className="mr-2 h-4 w-4" />
                Make Your First AI Call
              </Button>
            </CardContent>
          </Card>
        ) : (
          calls.map((call) => (
            <Card key={call.id}>
              <CardHeader className="pb-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="flex items-center gap-2">
                      <Bot className="h-4 w-4 text-blue-600" />
                      <CardTitle className="text-base">
                        {getContactName(call)}
                      </CardTitle>
                    </div>
                    <Badge className={statusColors[call.status as keyof typeof statusColors]}>
                      {call.status.charAt(0).toUpperCase() + call.status.slice(1)}
                    </Badge>
                    {call.userSentiment && (
                      <Badge className={sentimentColors[call.userSentiment as keyof typeof sentimentColors]}>
                        {call.userSentiment} sentiment
                      </Badge>
                    )}
                  </div>
                  <div className="flex items-center gap-2 text-sm text-muted-foreground">
                    <Clock className="h-3 w-3" />
                    {format(new Date(call.createdAt), "MMM d, h:mm a")}
                  </div>
                </div>
                <CardDescription className="flex items-center gap-4">
                  <span>{call.phoneNumber}</span>
                  {call.callLength && (
                    <>
                      <Separator orientation="vertical" className="h-4" />
                      <span>Duration: {formatDuration(call.callLength)}</span>
                    </>
                  )}
                  {call.answeredBy && (
                    <>
                      <Separator orientation="vertical" className="h-4" />
                      <span>Answered by: {call.answeredBy}</span>
                    </>
                  )}
                </CardDescription>
              </CardHeader>
              <CardContent className="pt-0">
                {call.summary && (
                  <div className="mb-4">
                    <h4 className="text-sm font-medium mb-2">Call Summary</h4>
                    <p className="text-sm text-muted-foreground">{call.summary}</p>
                  </div>
                )}

                {call.nextSteps && call.nextSteps.length > 0 && (
                  <div className="mb-4">
                    <h4 className="text-sm font-medium mb-2">Next Steps</h4>
                    <ul className="text-sm text-muted-foreground space-y-1">
                      {(typeof call.nextSteps === 'string' 
                        ? call.nextSteps.split('\n').filter((s: string) => s.trim())
                        : Array.isArray(call.nextSteps) ? call.nextSteps : []
                      ).map((step: string, index: number) => (
                        <li key={index} className="flex items-start gap-2">
                          <span className="text-primary">•</span>
                          {step}
                        </li>
                      ))}
                    </ul>
                  </div>
                )}

                <div className="flex items-center gap-2">
                  <Button 
                    variant="default" 
                    size="sm"
                    onClick={() => {
                      setSelectedCallId(call.id)
                      setShowDetailsDialog(true)
                    }}
                  >
                    <Eye className="mr-2 h-3 w-3" />
                    View Details
                  </Button>
                </div>
              </CardContent>
            </Card>
          ))
        )}
      </div>

      <AICallDialog
        open={showAICallDialog}
        onOpenChange={setShowAICallDialog}
        onCallInitiated={fetchCalls}
      />

      <CallDetailsDialog
        callId={selectedCallId}
        open={showDetailsDialog}
        onOpenChange={setShowDetailsDialog}
      />
    </div>
  )
}