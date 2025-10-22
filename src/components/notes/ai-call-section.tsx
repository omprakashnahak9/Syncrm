"use client";

import { useState } from "react";
import { Phone, Clock, CheckCircle, XCircle, Play, Download, MessageSquare, Brain, TrendingUp, RefreshCw, Loader2 } from "lucide-react";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { format } from "date-fns";
import { toast } from "sonner";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import type { AICall } from "@/types/ai-call";

interface AICallSectionProps {
  calls: AICall[];
  onRefresh?: () => void;
}

const statusColors: Record<string, string> = {
  completed: "bg-green-100 text-green-800",
  failed: "bg-red-100 text-red-800",
  queued: "bg-yellow-100 text-yellow-800",
  in_progress: "bg-blue-100 text-blue-800",
};

const sentimentColors: Record<string, string> = {
  positive: "text-green-600",
  neutral: "text-gray-600",
  negative: "text-red-600",
};

export function AICallSection({ calls, onRefresh }: AICallSectionProps) {
  const [refreshing, setRefreshing] = useState<string | null>(null);
  const [generatingAnalysis, setGeneratingAnalysis] = useState<string | null>(null);

  if (calls.length === 0) {
    return (
      <div className="text-center py-6 text-muted-foreground">
        <Phone className="h-8 w-8 mx-auto mb-2 opacity-50" />
        <p className="text-sm">No AI calls yet</p>
      </div>
    );
  }

  const formatDuration = (seconds?: number) => {
    if (!seconds) return "N/A";
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, "0")}`;
  };

  const handleRefreshCall = async (callId: string) => {
    setRefreshing(callId);
    try {
      const response = await fetch(`/api/ai-calls/${callId}/sync`, {
        method: 'POST',
      });
      
      if (!response.ok) throw new Error('Failed to sync call');
      
      toast.success('Call status updated');
      if (onRefresh) onRefresh();
    } catch (error) {
      console.error('Error syncing call:', error);
      toast.error('Failed to sync call status');
    } finally {
      setRefreshing(null);
    }
  };

  const handleGenerateAnalysis = async (callId: string) => {
    setGeneratingAnalysis(callId);
    try {
      const response = await fetch(`/api/ai-calls/${callId}/analyze`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
      });
      
      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.error || 'Failed to generate analysis');
      }
      
      const result = await response.json();
      toast.success('AI analysis generated successfully!');
      
      if (result.noteCreated) {
        toast.success('Analysis note added to lead');
      }
      
      if (onRefresh) onRefresh();
    } catch (error) {
      console.error('Error generating analysis:', error);
      toast.error(error instanceof Error ? error.message : 'Failed to generate AI analysis');
    } finally {
      setGeneratingAnalysis(null);
    }
  };

  return (
    <div className="space-y-3">
      {calls.map((call) => (
        <Card key={call.id} className="p-4">
          {/* Call Header */}
          <div className="flex items-start justify-between mb-3">
            <div className="flex-1">
              <div className="flex items-center gap-2 mb-1">
                <Phone className="h-4 w-4 text-muted-foreground" />
                <p className="font-medium text-sm">{call.phoneNumber}</p>
              </div>
              <p className="text-xs text-muted-foreground ml-6">
                {format(new Date(call.createdAt), "PPp")}
              </p>
              {call.completedAt && (
                <p className="text-xs text-muted-foreground ml-6">
                  Completed: {format(new Date(call.completedAt), "PPp")}
                </p>
              )}
            </div>
            <div className="flex items-center gap-2">
              <Button
                variant="ghost"
                size="sm"
                className="h-7 px-2"
                onClick={() => handleRefreshCall(call.id)}
                disabled={refreshing === call.id}
              >
                <RefreshCw className={`h-3 w-3 ${refreshing === call.id ? 'animate-spin' : ''}`} />
              </Button>
              <Badge className={statusColors[call.status] || "bg-gray-100 text-gray-800"}>
                {call.status.replace("_", " ")}
              </Badge>
            </div>
          </div>

          {/* Call ID for reference */}
          <div className="mb-3 text-xs text-muted-foreground">
            <span className="font-medium">Call ID:</span> {call.blandCallId}
          </div>

          {/* Call Stats */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-3 p-3 bg-muted/30 rounded-lg">
            <div className="flex flex-col">
              <span className="text-xs text-muted-foreground mb-1">Duration</span>
              <div className="flex items-center gap-1">
                <Clock className="h-3 w-3 text-muted-foreground" />
                <span className="text-sm font-medium">{formatDuration(call.callLength)}</span>
              </div>
            </div>
            
            <div className="flex flex-col">
              <span className="text-xs text-muted-foreground mb-1">Status</span>
              <div className="flex items-center gap-1">
                {call.callSuccessful !== undefined ? (
                  call.callSuccessful ? (
                    <>
                      <CheckCircle className="h-3 w-3 text-green-600" />
                      <span className="text-sm font-medium text-green-600">Successful</span>
                    </>
                  ) : (
                    <>
                      <XCircle className="h-3 w-3 text-red-600" />
                      <span className="text-sm font-medium text-red-600">Failed</span>
                    </>
                  )
                ) : (
                  <span className="text-sm text-muted-foreground">Pending</span>
                )}
              </div>
            </div>

            {call.answeredBy && (
              <div className="flex flex-col">
                <span className="text-xs text-muted-foreground mb-1">Answered By</span>
                <span className="text-sm font-medium capitalize">{call.answeredBy}</span>
              </div>
            )}
            
            {call.userSentiment && (
              <div className="flex flex-col">
                <span className="text-xs text-muted-foreground mb-1">Sentiment</span>
                <div className="flex items-center gap-1">
                  <TrendingUp className={`h-3 w-3 ${sentimentColors[call.userSentiment]}`} />
                  <span className={`text-sm font-medium ${sentimentColors[call.userSentiment]} capitalize`}>
                    {call.userSentiment}
                  </span>
                </div>
              </div>
            )}
          </div>

          {/* Task/Purpose */}
          {call.task && (
            <div className="mb-3 p-3 bg-blue-50 dark:bg-blue-950/20 rounded-lg border border-blue-200 dark:border-blue-900">
              <p className="text-xs font-medium text-blue-900 dark:text-blue-100 mb-1 flex items-center gap-1">
                <MessageSquare className="h-3 w-3" />
                Call Purpose
              </p>
              <p className="text-sm text-blue-800 dark:text-blue-200">{call.task}</p>
            </div>
          )}

          {/* Call Summary */}
          {call.summary && (
            <div className="mb-3 p-3 bg-green-50 dark:bg-green-950/20 rounded-lg border border-green-200 dark:border-green-900">
              <p className="text-xs font-medium text-green-900 dark:text-green-100 mb-1 flex items-center gap-1">
                <MessageSquare className="h-3 w-3" />
                Call Summary
              </p>
              <p className="text-sm text-green-800 dark:text-green-200">{call.summary}</p>
            </div>
          )}

          {/* Status Message for Pending Calls */}
          {call.status === "queued" && (
            <div className="mb-3 p-3 bg-yellow-50 dark:bg-yellow-950/20 rounded-lg border border-yellow-200 dark:border-yellow-900">
              <p className="text-sm text-yellow-800 dark:text-yellow-200">
                ⏳ This call is queued and will be processed soon. Details will appear once the call is completed.
              </p>
            </div>
          )}

          {call.status === "in_progress" && (
            <div className="mb-3 p-3 bg-blue-50 dark:bg-blue-950/20 rounded-lg border border-blue-200 dark:border-blue-900">
              <p className="text-sm text-blue-800 dark:text-blue-200">
                📞 Call in progress... Details will be available once completed.
              </p>
            </div>
          )}

          {/* Recording Player */}
          {call.recordingUrl ? (
            <div className="mb-3 p-3 bg-muted/30 rounded-lg">
              <p className="text-xs font-medium mb-2 flex items-center gap-1">
                <Play className="h-3 w-3" />
                Call Recording
              </p>
              <audio controls className="w-full h-9 mb-2">
                <source src={call.recordingUrl} type="audio/mpeg" />
                <source src={call.recordingUrl} type="audio/wav" />
                <source src={call.recordingUrl} type="audio/ogg" />
                Your browser does not support the audio element.
              </audio>
              <Button
                variant="outline"
                size="sm"
                className="h-8 text-xs w-full"
                onClick={() => window.open(call.recordingUrl, "_blank")}
              >
                <Download className="h-3 w-3 mr-1" />
                Download Recording
              </Button>
            </div>
          ) : call.status === "completed" ? (
            <div className="mb-3 p-3 bg-muted/30 rounded-lg text-center">
              <p className="text-xs text-muted-foreground">
                Recording not available for this call
              </p>
            </div>
          ) : null}

          {/* AI Analysis Section - Always Show */}
          <Accordion type="single" collapsible className="border-t pt-2 mt-3">
            <AccordionItem value="analysis" className="border-0">
              <AccordionTrigger className="py-3 text-sm font-medium hover:no-underline">
                <div className="flex items-center gap-2">
                  <Brain className="h-4 w-4 text-purple-600" />
                  <span>AI Analysis by Gemini</span>
                  {call.analysis && (
                    <Badge variant="secondary" className="ml-2">Available</Badge>
                  )}
                </div>
              </AccordionTrigger>
              <AccordionContent className="text-sm space-y-3 pt-2">
                {call.analysis ? (
                  <>
                    {call.analysis.sentiment && (
                      <div className="p-3 bg-muted/50 rounded-lg">
                        <p className="font-semibold mb-1">Sentiment Analysis:</p>
                        <p className={`${sentimentColors[call.analysis.sentiment]} capitalize text-base font-medium`}>
                          {call.analysis.sentiment}
                        </p>
                      </div>
                    )}

                    {call.analysis.keyPoints && call.analysis.keyPoints.length > 0 && (
                      <div className="p-3 bg-muted/50 rounded-lg">
                        <p className="font-semibold mb-2">Key Discussion Points:</p>
                        <ul className="list-disc list-inside space-y-1.5 text-muted-foreground">
                          {call.analysis.keyPoints.map((point, idx) => (
                            <li key={idx} className="leading-relaxed">{point}</li>
                          ))}
                        </ul>
                      </div>
                    )}

                    {call.analysis.actionItems && call.analysis.actionItems.length > 0 && (
                      <div className="p-3 bg-amber-50 dark:bg-amber-950/20 rounded-lg border border-amber-200 dark:border-amber-900">
                        <p className="font-semibold mb-2 text-amber-900 dark:text-amber-100">Action Items:</p>
                        <ul className="list-disc list-inside space-y-1.5 text-amber-800 dark:text-amber-200">
                          {call.analysis.actionItems.map((item, idx) => (
                            <li key={idx} className="leading-relaxed">{item}</li>
                          ))}
                        </ul>
                      </div>
                    )}

                    {call.analysis.customerInterest && (
                      <div className="p-3 bg-muted/50 rounded-lg">
                        <p className="font-semibold mb-1">Customer Interest Level:</p>
                        <p className="text-muted-foreground">{call.analysis.customerInterest}</p>
                      </div>
                    )}

                    {call.analysis.callQuality && (
                      <div className="p-3 bg-muted/50 rounded-lg">
                        <p className="font-semibold mb-1">Call Quality Assessment:</p>
                        <p className="text-muted-foreground">{call.analysis.callQuality}</p>
                      </div>
                    )}

                    {call.analysis.nextSteps && call.analysis.nextSteps.length > 0 && (
                      <div className="p-3 bg-blue-50 dark:bg-blue-950/20 rounded-lg border border-blue-200 dark:border-blue-900">
                        <p className="font-semibold mb-2 text-blue-900 dark:text-blue-100">Recommended Next Steps:</p>
                        <ul className="list-disc list-inside space-y-1.5 text-blue-800 dark:text-blue-200">
                          {call.analysis.nextSteps.map((step, idx) => (
                            <li key={idx} className="leading-relaxed">{step}</li>
                          ))}
                        </ul>
                      </div>
                    )}
                  </>
                ) : call.status === "completed" ? (
                  <div className="p-4 bg-muted/30 rounded-lg text-center">
                    <Brain className="h-8 w-8 mx-auto mb-2 text-muted-foreground opacity-50" />
                    <p className="text-muted-foreground mb-3">
                      AI analysis not yet generated for this call
                    </p>
                    <Button 
                      variant="outline" 
                      size="sm"
                      onClick={() => handleGenerateAnalysis(call.id)}
                      disabled={generatingAnalysis === call.id}
                    >
                      {generatingAnalysis === call.id ? (
                        <>
                          <Loader2 className="h-3 w-3 mr-2 animate-spin" />
                          Generating...
                        </>
                      ) : (
                        <>
                          <Brain className="h-3 w-3 mr-2" />
                          Generate AI Analysis
                        </>
                      )}
                    </Button>
                  </div>
                ) : (
                  <div className="p-4 bg-muted/30 rounded-lg text-center">
                    <p className="text-muted-foreground text-sm">
                      AI analysis will be available once the call is completed
                    </p>
                  </div>
                )}
              </AccordionContent>
            </AccordionItem>
          </Accordion>

          {/* Next Steps */}
          {call.nextSteps && call.nextSteps.length > 0 && (
            <div className="mt-2 pt-2 border-t">
              <p className="text-xs font-medium mb-1">Next Steps:</p>
              <ul className="list-disc list-inside space-y-1 text-xs text-muted-foreground">
                {call.nextSteps.map((step, idx) => (
                  <li key={idx}>{step}</li>
                ))}
              </ul>
            </div>
          )}

          {/* Transcript Section - Always Show */}
          <Accordion type="single" collapsible className="border-t mt-2">
            <AccordionItem value="transcript" className="border-0">
              <AccordionTrigger className="py-3 text-sm font-medium hover:no-underline">
                <div className="flex items-center gap-2">
                  <MessageSquare className="h-4 w-4" />
                  <span>Conversation Transcript</span>
                  {call.transcript && (
                    <Badge variant="secondary" className="ml-2">Available</Badge>
                  )}
                </div>
              </AccordionTrigger>
              <AccordionContent className="text-sm pt-2">
                {call.transcript ? (
                  <div className="space-y-2 max-h-96 overflow-y-auto p-2">
                    {Array.isArray(call.transcript) ? (
                      call.transcript.map((entry: any, idx: number) => (
                        <div key={idx} className="p-3 bg-muted/30 rounded-lg">
                          <p className="font-semibold text-xs text-muted-foreground mb-1">
                            {entry.speaker || entry.role || "Speaker"}
                          </p>
                          <p className="text-sm leading-relaxed">
                            {entry.text || entry.message || entry.content}
                          </p>
                          {entry.timestamp && (
                            <p className="text-xs text-muted-foreground mt-1">
                              {entry.timestamp}
                            </p>
                          )}
                        </div>
                      ))
                    ) : typeof call.transcript === 'string' ? (
                      <div className="p-3 bg-muted/30 rounded-lg">
                        <p className="whitespace-pre-wrap">{call.transcript}</p>
                      </div>
                    ) : (
                      <div className="p-3 bg-muted/30 rounded-lg">
                        <pre className="text-xs overflow-x-auto">
                          {JSON.stringify(call.transcript, null, 2)}
                        </pre>
                      </div>
                    )}
                  </div>
                ) : call.status === "completed" ? (
                  <div className="p-4 bg-muted/30 rounded-lg text-center">
                    <MessageSquare className="h-8 w-8 mx-auto mb-2 text-muted-foreground opacity-50" />
                    <p className="text-muted-foreground">
                      Transcript not available for this call
                    </p>
                  </div>
                ) : (
                  <div className="p-4 bg-muted/30 rounded-lg text-center">
                    <p className="text-muted-foreground text-sm">
                      Transcript will be available once the call is completed
                    </p>
                  </div>
                )}
              </AccordionContent>
            </AccordionItem>
          </Accordion>
        </Card>
      ))}
    </div>
  );
}
