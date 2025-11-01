"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Separator } from "@/components/ui/separator"
import { Languages, Loader2, Copy, Check, Sparkles, Globe } from "lucide-react"
import { toast } from "sonner"

const LANGUAGES = {
  en: 'English',
  es: 'Spanish (Español)',
  fr: 'French (Français)',
  de: 'German (Deutsch)',
  it: 'Italian (Italiano)',
  pt: 'Portuguese (Português)',
  ru: 'Russian (Русский)',
  ja: 'Japanese (日本語)',
  ko: 'Korean (한국어)',
  zh: 'Chinese (中文)',
  ar: 'Arabic (العربية)',
  hi: 'Hindi (हिंदी)',
  bn: 'Bengali (বাংলা)',
  pa: 'Punjabi (ਪੰਜਾਬੀ)',
  te: 'Telugu (తెలుగు)',
  mr: 'Marathi (मराठी)',
  ta: 'Tamil (தமிழ்)',
  gu: 'Gujarati (ગુજરાતી)',
  kn: 'Kannada (ಕನ್ನಡ)',
  ml: 'Malayalam (മലയാളം)',
  or: 'Odia (ଓଡ଼ିଆ)',
  ur: 'Urdu (اردو)'
}

const LANGUAGE_FLAGS: Record<string, string> = {
  en: '🇬🇧',
  es: '🇪🇸',
  fr: '🇫🇷',
  de: '🇩🇪',
  it: '🇮🇹',
  pt: '🇵🇹',
  ru: '🇷🇺',
  ja: '🇯🇵',
  ko: '🇰🇷',
  zh: '🇨🇳',
  ar: '🇸🇦',
  hi: '🇮🇳',
  bn: '🇧🇩',
  pa: '🇮🇳',
  te: '🇮🇳',
  mr: '🇮🇳',
  ta: '🇮🇳',
  gu: '🇮🇳',
  kn: '🇮🇳',
  ml: '🇮🇳',
  or: '🇮🇳',
  ur: '🇵🇰'
}

interface TranslateSummaryProps {
  callId: string
  originalSummary: string
  originalNextSteps?: string | null
}

export function TranslateSummary({ callId, originalSummary, originalNextSteps }: TranslateSummaryProps) {
  const [open, setOpen] = useState(false)
  const [selectedLanguage, setSelectedLanguage] = useState<string>("")
  const [loading, setLoading] = useState(false)
  const [translation, setTranslation] = useState<any>(null)
  const [copied, setCopied] = useState(false)

  const handleTranslate = async () => {
    if (!selectedLanguage) {
      toast.error("Please select a language")
      return
    }

    setLoading(true)
    try {
      const response = await fetch(`/api/ai-calls/${callId}/translate`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ language: selectedLanguage })
      })

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.error || 'Translation failed')
      }

      setTranslation(data.translation)
      toast.success(`Translated to ${LANGUAGES[selectedLanguage as keyof typeof LANGUAGES]}`)
    } catch (error) {
      console.error('Translation error:', error)
      toast.error(error instanceof Error ? error.message : 'Failed to translate')
    } finally {
      setLoading(false)
    }
  }

  const handleCopy = async () => {
    if (!translation) return

    const textToCopy = `Summary:\n${translation.summary}\n\n${translation.nextSteps ? `Next Steps:\n${translation.nextSteps}` : ''}`
    
    try {
      await navigator.clipboard.writeText(textToCopy)
      setCopied(true)
      toast.success("Copied to clipboard")
      setTimeout(() => setCopied(false), 2000)
    } catch (error) {
      toast.error("Failed to copy")
    }
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button variant="outline" size="sm" className="gap-2 hover:bg-accent">
          <Languages className="h-4 w-4" />
          Translate
        </Button>
      </DialogTrigger>
      <DialogContent className="max-w-5xl max-h-[90vh] overflow-hidden flex flex-col p-0">
        {/* Header */}
        <div className="px-6 pt-6 pb-4 border-b bg-gradient-to-r from-slate-50 to-slate-100 dark:from-slate-900 dark:to-slate-800">
          <div className="flex items-start justify-between">
            <div className="flex items-center gap-3">
              <div className="p-2.5 bg-white dark:bg-slate-800 rounded-xl shadow-sm border">
                <Languages className="h-5 w-5 text-slate-700 dark:text-slate-300" />
              </div>
              <div>
                <DialogTitle className="text-xl font-semibold text-slate-900 dark:text-slate-100">
                  Translate Summary
                </DialogTitle>
                <DialogDescription className="text-sm text-slate-600 dark:text-slate-400 mt-0.5">
                  Professional AI-powered translation • 21+ languages supported
                </DialogDescription>
              </div>
            </div>
          </div>
        </div>

        <div className="flex-1 overflow-y-auto px-6 py-4 space-y-5">
          {/* Language Selection */}
          <div className="bg-white dark:bg-slate-900 rounded-xl border shadow-sm p-5">
            <div className="flex gap-4">
              <div className="flex-1 space-y-2">
                <label className="text-sm font-medium text-slate-700 dark:text-slate-300">
                  Target Language
                </label>
                <Select value={selectedLanguage} onValueChange={setSelectedLanguage}>
                  <SelectTrigger className="h-11 bg-slate-50 dark:bg-slate-800 border-slate-200 dark:border-slate-700">
                    <SelectValue placeholder="Select a language..." />
                  </SelectTrigger>
                  <SelectContent className="max-h-[320px]">
                    {Object.entries(LANGUAGES).map(([code, name]) => (
                      <SelectItem key={code} value={code} className="cursor-pointer py-2.5">
                        <div className="flex items-center gap-2">
                          <span className="text-lg">{LANGUAGE_FLAGS[code]}</span>
                          <span>{name}</span>
                        </div>
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="flex items-end">
                <Button 
                  onClick={handleTranslate} 
                  disabled={!selectedLanguage || loading}
                  size="lg"
                  className="h-11 px-8 bg-slate-900 hover:bg-slate-800 dark:bg-slate-100 dark:hover:bg-slate-200 dark:text-slate-900"
                >
                  {loading ? (
                    <>
                      <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                      Translating...
                    </>
                  ) : (
                    <>
                      <Sparkles className="h-4 w-4 mr-2" />
                      Translate
                    </>
                  )}
                </Button>
              </div>
            </div>
          </div>

          {/* Original Summary */}
          <div className="bg-white dark:bg-slate-900 rounded-xl border shadow-sm overflow-hidden">
            <div className="px-5 py-4 bg-slate-50 dark:bg-slate-800/50 border-b">
              <div className="flex items-center gap-2.5">
                <div className="flex items-center justify-center w-8 h-8 rounded-lg bg-white dark:bg-slate-800 border shadow-sm">
                  <span className="text-lg">🇬🇧</span>
                </div>
                <div>
                  <p className="text-sm font-semibold text-slate-900 dark:text-slate-100">Original</p>
                  <p className="text-xs text-slate-500 dark:text-slate-400">English</p>
                </div>
              </div>
            </div>
            <div className="p-5 space-y-4">
              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-2.5">
                  Summary
                </p>
                <p className="text-sm leading-relaxed text-slate-700 dark:text-slate-300">
                  {originalSummary}
                </p>
              </div>
              {originalNextSteps && (
                <>
                  <Separator className="my-4" />
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-2.5">
                      Next Steps
                    </p>
                    <p className="text-sm leading-relaxed text-slate-700 dark:text-slate-300 whitespace-pre-wrap">
                      {originalNextSteps}
                    </p>
                  </div>
                </>
              )}
            </div>
          </div>

          {/* Translated Summary */}
          {translation && (
            <div className="bg-white dark:bg-slate-900 rounded-xl border-2 border-slate-900 dark:border-slate-100 shadow-lg overflow-hidden">
              <div className="px-5 py-4 bg-slate-900 dark:bg-slate-100 border-b border-slate-800 dark:border-slate-200">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2.5">
                    <div className="flex items-center justify-center w-8 h-8 rounded-lg bg-white dark:bg-slate-800 shadow-sm">
                      <span className="text-lg">{LANGUAGE_FLAGS[selectedLanguage]}</span>
                    </div>
                    <div>
                      <div className="flex items-center gap-2">
                        <p className="text-sm font-semibold text-white dark:text-slate-900">Translated</p>
                        <Badge variant="secondary" className="h-5 text-xs bg-white/20 dark:bg-slate-900/20 text-white dark:text-slate-900 border-0">
                          <Sparkles className="h-3 w-3 mr-1" />
                          AI
                        </Badge>
                      </div>
                      <p className="text-xs text-slate-300 dark:text-slate-600">{translation.languageName}</p>
                    </div>
                  </div>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={handleCopy}
                    className="h-8 gap-2 text-white dark:text-slate-900 hover:bg-white/10 dark:hover:bg-slate-900/10"
                  >
                    {copied ? (
                      <>
                        <Check className="h-4 w-4" />
                        <span className="text-xs font-medium">Copied</span>
                      </>
                    ) : (
                      <>
                        <Copy className="h-4 w-4" />
                        <span className="text-xs font-medium">Copy</span>
                      </>
                    )}
                  </Button>
                </div>
              </div>
              <div className="p-5 space-y-4 bg-slate-50/50 dark:bg-slate-800/30">
                <div>
                  <p className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-2.5">
                    Summary
                  </p>
                  <p className="text-sm leading-relaxed text-slate-900 dark:text-slate-100 font-medium">
                    {translation.summary}
                  </p>
                </div>
                {translation.nextSteps && (
                  <>
                    <Separator className="my-4" />
                    <div>
                      <p className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-2.5">
                        Next Steps
                      </p>
                      <p className="text-sm leading-relaxed text-slate-900 dark:text-slate-100 font-medium whitespace-pre-wrap">
                        {translation.nextSteps}
                      </p>
                    </div>
                  </>
                )}
              </div>
            </div>
          )}

          {/* Info */}
          <div className="flex items-start gap-3 p-4 bg-slate-50 dark:bg-slate-800/50 rounded-lg border">
            <div className="flex items-center justify-center w-8 h-8 rounded-lg bg-white dark:bg-slate-900 border flex-shrink-0">
              <Sparkles className="h-4 w-4 text-slate-600 dark:text-slate-400" />
            </div>
            <div className="space-y-1 pt-0.5">
              <p className="text-sm font-medium text-slate-900 dark:text-slate-100">
                Professional AI Translation
              </p>
              <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                Powered by Google Gemini AI. Maintains context, tone, and technical accuracy across {Object.keys(LANGUAGES).length} languages.
              </p>
            </div>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  )
}
