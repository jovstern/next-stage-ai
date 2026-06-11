import { useEffect, useRef, useState } from 'react'
import { Loader2, SendHorizonal, Sparkle } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Textarea } from '@/components/ui/textarea'
export interface ChatMessage {
  id: string
  role: 'user' | 'assistant' | 'status'
  content: string
}

interface StarterPrompt {
  label: string
  onSelect: () => void
}

interface ChatPanelProps {
  messages: ChatMessage[]
  isWorking: boolean
  starters?: StarterPrompt[]
  placeholder?: string
  onSend: (message: string) => void
}

export function ChatPanel({
  messages,
  isWorking,
  starters,
  placeholder = 'Tell the agent about your experience…',
  onSend,
}: ChatPanelProps) {
  const [draft, setDraft] = useState('')
  const scrollRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight, behavior: 'smooth' })
  }, [messages, isWorking])

  const send = () => {
    const message = draft.trim()
    if (!message || isWorking) return
    setDraft('')
    onSend(message)
  }

  return (
    <div className="flex h-full flex-col">
      <div ref={scrollRef} className="flex-1 space-y-3 overflow-y-auto p-4">
        {messages.map((message) =>
          message.role === 'status' ? (
            <p
              key={message.id}
              className="flex items-center gap-2 text-xs text-muted-foreground italic"
            >
              <Sparkle className="size-3 text-ai-foreground dark:text-ai" /> {message.content}
            </p>
          ) : (
            <div
              key={message.id}
              className={`max-w-[85%] rounded-lg px-3 py-2 text-sm whitespace-pre-wrap ${
                message.role === 'user'
                  ? 'ml-auto bg-primary text-primary-foreground'
                  : 'bg-muted'
              }`}
            >
              {message.content}
            </div>
          ),
        )}
        {isWorking && (
          <p className="flex items-center gap-2 text-xs text-muted-foreground">
            <Loader2 className="size-3 animate-spin" /> Working…
          </p>
        )}
        {!isWorking && starters && starters.length > 0 && (
          <div className="flex flex-wrap gap-2 pt-2">
            {starters.map((starter) => (
              <Button
                key={starter.label}
                variant="outline"
                size="sm"
                className="h-auto rounded-full py-1.5 text-xs"
                onClick={starter.onSelect}
              >
                {starter.label}
              </Button>
            ))}
          </div>
        )}
      </div>
      <div className="flex items-end gap-2 border-t p-3">
        <Textarea
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === 'Enter' && !e.shiftKey) {
              e.preventDefault()
              send()
            }
          }}
          placeholder={placeholder}
          rows={2}
          className="min-h-0 resize-none"
        />
        <Button size="icon" onClick={send} disabled={isWorking || !draft.trim()}>
          <SendHorizonal className="size-4" />
        </Button>
      </div>
    </div>
  )
}
