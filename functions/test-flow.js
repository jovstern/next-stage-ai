// Local smoke test: node test-flow.js (needs Firestore emulator running)
process.env.FIRESTORE_EMULATOR_HOST = '127.0.0.1:8080'
process.env.GCLOUD_PROJECT = 'demo-next-stage-ai'
require('dotenv').config?.() // optional

const fs = require('fs')
for (const line of fs.readFileSync('.env.local', 'utf8').split('\n')) {
  const [k, v] = line.split('=')
  if (k && v) process.env[k.trim()] = v.trim()
}

const { initializeApp } = require('firebase-admin/app')
initializeApp({ projectId: 'demo-next-stage-ai' })

const { resumeFlow } = require('./lib/flows/resume')

const SAMPLE = `Yoav Cohen
Senior Frontend Engineer — Tel Aviv
yoav@example.com | +972-50-1234567 | github.com/yoavc

Summary: Frontend engineer with 6 years of experience building React applications.

Experience:
Demostack (2021-Present) - Senior Frontend Engineer
- Led migration of dashboard from Angular to React, cutting load time by 40%
- Built design system used by 4 product teams

Wix (2018-2021) - Frontend Engineer
- Developed e-commerce checkout flows serving 1M+ users

Education: BSc Computer Science, Tel Aviv University, 2014-2018
Skills: React, TypeScript, Node.js, GraphQL, CSS`

async function main() {
  const ctx = { context: { auth: { uid: 'test-user' } } }

  console.log('--- parse mode ---')
  const parsed = await resumeFlow({ mode: 'parse', rawText: SAMPLE }, ctx)
  console.log('reply:', parsed.reply)
  console.log('resumeId:', parsed.resumeId)
  console.log('skills:', parsed.resume.skills.join(', '))
  console.log('experience entries:', parsed.resume.experience.length)
}

main().then(() => process.exit(0)).catch((e) => { console.error('FAILED:', e.message); process.exit(1) })
