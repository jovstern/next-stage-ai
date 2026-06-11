// Seeds the Firebase emulators with a demo user + data.
// Run with emulators up: node scripts/seed.mjs
import { initializeApp } from 'firebase-admin/app'
import { getAuth } from 'firebase-admin/auth'
import { getFirestore, Timestamp } from 'firebase-admin/firestore'

process.env.FIRESTORE_EMULATOR_HOST ??= '127.0.0.1:8080'
process.env.FIREBASE_AUTH_EMULATOR_HOST ??= '127.0.0.1:9099'

const PROJECT_ID = 'demo-next-stage-ai'
export const DEMO_UID = 'demo-user'
export const DEMO_EMAIL = 'demo@next-stage.ai'

initializeApp({ projectId: PROJECT_ID })

const auth = getAuth()
const db = getFirestore()

const daysAgo = (days) => Timestamp.fromMillis(Date.now() - days * 24 * 60 * 60 * 1000)

const APPLICATIONS = [
  {
    company: 'Wiz',
    role: 'Senior Frontend Engineer',
    status: 'saved',
    location: 'Tel Aviv',
    jdText:
      'Wiz is looking for a Senior Frontend Engineer. Requirements: 5+ years React, deep TypeScript, GraphQL APIs, state management at scale, testing culture (Jest, Playwright), CI/CD. Nice to have: Node.js, design systems, security domain knowledge, Kubernetes.',
    createdAt: daysAgo(2),
    statusChangedAt: daysAgo(2),
  },
  {
    company: 'Monday.com',
    role: 'Frontend Engineer',
    status: 'applied',
    location: 'Tel Aviv',
    jdText:
      'Build features across our work OS platform. React, TypeScript, strong CSS, performance mindset. Experience with micro-frontends a plus.',
    createdAt: daysAgo(12),
    statusChangedAt: daysAgo(10),
  },
  {
    company: 'Datadog',
    role: 'Software Engineer, Frontend',
    status: 'interview',
    location: 'Remote',
    salary: '$150k–180k',
    jdText:
      'Own data-dense dashboard UIs. React, TypeScript, D3 or visualization experience, testing discipline.',
    createdAt: daysAgo(20),
    statusChangedAt: daysAgo(3),
  },
  {
    company: 'Acme Robotics',
    role: 'Full-Stack Developer',
    status: 'applied',
    location: 'Hybrid',
    jdText: 'React + Node.js product team. Postgres, REST APIs, ownership end to end.',
    createdAt: daysAgo(15),
    statusChangedAt: daysAgo(9),
  },
  {
    company: 'OldCorp',
    role: 'React Developer',
    status: 'rejected',
    location: 'Tel Aviv',
    createdAt: daysAgo(30),
    statusChangedAt: daysAgo(14),
  },
]

const BASE_RESUME = {
  kind: 'base',
  title: 'Base resume',
  data: {
    fullName: 'Demo User',
    headline: 'Senior Frontend Engineer',
    email: 'demo@next-stage.ai',
    phone: '+972-50-0000000',
    location: 'Tel Aviv',
    links: [{ label: 'GitHub', url: 'https://github.com/demo' }],
    summary:
      'Frontend engineer with 6 years of experience building React applications at scale.',
    skills: ['React', 'TypeScript', 'Node.js', 'CSS'],
    experience: [
      {
        company: 'Demostack',
        role: 'Senior Frontend Engineer',
        location: 'Tel Aviv',
        startDate: 'Mar 2021',
        endDate: 'Present',
        bullets: [
          'Led migration of the dashboard from Angular to React, cutting load time by 40%',
          'Built a design system used by 4 product teams',
        ],
      },
      {
        company: 'Wix',
        role: 'Frontend Engineer',
        location: 'Tel Aviv',
        startDate: 'Jun 2018',
        endDate: 'Feb 2021',
        bullets: ['Developed e-commerce checkout flows serving 1M+ users'],
      },
    ],
    education: [
      { institution: 'Tel Aviv University', degree: 'BSc Computer Science', years: '2014–2018' },
    ],
    projects: [],
  },
  createdAt: daysAgo(5),
  updatedAt: daysAgo(5),
}

async function main() {
  await auth
    .createUser({
      uid: DEMO_UID,
      email: DEMO_EMAIL,
      emailVerified: true,
      displayName: 'Demo User',
    })
    .catch((error) => {
      if (error.code !== 'auth/uid-already-exists') throw error
    })
  // Mark as a Google-linked account so the emulator IDP widget lists it
  await auth.updateUser(DEMO_UID, {
    providerToLink: {
      uid: DEMO_UID,
      email: DEMO_EMAIL,
      displayName: 'Demo User',
      providerId: 'google.com',
    },
  }).catch(() => {})

  await db.doc(`users/${DEMO_UID}`).set({ targetRole: 'Senior Frontend Engineer', onboardingDismissed: false })

  const batch = db.batch()
  APPLICATIONS.forEach((application) => {
    batch.set(db.collection(`users/${DEMO_UID}/applications`).doc(), {
      ...application,
      updatedAt: application.statusChangedAt,
    })
  })
  batch.set(db.collection(`users/${DEMO_UID}/resumes`).doc('base-resume'), BASE_RESUME)
  await batch.commit()

  console.log(`Seeded ${APPLICATIONS.length} applications + base resume for ${DEMO_EMAIL}`)
}

main().then(
  () => process.exit(0),
  (error) => {
    console.error('Seed failed:', error)
    process.exit(1)
  },
)
