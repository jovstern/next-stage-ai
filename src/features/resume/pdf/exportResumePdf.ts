import { pdf, type DocumentProps } from '@react-pdf/renderer'
import { createElement, type ReactElement } from 'react'
import type { ResumeDoc } from '../types'
import { ResumePdfDocument } from './ResumePdfDocument'

export async function exportResumePdf(resume: ResumeDoc) {
  const element = createElement(ResumePdfDocument, {
    resume: resume.data,
  }) as ReactElement<DocumentProps>
  const blob = await pdf(element).toBlob()
  const url = URL.createObjectURL(blob)
  const anchor = document.createElement('a')
  anchor.href = url
  const name = resume.data.fullName.replace(/\s+/g, '-') || 'resume'
  anchor.download = `${name}-${resume.kind === 'tailored' ? resume.title.replace(/[^\w]+/g, '-') : 'resume'}.pdf`
  anchor.click()
  URL.revokeObjectURL(url)
}
