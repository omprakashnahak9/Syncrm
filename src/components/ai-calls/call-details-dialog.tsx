"use client"

import { useState, useEffect } from "react"
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Separator } from "@/components/ui/separator"
// import { ScrollArea } from "@/components/ui/scroll-area" // Using native scroll instead
import { Textarea } from "@/components/ui/textarea"
import { Label } from "@/components/ui/label"
import { 
  Phone, 
  Clock, 
  User, 
  MessageSquare, 
  Download,
  RefreshCw,
  Save,
  Copy,
  CheckCircle2,
  XCircle,
  AlertCircle,
  Sparkles,
  Target,
  Mail
} from "lucide-react"
import { toast } from "sonner"
import { TranslateSummary } from "./translate-summary"

interface CallDetailsDialogProps {
  callId: string | null
  open: boolean
  onOpenChange: (open: boolean) => void
}

interface CallDetails {
  id: string
  phoneNumber: string
  status: string
  duration?: number
  callLength?: number
  createdAt: string
  recordingUrl?: string
  summary?: string
  answeredBy?: string
  callSuccessful?: boolean
  userEngaged?: boolean
  userSentiment?: string
  nextSteps?: string
  notes?: string
  emailSent?: boolean
  emailSentAt?: string
  Lead?: { name: string; company: string; email: string }
  Customer?: { name: string; company: string; email: string }
  transcript: Array<{
    speaker?: 'ai' | 'human' | 'assistant' | 'user'
    user?: 'ai' | 'human' | 'assistant' | 'user'
    text: string
    timestamp: number
    sequenceNumber?: number
  }>
}

export function CallDetailsDialog({ callId, open, onOpenChange }: CallDetailsDialogProps) {
  const [call, setCall] = useState<CallDetails | null>(null)
  const [loading, setLoading] = useState(false)
  const [notes, setNotes] = useState("")
  const [saving, setSaving] = useState(false)
  const [analyzing, setAnalyzing] = useState(false)
  const [sendingEmail, setSendingEmail] = useState(false)
  const [aiAnalysis, setAiAnalysis] = useState<any>(null)
  const [autoEmailStatus, setAutoEmailStatus] = useState<'idle' | 'sending' | 'sent' | 'failed'>('idle')

  useEffect(() => {
    if (callId && open) {
      fetchCallDetails()
    }
  }, [callId, open])

  // Auto-refresh for active calls
  useEffect(() => {
    if (!call || !open) return;

    const isActive = ["queued", "ringing", "in-progress"].includes(call.status);

    if (isActive) {
      console.log("🔄 Starting auto-refresh for call details...");

      const interval = setInterval(() => {
        console.log("🔄 Auto-refreshing call details...");
        fetchCallDetails();
      }, 5000); // Refresh every 5 seconds

      return () => {
        console.log("⏹️  Stopping call details auto-refresh");
        clearInterval(interval);
      };
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [call?.status, open])

  const fetchCallDetails = async () => {
    if (!callId) return

    setLoading(true)
    
    // Check if call is completed and email should be sent
    const previousCall = call
    const wasCompleted = previousCall?.status === 'completed'
    const hadEmail = previousCall?.emailSent
    
    try {
      const response = await fetch(`/api/ai-calls/${callId}`)
      const data = await response.json()

      if (data.success) {
        const newCall = data.call
        
        // Detect if email was just sent automatically
        if (
          newCall.status === 'completed' &&
          newCall.emailSent &&
          !hadEmail &&
          newCall.summary
        ) {
          setAutoEmailStatus('sent')
          toast.success(`✅ Follow-up email sent automatically to ${newCall.Lead?.email || newCall.Customer?.email}`)
        } else if (
          newCall.status === 'completed' &&
          !newCall.emailSent &&
          newCall.summary &&
          (newCall.Lead?.email || newCall.Customer?.email)
        ) {
          // Email should have been sent but wasn't
          setAutoEmailStatus('failed')
        }
        
        setCall(newCall)
        setNotes(newCall.notes || "")
      } else {
        toast.error("Failed to fetch call details")
      }
    } catch (error) {
      console.error("Error fetching call details:", error)
      toast.error("Failed to fetch call details")
    } finally {
      setLoading(false)
    }
  }

  const saveNotes = async () => {
    if (!callId) return

    setSaving(true)
    try {
      const response = await fetch(`/api/ai-calls/${callId}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ notes })
      })

      const data = await response.json()

      if (data.success) {
        toast.success("Notes saved successfully")
        setCall(data.call)
      } else {
        toast.error("Failed to save notes")
      }
    } catch (error) {
      console.error("Error saving notes:", error)
      toast.error("Failed to save notes")
    } finally {
      setSaving(false)
    }
  }

  const analyzeCall = async () => {
    if (!callId) return

    setAnalyzing(true)
    try {
      const response = await fetch(`/api/ai-calls/${callId}/analyze`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' }
      })

      const data = await response.json()

      if (data.success) {
        toast.success("Call analyzed successfully!")
        setAiAnalysis(data.analysis)
        setCall(data.call)
        
        // Refresh to get updated lead status
        await fetchCallDetails()
      } else {
        toast.error(data.error || "Failed to analyze call")
      }
    } catch (error) {
      console.error("Error analyzing call:", error)
      toast.error("Failed to analyze call")
    } finally {
      setAnalyzing(false)
    }
  }

  const syncAndAnalyze = async () => {
    if (!callId) return

    setAnalyzing(true)
    try {
      toast.info("Syncing call data from Bland.ai...")
      
      // First sync the call data
      const syncResponse = await fetch(`/api/ai-calls/${callId}/sync`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' }
      })

      const syncData = await syncResponse.json()

      if (syncData.success) {
        toast.success("Call synced and analyzed successfully!")
        
        // Refresh the call details to show updated data
        await fetchCallDetails()
        
        if (syncData.analysis) {
          setAiAnalysis(syncData.analysis.analysis)
        }
      } else {
        toast.error(syncData.error || "Failed to sync call")
      }
    } catch (error) {
      console.error("Error syncing call:", error)
      toast.error("Failed to sync call")
    } finally {
      setAnalyzing(false)
    }
  }

  const sendFollowUpEmail = async () => {
    if (!callId) return

    setSendingEmail(true)
    try {
      const response = await fetch(`/api/ai-calls/${callId}/send-email`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' }
      })

      const data = await response.json()

      if (data.success) {
        toast.success(`Follow-up email sent to ${data.sentTo}`)
        fetchCallDetails() // Refresh to show email sent status
      } else {
        toast.error(data.error || "Failed to send email")
      }
    } catch (error) {
      console.error("Error sending email:", error)
      toast.error("Failed to send email")
    } finally {
      setSendingEmail(false)
    }
  }

  const copyTranscript = () => {
    if (!call?.transcript || call.transcript.length === 0) {
      toast.error("No transcript available")
      return
    }

    const transcriptText = call.transcript
      .map(entry => {
        const speaker = entry.speaker || entry.user || 'unknown';
        const isAI = speaker === 'ai' || speaker === 'assistant';
        return `${isAI ? 'AI' : 'Human'}: ${entry.text}`;
      })
      .join('\n\n')

    navigator.clipboard.writeText(transcriptText)
    toast.success("Transcript copied to clipboard")
  }

  const downloadTranscript = () => {
    if (!call?.transcript || call.transcript.length === 0) {
      toast.error("No transcript available")
      return
    }

    const transcriptText = call.transcript
      .map(entry => {
        const speaker = entry.speaker || entry.user || 'unknown';
        const isAI = speaker === 'ai' || speaker === 'assistant';
        return `${isAI ? 'AI' : 'Human'}: ${entry.text}`;
      })
      .join('\n\n')

    const blob = new Blob([transcriptText], { type: 'text/plain' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `call-transcript-${call.id}.txt`
    document.body.appendChild(a)
    a.click()
    document.body.removeChild(a)
    URL.revokeObjectURL(url)

    toast.success("Transcript downloaded")
  }

  const getStatusBadge = (status: string) => {
    const statusConfig: Record<string, { variant: any; icon: any }> = {
      completed: { variant: "default", icon: CheckCircle2 },
      failed: { variant: "destructive", icon: XCircle },
      'in-progress': { variant: "secondary", icon: Phone },
      queued: { variant: "outline", icon: Clock },
      ringing: { variant: "secondary", icon: Phone },
    }

    const config = statusConfig[status] || { variant: "outline", icon: AlertCircle }
    const Icon = config.icon

    return (
      <Badge variant={config.variant} className="gap-1">
        <Icon className="h-3 w-3" />
        {status}
      </Badge>
    )
  }

  const formatDuration = (value?: number) => {
    if (!value) return "N/A"
    // callLength from Bland.ai is in minutes (decimal), convert to seconds
    const totalSeconds = Math.round(value * 60)
    const mins = Math.floor(totalSeconds / 60)
    const secs = totalSeconds % 60
    return `${mins}m ${secs}s`
  }

  const formatTimestamp = (timestamp: number) => {
    const seconds = Math.floor(timestamp)
    const mins = Math.floor(seconds / 60)
    const secs = seconds % 60
    return `${mins}:${secs.toString().padStart(2, '0')}`
  }

  if (!call && !loading) {
    return null
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-4xl h-[90vh] flex flex-col p-0">
        <DialogHeader className="px-6 pt-6 pb-4">
          <div className="flex items-center justify-between">
            <DialogTitle>Call Details</DialogTitle>
            <div className="flex gap-2">
              <Button
                variant="outline"
                size="sm"
                onClick={syncAndAnalyze}
                disabled={analyzing || loading}
              >
                <Sparkles className={`h-4 w-4 mr-2 ${analyzing ? 'animate-pulse' : ''}`} />
                Sync & Analyze
              </Button>
              <Button
                variant="outline"
                size="sm"
                onClick={fetchCallDetails}
                disabled={loading}
              >
                <RefreshCw className={`h-4 w-4 mr-2 ${loading ? 'animate-spin' : ''}`} />
                Refresh
              </Button>
            </div>
          </div>
        </DialogHeader>

        {loading && !call ? (
          <div className="flex items-center justify-center py-8 px-6">
            <RefreshCw className="h-8 w-8 animate-spin text-muted-foreground" />
          </div>
        ) : call ? (
          <div className="flex-1 overflow-y-auto px-6 custom-scrollbar">
            <div className="space-y-6 pb-6 pr-2">
              {/* Call Info */}
              <div className="grid grid-cols-2 gap-6">
                <div>
                  <Label className="text-muted-foreground">Status</Label>
                  <div className="mt-1">{getStatusBadge(call.status)}</div>
                </div>
                <div>
                  <Label className="text-muted-foreground">Duration</Label>
                  <p className="mt-1 font-medium">{formatDuration(call.callLength || call.duration)}</p>
                </div>
                <div>
                  <Label className="text-muted-foreground">Phone Number</Label>
                  <p className="mt-1 font-medium">{call.phoneNumber}</p>
                </div>
                <div>
                  <Label className="text-muted-foreground">Answered By</Label>
                  <p className="mt-1 font-medium capitalize">{call.answeredBy || 'Unknown'}</p>
                </div>
              </div>

              {/* Contact Info */}
              {(call.Lead || call.Customer) && (
                <>
                  <Separator />
                  <div>
                    <Label className="text-muted-foreground">Contact</Label>
                    <div className="mt-2 space-y-1">
                      <p className="font-medium">
                        {call.Lead?.name || call.Customer?.name}
                      </p>
                      <p className="text-sm text-muted-foreground">
                        {call.Lead?.company || call.Customer?.company}
                      </p>
                      <p className="text-sm text-muted-foreground">
                        {call.Lead?.email || call.Customer?.email}
                      </p>
                    </div>
                  </div>
                </>
              )}



              {/* Analysis */}
              {(call.callSuccessful !== undefined || call.userEngaged !== undefined || call.userSentiment || call.summary) && (
                <>
                  <Separator />
                  <div>
                    <div className="flex items-center justify-between mb-3">
                      <Label className="text-muted-foreground">Call Analysis</Label>
                      {call.summary && (
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={analyzeCall}
                          disabled={analyzing}
                        >
                          <Sparkles className={`h-4 w-4 mr-2 ${analyzing ? 'animate-spin' : ''}`} />
                          {analyzing ? 'Analyzing...' : 'AI Re-analyze'}
                        </Button>
                      )}
                    </div>
                    <div className="mt-2 grid grid-cols-3 gap-4">
                      {call.callSuccessful !== undefined && (
                        <div>
                          <p className="text-sm text-muted-foreground">Success</p>
                          <Badge variant={call.callSuccessful ? "default" : "secondary"}>
                            {call.callSuccessful ? "Yes" : "No"}
                          </Badge>
                        </div>
                      )}
                      {call.userEngaged !== undefined && (
                        <div>
                          <p className="text-sm text-muted-foreground">Engaged</p>
                          <Badge variant={call.userEngaged ? "default" : "secondary"}>
                            {call.userEngaged ? "Yes" : "No"}
                          </Badge>
                        </div>
                      )}
                      {call.userSentiment && (
                        <div>
                          <p className="text-sm text-muted-foreground">Sentiment</p>
                          <Badge 
                            variant={
                              call.userSentiment === 'positive' ? 'default' : 
                              call.userSentiment === 'negative' ? 'destructive' : 
                              'secondary'
                            }
                          >
                            {call.userSentiment}
                          </Badge>
                        </div>
                      )}
                    </div>
                    {aiAnalysis && aiAnalysis.reasoning && (
                      <div className="mt-3 p-3 bg-blue-50 dark:bg-blue-950/20 rounded-lg border border-blue-200 dark:border-blue-900">
                        <p className="text-sm text-blue-900 dark:text-blue-100">
                          <strong>AI Insight:</strong> {aiAnalysis.reasoning}
                        </p>
                      </div>
                    )}
                  </div>
                </>
              )}

              {/* Summary */}
              {call.summary && (
                <>
                  <Separator />
                  <div>
                    <div className="flex items-center justify-between mb-2">
                      <Label className="text-muted-foreground">Summary</Label>
                      <div className="flex items-center gap-2">
                        <TranslateSummary 
                          callId={call.id}
                          originalSummary={call.summary}
                          originalNextSteps={call.nextSteps}
                        />
                        {(call.Lead?.email || call.Customer?.email) && !call.nextSteps && (
                          <>
                            {/* Email Status Indicator */}
                            {call.emailSent ? (
                              <div className="flex items-center gap-1.5 px-2.5 py-1 bg-green-50 dark:bg-green-950/20 rounded-md border border-green-200 dark:border-green-800">
                                <div className="relative flex h-2 w-2">
                                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-green-400 opacity-75"></span>
                                  <span className="relative inline-flex rounded-full h-2 w-2 bg-green-500"></span>
                                </div>
                                <span className="text-xs font-medium text-green-700 dark:text-green-300">
                                  Email Sent
                                </span>
                              </div>
                            ) : autoEmailStatus === 'failed' ? (
                              <div className="flex items-center gap-1.5 px-2.5 py-1 bg-amber-50 dark:bg-amber-950/20 rounded-md border border-amber-200 dark:border-amber-800">
                                <div className="relative flex h-2 w-2">
                                  <span className="relative inline-flex rounded-full h-2 w-2 bg-amber-500"></span>
                                </div>
                                <span className="text-xs font-medium text-amber-700 dark:text-amber-300">
                                  Not Sent
                                </span>
                              </div>
                            ) : (
                              <div className="flex items-center gap-1.5 px-2.5 py-1 bg-slate-50 dark:bg-slate-800 rounded-md border border-slate-200 dark:border-slate-700">
                                <div className="relative flex h-2 w-2">
                                  <span className="relative inline-flex rounded-full h-2 w-2 bg-slate-400"></span>
                                </div>
                                <span className="text-xs font-medium text-slate-600 dark:text-slate-400">
                                  Pending
                                </span>
                              </div>
                            )}
                            
                            <Button
                              variant={call.emailSent ? "outline" : "default"}
                              size="sm"
                              onClick={sendFollowUpEmail}
                              disabled={sendingEmail}
                            >
                              <Mail className={`h-4 w-4 mr-2 ${sendingEmail ? 'animate-pulse' : ''}`} />
                              {sendingEmail ? 'Sending...' : call.emailSent ? 'Resend Email' : 'Send Follow-up Email'}
                            </Button>
                          </>
                        )}
                      </div>
                    </div>
                    <p className="mt-2 text-sm">{call.summary}</p>
                    
                    {(call.Lead?.email || call.Customer?.email) && !call.nextSteps && call.emailSent && call.emailSentAt && (
                      <p className="text-xs text-muted-foreground mt-2">
                        Email sent on {new Date(call.emailSentAt).toLocaleString()}
                      </p>
                    )}
                  </div>
                </>
              )}

              {/* Next Steps */}
              {call.nextSteps && (
                <>
                  <Separator />
                  <div>
                    <div className="flex items-center justify-between mb-2">
                      <Label className="text-muted-foreground">Next Steps</Label>
                      {(call.Lead?.email || call.Customer?.email) && call.summary && (
                        <div className="flex items-center gap-2">
                          {/* Email Status Indicator */}
                          {call.emailSent ? (
                            <div className="flex items-center gap-1.5 px-2.5 py-1 bg-green-50 dark:bg-green-950/20 rounded-md border border-green-200 dark:border-green-800">
                              <div className="relative flex h-2 w-2">
                                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-green-400 opacity-75"></span>
                                <span className="relative inline-flex rounded-full h-2 w-2 bg-green-500"></span>
                              </div>
                              <span className="text-xs font-medium text-green-700 dark:text-green-300">
                                Email Sent
                              </span>
                            </div>
                          ) : autoEmailStatus === 'failed' ? (
                            <div className="flex items-center gap-1.5 px-2.5 py-1 bg-amber-50 dark:bg-amber-950/20 rounded-md border border-amber-200 dark:border-amber-800">
                              <div className="relative flex h-2 w-2">
                                <span className="relative inline-flex rounded-full h-2 w-2 bg-amber-500"></span>
                              </div>
                              <span className="text-xs font-medium text-amber-700 dark:text-amber-300">
                                Not Sent
                              </span>
                            </div>
                          ) : (
                            <div className="flex items-center gap-1.5 px-2.5 py-1 bg-slate-50 dark:bg-slate-800 rounded-md border border-slate-200 dark:border-slate-700">
                              <div className="relative flex h-2 w-2">
                                <span className="relative inline-flex rounded-full h-2 w-2 bg-slate-400"></span>
                              </div>
                              <span className="text-xs font-medium text-slate-600 dark:text-slate-400">
                                Pending
                              </span>
                            </div>
                          )}
                          <Button
                            variant={call.emailSent ? "outline" : "default"}
                            size="sm"
                            onClick={sendFollowUpEmail}
                            disabled={sendingEmail}
                          >
                            <Mail className={`h-4 w-4 mr-2 ${sendingEmail ? 'animate-pulse' : ''}`} />
                            {sendingEmail ? 'Sending...' : call.emailSent ? 'Resend Email' : 'Send Follow-up Email'}
                          </Button>
                        </div>
                      )}
                    </div>
                    <div className="mt-2 space-y-2">
                      {call.nextSteps.split('\n').map((step, index) => (
                        <div key={index} className="flex items-start gap-2 text-sm">
                          <span className="text-primary mt-0.5">•</span>
                          <span>{step}</span>
                        </div>
                      ))}
                    </div>
                    {call.emailSent && call.emailSentAt && (
                      <p className="text-xs text-muted-foreground mt-2">
                        Email sent on {new Date(call.emailSentAt).toLocaleString()}
                      </p>
                    )}
                  </div>
                </>
              )}

              {/* Key Insights from AI Analysis */}
              {aiAnalysis?.keyInsights && aiAnalysis.keyInsights.length > 0 && (
                <>
                  <Separator />
                  <div>
                    <Label className="text-muted-foreground flex items-center gap-2">
                      <Sparkles className="h-4 w-4 text-purple-600" />
                      Key Insights
                    </Label>
                    <div className="mt-2 space-y-2">
                      {aiAnalysis.keyInsights.map((insight: string, index: number) => (
                        <div key={index} className="flex items-start gap-2 text-sm p-2 bg-purple-50 dark:bg-purple-950/20 rounded border border-purple-200 dark:border-purple-900">
                          <Target className="h-4 w-4 text-purple-600 mt-0.5 flex-shrink-0" />
                          <span className="text-purple-900 dark:text-purple-100">{insight}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                </>
              )}

              {/* Transcript */}
              {call.transcript && call.transcript.length > 0 && (
                <>
                  <Separator />
                  <div id="transcript-section">
                    <div className="flex items-center justify-between mb-3">
                      <Label className="text-muted-foreground">Conversation Transcript</Label>
                      <div className="flex gap-2">
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={copyTranscript}
                        >
                          <Copy className="h-4 w-4 mr-2" />
                          Copy
                        </Button>
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={downloadTranscript}
                        >
                          <Download className="h-4 w-4 mr-2" />
                          Download
                        </Button>
                      </div>
                    </div>
                    <div className="space-y-3 bg-muted/50 p-4 rounded-lg">
                      {call.transcript.map((entry, index) => {
                        const speaker = entry.speaker || entry.user || 'unknown';
                        const isAI = speaker === 'ai' || speaker === 'assistant';
                        return (
                          <div key={index} className="space-y-1">
                            <div className="flex items-center gap-2">
                              <Badge variant={isAI ? 'secondary' : 'outline'}>
                                {isAI ? (
                                  <>
                                    <MessageSquare className="h-3 w-3 mr-1" />
                                    AI
                                  </>
                                ) : (
                                  <>
                                    <User className="h-3 w-3 mr-1" />
                                    Human
                                  </>
                                )}
                              </Badge>
                              <span className="text-xs text-muted-foreground">
                                {formatTimestamp(entry.timestamp)}
                              </span>
                            </div>
                            <p className="text-sm pl-4">{entry.text}</p>
                          </div>
                        );
                      })}
                    </div>
                  </div>

                  {/* User Replies Only */}
                  <Separator />
                  <div>
                    <div className="flex items-center justify-between mb-3">
                      <Label className="text-muted-foreground">User Replies Only</Label>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => {
                          const userReplies = call.transcript
                            .filter(entry => {
                              const speaker = entry.speaker || entry.user || '';
                              return speaker === 'human' || speaker === 'user';
                            })
                            .map((entry, i) => `${i + 1}. ${entry.text}`)
                            .join('\n\n');
                          
                          if (userReplies) {
                            navigator.clipboard.writeText(userReplies);
                            toast.success("User replies copied to clipboard");
                          } else {
                            toast.error("No user replies found");
                          }
                        }}
                      >
                        <Copy className="h-4 w-4 mr-2" />
                        Copy
                      </Button>
                    </div>
                    <div className="space-y-2 bg-blue-50 dark:bg-blue-950/20 p-4 rounded-lg border border-blue-200 dark:border-blue-900">
                      {call.transcript
                        .filter(entry => {
                          const speaker = entry.speaker || entry.user || '';
                          return speaker === 'human' || speaker === 'user';
                        })
                        .map((entry, index) => (
                          <div key={index} className="space-y-1">
                            <div className="flex items-center gap-2">
                              <Badge variant="outline">
                                <User className="h-3 w-3 mr-1" />
                                Reply {index + 1}
                              </Badge>
                              <span className="text-xs text-muted-foreground">
                                {formatTimestamp(entry.timestamp)}
                              </span>
                            </div>
                            <p className="text-sm pl-4 text-blue-900 dark:text-blue-100">{entry.text}</p>
                          </div>
                        ))}
                      {call.transcript.filter(entry => {
                        const speaker = entry.speaker || entry.user || '';
                        return speaker === 'human' || speaker === 'user';
                      }).length === 0 && (
                        <p className="text-sm text-muted-foreground text-center py-2">No user replies recorded</p>
                      )}
                    </div>
                  </div>
                </>
              )}

              {/* Recording */}
              <Separator />
              <div id="recording-section">
                <div className="flex items-center justify-between mb-3">
                  <Label className="text-base font-semibold">Call Recording</Label>
                  {call.recordingUrl && (
                    <Badge variant="default" className="gap-1">
                      <CheckCircle2 className="h-3 w-3" />
                      Available
                    </Badge>
                  )}
                </div>
                {call.recordingUrl ? (
                  <div className="space-y-3">
                    <div className="bg-muted/30 p-4 rounded-lg border">
                      <audio controls className="w-full" controlsList="nodownload">
                        <source src={call.recordingUrl} type="audio/mpeg" />
                        <source src={call.recordingUrl} type="audio/wav" />
                        <source src={call.recordingUrl} type="audio/mp4" />
                        Your browser does not support the audio element.
                      </audio>
                    </div>
                    <div className="flex gap-2">
                      <Button
                        variant="outline"
                        size="sm"
                        asChild
                        className="flex-1"
                      >
                        <a href={call.recordingUrl} target="_blank" rel="noopener noreferrer" download>
                          <Download className="h-4 w-4 mr-2" />
                          Download Recording
                        </a>
                      </Button>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => {
                          navigator.clipboard.writeText(call.recordingUrl!)
                          toast.success("Recording URL copied to clipboard")
                        }}
                      >
                        <Copy className="h-4 w-4 mr-2" />
                        Copy URL
                      </Button>
                    </div>
                  </div>
                ) : (
                  <div className="space-y-3">
                    <div className="p-4 bg-blue-50 dark:bg-blue-950/20 border border-blue-200 dark:border-blue-900 rounded-lg">
                      <div className="flex items-start gap-3">
                        <Clock className="h-5 w-5 text-blue-600 dark:text-blue-400 mt-0.5 flex-shrink-0" />
                        <div>
                          <p className="text-sm font-medium text-blue-900 dark:text-blue-100">
                            {call.status === 'completed' 
                              ? 'Recording is being processed'
                              : 'Recording will be available soon'}
                          </p>
                          <p className="text-xs text-blue-700 dark:text-blue-300 mt-1">
                            {call.status === 'completed' 
                              ? 'Bland.ai typically processes recordings within 1-2 minutes after the call ends. Click the button below to check if it\'s ready.'
                              : 'The recording will be available once the call is completed.'}
                          </p>
                        </div>
                      </div>
                    </div>
                    {call.status === 'completed' && (
                      <Button
                        variant="default"
                        size="sm"
                        onClick={fetchCallDetails}
                        disabled={loading}
                        className="w-full"
                      >
                        <RefreshCw className={`h-4 w-4 mr-2 ${loading ? 'animate-spin' : ''}`} />
                        {loading ? 'Checking...' : 'Check for Recording'}
                      </Button>
                    )}
                  </div>
                )}
              </div>

              {/* Notes */}
              <Separator />
              <div>
                <Label htmlFor="notes">Notes</Label>
                <Textarea
                  id="notes"
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="Add notes about this call..."
                  className="mt-2 min-h-[100px]"
                />
                <Button
                  onClick={saveNotes}
                  disabled={saving}
                  className="mt-2"
                  size="sm"
                >
                  <Save className="h-4 w-4 mr-2" />
                  {saving ? "Saving..." : "Save Notes"}
                </Button>
              </div>
            </div>
          </div>
        ) : null}
      </DialogContent>
    </Dialog>
  )
}
