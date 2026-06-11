import { initializeApp } from 'firebase-admin/app'
import { onCallGenkit } from 'firebase-functions/https'
import { defineSecret } from 'firebase-functions/params'

initializeApp()

const geminiApiKey = defineSecret('GEMINI_API_KEY')

import { resumeFlow } from './flows/resume'
import { learningFlow } from './flows/learning'
import { guideFlow } from './flows/guide'

const agentOptions = {
  secrets: [geminiApiKey],
  authPolicy: (auth: { uid: string } | null) => !!auth?.uid,
}

export const resumeAgent = onCallGenkit(agentOptions, resumeFlow)
export const learningAgent = onCallGenkit(agentOptions, learningFlow)
export const guideAgent = onCallGenkit(agentOptions, guideFlow)
