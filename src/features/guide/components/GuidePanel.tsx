import { useState } from 'react'
import { useMutation } from '@tanstack/react-query'
import { useRouterState } from '@tanstack/react-router'
import { CircleHelp } from 'lucide-react'
import { Button } from '@/components/ui/button'
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from '@/components/ui/sheet'
import { ChatPanel, type ChatMessage } from '@/components/chat/ChatPanel'
import { callGuideAgent } from '../api'

const WELCOME: ChatMessage = {
  id: 'guide-welcome',
  role: 'assistant',
  content:
    "I'm your guide to next-stage-ai. Ask me how anything works, or what to do next in your job search.",
}

const STARTERS_BY_ROUTE: Record<string, string[]> = {
  '/': ['What should I do next?', 'How does this app help my job search?'],
  '/jobs': ['How do I move a job to another stage?', 'Why should I paste job descriptions?'],
  '/resume': ['How does resume tailoring work?', 'What is the match score?'],
  '/learn': ['How are learning paths generated?', 'Can I make a path without a tracked job?'],
}

let guideCounter = 0
const nextId = () => `guide-${++guideCounter}`

export function GuidePanel() {
  const [open, setOpen] = useState(false)
  const [messages, setMessages] = useState<ChatMessage[]>([WELCOME])
  const pathname = useRouterState({ select: (s) => s.location.pathname })

  const agent = useMutation({ mutationFn: callGuideAgent })

  const send = (message: string) => {
    const userMessage: ChatMessage = { id: nextId(), role: 'user', content: message }
    setMessages((prev) => [...prev, userMessage])
    const history = messages
      .filter((m): m is ChatMessage & { role: 'user' | 'assistant' } => m.role !== 'status')
      .map(({ role, content }) => ({ role, content }))
    agent.mutate(
      { message, route: pathname, history },
      {
        onSuccess: (response) =>
          setMessages((prev) => [...prev, { id: nextId(), role: 'assistant', content: response.reply }]),
        onError: () =>
          setMessages((prev) => [
            ...prev,
            { id: nextId(), role: 'assistant', content: 'Sorry, I hit an error — please try again.' },
          ]),
      },
    )
  }

  const starterKey = '/' + (pathname.split('/')[1] ?? '')
  const starters = (STARTERS_BY_ROUTE[starterKey] ?? STARTERS_BY_ROUTE['/']).map((label) => ({
    label,
    onSelect: () => send(label),
  }))

  return (
    <Sheet open={open} onOpenChange={setOpen}>
      <SheetTrigger asChild>
        <Button
          variant="outline"
          size="icon"
          className="fixed right-4 bottom-4 z-40 size-11 rounded-full border-primary/30 bg-card shadow-md"
          aria-label="Open guide"
        >
          <CircleHelp className="size-5 text-primary" />
        </Button>
      </SheetTrigger>
      <SheetContent side="right" className="flex w-full flex-col gap-0 p-0 sm:max-w-md">
        <SheetHeader className="border-b">
          <SheetTitle className="font-heading">Guide</SheetTitle>
          <SheetDescription>Knows the app and your progress</SheetDescription>
        </SheetHeader>
        <div className="min-h-0 flex-1">
          <ChatPanel
            messages={messages}
            isWorking={agent.isPending}
            starters={messages.length <= 1 ? starters : undefined}
            placeholder="Ask anything about the app…"
            onSend={send}
          />
        </div>
      </SheetContent>
    </Sheet>
  )
}
