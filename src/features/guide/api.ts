import { httpsCallable } from 'firebase/functions'
import { functions } from '@/lib/firebase'

export interface GuideAgentRequest {
  message: string
  route: string
  history?: { role: 'user' | 'assistant'; content: string }[]
}

export interface GuideAgentResponse {
  reply: string
}

const guideAgentCallable = httpsCallable<GuideAgentRequest, GuideAgentResponse>(
  functions,
  'guideAgent',
)

export async function callGuideAgent(request: GuideAgentRequest): Promise<GuideAgentResponse> {
  const result = await guideAgentCallable(request)
  return result.data
}
