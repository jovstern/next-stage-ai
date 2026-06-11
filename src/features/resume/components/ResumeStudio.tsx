import { useEffect, useRef, useState } from 'react'
import { useNavigate, useSearch } from '@tanstack/react-router'
import { toast } from 'sonner'
import { Download, FileUp, Target } from 'lucide-react'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { useResumeAgent, useResumes } from '../hooks'
import type { GapAnalysis, ResumeAgentResponse } from '../types'
import { ChatPanel, type ChatMessage } from '@/components/chat/ChatPanel'
import { GapCard } from './GapCard'
import { JobPickerDialog } from './JobPickerDialog'
import { ResumePreview } from './ResumePreview'

const BUILD_THREAD_ID = 'resume-builder'

const WELCOME: ChatMessage = {
  id: 'welcome',
  role: 'assistant',
  content:
    "Hi! I'm your resume agent. Upload your existing resume, or tell me about yourself and I'll build one from scratch. Once you have a base resume, I can tailor it to any job you're tracking and show you what's missing.",
}

let messageCounter = 0
const nextId = () => `msg-${++messageCounter}`

export function ResumeStudio() {
  const search = useSearch({ from: '/_authed/resume' })
  const navigate = useNavigate({ from: '/resume' })
  const { data: resumes, isLoading } = useResumes()

  const [messages, setMessages] = useState<ChatMessage[]>([WELCOME])
  const [gap, setGap] = useState<GapAnalysis | null>(null)
  const [picker, setPicker] = useState<'tailor' | 'gap' | null>(null)
  const fileInputRef = useRef<HTMLInputElement>(null)

  const appendMessage = (message: Omit<ChatMessage, 'id'>) =>
    setMessages((prev) => [...prev, { ...message, id: nextId() }])

  const agent = useResumeAgent((chunk) => appendMessage({ role: 'status', content: chunk }))

  const baseResume = resumes?.find((resume) => resume.kind === 'base')
  const selectedResume =
    resumes?.find((resume) => resume.id === search.resumeId) ?? baseResume ?? resumes?.[0]

  const selectResume = (resumeId: string) =>
    void navigate({ search: (prev) => ({ ...prev, resumeId }), replace: true })

  const runAgent = (request: Parameters<typeof agent.mutate>[0]) => {
    setGap(null)
    agent.mutate(request, {
      onSuccess: (response: ResumeAgentResponse) => {
        appendMessage({ role: 'assistant', content: response.reply })
        if (response.gap) setGap(response.gap)
        if (response.resumeId) selectResume(response.resumeId)
      },
      onError: (error: Error) => {
        appendMessage({
          role: 'assistant',
          content: `Something went wrong: ${error.message}. Please try again.`,
        })
        toast.error('Agent request failed')
      },
    })
  }

  // Entry from job detail: /resume?tailor=<jobId> or ?gapFor=<jobId>
  const autoRan = useRef(false)
  useEffect(() => {
    if (autoRan.current || isLoading) return
    const jobId = search.tailor ?? search.gapFor
    if (!jobId) return
    autoRan.current = true
    void navigate({ search: { resumeId: search.resumeId }, replace: true })
    if (!baseResume) {
      appendMessage({
        role: 'assistant',
        content: 'You need a base resume first — upload one or build it with me, then tailor it to your tracked jobs.',
      })
      return
    }
    const mode = search.tailor ? 'tailor' : 'gap'
    appendMessage({ role: 'user', content: mode === 'tailor' ? 'Tailor my resume to this job' : "What's missing for this job?" })
    runAgent({ mode, resumeId: baseResume.id, jobId })
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isLoading])

  const handleFile = (file: File) => {
    if (file.size > 4 * 1024 * 1024) {
      toast.error('File too large (max 4MB)')
      return
    }
    const reader = new FileReader()
    reader.onload = () => {
      const base64 = (reader.result as string).split(',')[1]
      appendMessage({ role: 'user', content: `Uploaded ${file.name}` })
      runAgent({ mode: 'parse', file: { base64, mimeType: file.type || 'application/pdf' } })
    }
    reader.readAsDataURL(file)
  }

  const handleSend = (message: string) => {
    appendMessage({ role: 'user', content: message })
    runAgent({
      mode: 'build',
      threadId: BUILD_THREAD_ID,
      message,
      resumeId: baseResume?.id,
    })
  }

  const handleExportPdf = async () => {
    if (!selectedResume) return
    const { exportResumePdf } = await import('../pdf/exportResumePdf')
    await exportResumePdf(selectedResume)
  }

  const starters = []
  if (!baseResume) {
    starters.push(
      { label: '📄 Upload my resume', onSelect: () => fileInputRef.current?.click() },
      {
        label: '✏️ Build from scratch',
        onSelect: () =>
          handleSend("Let's build my resume from scratch. Ask me what you need to know."),
      },
    )
  } else {
    starters.push(
      { label: '🎯 Tailor to a tracked job', onSelect: () => setPicker('tailor') },
      { label: '🔍 What am I missing for a job?', onSelect: () => setPicker('gap') },
      {
        label: '💪 Strengthen my bullets',
        onSelect: () =>
          handleSend('Review my experience bullets and make them more impact-focused.'),
      },
    )
  }

  return (
    <div className="flex h-full flex-col">
      <div className="flex items-center justify-between gap-3 border-b px-6 py-3">
        <h1 className="font-heading text-2xl font-semibold tracking-tight">Resume Studio</h1>
        <div className="flex items-center gap-2">
          {resumes && resumes.length > 0 && (
            <Select value={selectedResume?.id} onValueChange={selectResume}>
              <SelectTrigger className="w-56">
                <SelectValue placeholder="Select resume" />
              </SelectTrigger>
              <SelectContent>
                {resumes.map((resume) => (
                  <SelectItem key={resume.id} value={resume.id}>
                    {resume.title}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          )}
          <Button variant="outline" onClick={() => fileInputRef.current?.click()}>
            <FileUp className="size-4" /> Upload
          </Button>
          <Button onClick={handleExportPdf} disabled={!selectedResume}>
            <Download className="size-4" /> Export PDF
          </Button>
        </div>
      </div>

      <div className="grid min-h-0 flex-1 grid-rows-[minmax(0,2fr)_minmax(0,3fr)] lg:grid-cols-5 lg:grid-rows-1">
        <div className="border-b lg:col-span-2 lg:border-r lg:border-b-0">
          <ChatPanel
            messages={messages}
            isWorking={agent.isPending}
            starters={starters}
            onSend={handleSend}
          />
        </div>
        <div className="space-y-4 overflow-y-auto bg-muted/30 p-6 lg:col-span-3">
          {selectedResume?.matchScore !== undefined && (
            <div className="mx-auto flex max-w-2xl items-center gap-2">
              <Badge className="bg-ai text-ai-foreground">
                <Target className="size-3" /> Match score: {selectedResume.matchScore}/100
              </Badge>
              {selectedResume.evaluation?.issues.slice(0, 1).map((issue) => (
                <span key={issue} className="truncate text-xs text-muted-foreground">
                  {issue}
                </span>
              ))}
            </div>
          )}
          {gap && (
            <div className="mx-auto max-w-2xl">
              <GapCard gap={gap} />
            </div>
          )}
          {selectedResume ? (
            <ResumePreview resume={selectedResume.data} />
          ) : (
            <div className="flex h-full items-center justify-center">
              <p className="max-w-xs text-center text-sm text-muted-foreground">
                Your resume preview will appear here — upload one or start building in the chat.
              </p>
            </div>
          )}
        </div>
      </div>

      <input
        ref={fileInputRef}
        type="file"
        accept=".pdf,.txt,.md,application/pdf,text/plain"
        className="hidden"
        onChange={(e) => {
          const file = e.target.files?.[0]
          if (file) handleFile(file)
          e.target.value = ''
        }}
      />
      <JobPickerDialog
        open={picker !== null}
        title={picker === 'tailor' ? 'Tailor resume to…' : 'Gap analysis against…'}
        onOpenChange={(open) => !open && setPicker(null)}
        onPick={(jobId) => {
          if (!baseResume) return
          appendMessage({
            role: 'user',
            content: picker === 'tailor' ? 'Tailor my resume to this job' : "What's missing for this job?",
          })
          runAgent({ mode: picker!, resumeId: baseResume.id, jobId })
        }}
      />
    </div>
  )
}
