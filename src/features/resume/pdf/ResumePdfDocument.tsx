import { Document, Page, StyleSheet, Text, View } from '@react-pdf/renderer'
import type { ResumeData } from '../types'

// ATS-safe: single column, standard fonts, no graphics
const styles = StyleSheet.create({
  page: {
    padding: 40,
    fontSize: 10,
    fontFamily: 'Helvetica',
    color: '#1a1d1c',
    lineHeight: 1.4,
  },
  name: { fontSize: 20, fontFamily: 'Helvetica-Bold' },
  headline: { fontSize: 11, color: '#444', marginTop: 2 },
  contact: { fontSize: 9, color: '#666', marginTop: 4 },
  section: { marginTop: 12 },
  sectionTitle: {
    fontSize: 9,
    fontFamily: 'Helvetica-Bold',
    textTransform: 'uppercase',
    letterSpacing: 1.5,
    color: '#666',
    marginBottom: 4,
    borderBottomWidth: 0.5,
    borderBottomColor: '#ccc',
    paddingBottom: 2,
  },
  expHeader: { flexDirection: 'row', justifyContent: 'space-between', marginTop: 6 },
  expTitle: { fontFamily: 'Helvetica-Bold' },
  expDates: { color: '#666', fontSize: 9 },
  bullet: { flexDirection: 'row', marginTop: 1.5 },
  bulletDot: { width: 10 },
  bulletText: { flex: 1 },
})

export function ResumePdfDocument({ resume }: { resume: ResumeData }) {
  const contact = [resume.email, resume.phone, resume.location].filter(Boolean).join('  ·  ')
  const links = resume.links.map((link) => link.url).join('  ·  ')

  return (
    <Document title={`${resume.fullName} — Resume`} author={resume.fullName}>
      <Page size="A4" style={styles.page}>
        <Text style={styles.name}>{resume.fullName}</Text>
        {resume.headline ? <Text style={styles.headline}>{resume.headline}</Text> : null}
        {contact ? <Text style={styles.contact}>{contact}</Text> : null}
        {links ? <Text style={styles.contact}>{links}</Text> : null}

        {resume.summary ? (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Summary</Text>
            <Text>{resume.summary}</Text>
          </View>
        ) : null}

        {resume.skills.length > 0 ? (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Skills</Text>
            <Text>{resume.skills.join('  ·  ')}</Text>
          </View>
        ) : null}

        {resume.experience.length > 0 ? (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Experience</Text>
            {resume.experience.map((exp, i) => (
              <View key={i} wrap={false}>
                <View style={styles.expHeader}>
                  <Text style={styles.expTitle}>
                    {exp.role} · {exp.company}
                  </Text>
                  <Text style={styles.expDates}>
                    {exp.startDate} – {exp.endDate}
                  </Text>
                </View>
                {exp.bullets.map((bullet, j) => (
                  <View key={j} style={styles.bullet}>
                    <Text style={styles.bulletDot}>•</Text>
                    <Text style={styles.bulletText}>{bullet}</Text>
                  </View>
                ))}
              </View>
            ))}
          </View>
        ) : null}

        {resume.projects.length > 0 ? (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Projects</Text>
            {resume.projects.map((project, i) => (
              <View key={i} wrap={false} style={{ marginTop: i === 0 ? 0 : 4 }}>
                <Text style={styles.expTitle}>{project.name}</Text>
                <Text>{project.description}</Text>
                {project.technologies.length > 0 ? (
                  <Text style={styles.expDates}>{project.technologies.join(', ')}</Text>
                ) : null}
              </View>
            ))}
          </View>
        ) : null}

        {resume.education.length > 0 ? (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Education</Text>
            {resume.education.map((edu, i) => (
              <View key={i} style={styles.expHeader}>
                <Text>
                  <Text style={styles.expTitle}>{edu.degree}</Text> · {edu.institution}
                </Text>
                <Text style={styles.expDates}>{edu.years}</Text>
              </View>
            ))}
          </View>
        ) : null}
      </Page>
    </Document>
  )
}
