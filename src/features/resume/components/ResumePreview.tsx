import type { ResumeData } from '../types'

export function ResumePreview({ resume }: { resume: ResumeData }) {
  return (
    <div className="mx-auto max-w-2xl bg-white p-8 text-neutral-900 shadow-sm dark:border dark:border-border">
      <header className="border-b border-neutral-300 pb-4">
        <h2 className="font-heading text-2xl font-bold">{resume.fullName || 'Your Name'}</h2>
        <p className="text-sm font-medium text-neutral-600">{resume.headline}</p>
        <p className="mt-1 text-xs text-neutral-500">
          {[resume.email, resume.phone, resume.location].filter(Boolean).join(' · ')}
        </p>
        {resume.links.length > 0 && (
          <p className="mt-0.5 text-xs text-neutral-500">
            {resume.links.map((link) => link.url).join(' · ')}
          </p>
        )}
      </header>

      {resume.summary && (
        <Section title="Summary">
          <p className="text-sm leading-relaxed">{resume.summary}</p>
        </Section>
      )}

      {resume.skills.length > 0 && (
        <Section title="Skills">
          <p className="text-sm">{resume.skills.join(' · ')}</p>
        </Section>
      )}

      {resume.experience.length > 0 && (
        <Section title="Experience">
          <div className="space-y-4">
            {resume.experience.map((exp, i) => (
              <div key={i}>
                <div className="flex items-baseline justify-between">
                  <p className="text-sm font-semibold">
                    {exp.role} · {exp.company}
                  </p>
                  <p className="shrink-0 text-xs text-neutral-500">
                    {exp.startDate} – {exp.endDate}
                  </p>
                </div>
                {exp.location && <p className="text-xs text-neutral-500">{exp.location}</p>}
                <ul className="mt-1 list-disc space-y-0.5 pl-5 text-sm">
                  {exp.bullets.map((bullet, j) => (
                    <li key={j}>{bullet}</li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </Section>
      )}

      {resume.projects.length > 0 && (
        <Section title="Projects">
          <div className="space-y-2">
            {resume.projects.map((project, i) => (
              <div key={i}>
                <p className="text-sm font-semibold">{project.name}</p>
                <p className="text-sm">{project.description}</p>
                {project.technologies.length > 0 && (
                  <p className="text-xs text-neutral-500">{project.technologies.join(', ')}</p>
                )}
              </div>
            ))}
          </div>
        </Section>
      )}

      {resume.education.length > 0 && (
        <Section title="Education">
          {resume.education.map((edu, i) => (
            <div key={i} className="flex items-baseline justify-between">
              <p className="text-sm">
                <span className="font-semibold">{edu.degree}</span> · {edu.institution}
              </p>
              <p className="shrink-0 text-xs text-neutral-500">{edu.years}</p>
            </div>
          ))}
        </Section>
      )}
    </div>
  )
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="mt-4">
      <h3 className="mb-1.5 text-xs font-bold tracking-widest text-neutral-500 uppercase">
        {title}
      </h3>
      {children}
    </section>
  )
}
