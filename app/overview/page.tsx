import type { Metadata } from "next"
import { Button } from "@astryxdesign/core/Button"
import { Card } from "@astryxdesign/core/Card"
import { Divider } from "@astryxdesign/core/Divider"
import { Grid } from "@astryxdesign/core/Grid"
import { Heading } from "@astryxdesign/core/Heading"
import { HStack } from "@astryxdesign/core/HStack"
import { List, ListItem } from "@astryxdesign/core/List"
import { Text } from "@astryxdesign/core/Text"
import { Token } from "@astryxdesign/core/Token"
import { VStack } from "@astryxdesign/core/VStack"
import { ExternalLink, Github } from "lucide-react"
import { RecruiterActions } from "@/components/recruiter-actions"
import { experiences, personalInfo, projects, skills } from "@/lib/data"

export const metadata: Metadata = {
  title: `${personalInfo.name} — Quick view`,
  description: personalInfo.bio,
}

function SectionHeading({ eyebrow, title }: { eyebrow: string; title: string }) {
  return (
    <VStack gap={1}>
      <Text type="label" color="accent">
        {eyebrow.toUpperCase()}
      </Text>
      <Heading level={2} className="uppercase">
        {title}
      </Heading>
    </VStack>
  )
}

export default function OverviewPage() {
  return (
    <VStack
      as="main"
      gap={10}
      paddingInline={4}
      paddingBlock={8}
      maxWidth={960}
      className="mx-auto"
    >
      <VStack as="header" gap={4}>
        <Text type="label" color="secondary">
          QUICK VIEW · THE PUZZLE-FREE VERSION
        </Text>
        <Heading level={1} type="display-2" className="uppercase">
          {personalInfo.name}
        </Heading>
        <VStack gap={1}>
          <Text type="large" weight="semibold">
            {personalInfo.headline}
          </Text>
          <Text color="secondary">
            {personalInfo.role} · {personalInfo.quickFacts.location}
          </Text>
        </VStack>
        <VStack maxWidth={672}>
          <Text as="p" display="block">
            {personalInfo.bio}
          </Text>
        </VStack>
        <RecruiterActions primary="puzzle" />
      </VStack>

      <VStack as="section" gap={4}>
        <SectionHeading eyebrow="Employment record" title="Experience" />
        <Card elevation="med" padding={6}>
          <VStack gap={6}>
            {experiences.map((exp, i) => (
              <VStack key={exp.id} gap={3}>
                {i > 0 && <Divider />}
                <VStack gap={1}>
                  <Text type="label" color="accent">
                    {exp.period}
                  </Text>
                  <Heading level={3}>{exp.title}</Heading>
                  <Text color="secondary">
                    {exp.company} · {exp.location}
                  </Text>
                </VStack>
                <List listStyle="disc" density="compact">
                  {exp.description.map((line) => (
                    <ListItem key={line} label={<Text>{line}</Text>} />
                  ))}
                </List>
              </VStack>
            ))}
          </VStack>
        </Card>
      </VStack>

      <VStack as="section" gap={4}>
        <SectionHeading eyebrow="Evidence locker" title="Projects" />
        <Grid columns={{ minWidth: 280 }} gap={5}>
          {projects.map((project) => (
            <Card key={project.id} elevation="med" padding={5} height="100%">
              <VStack gap={3} height="100%">
                <VStack gap={1}>
                  <Text type="label" color="accent">
                    {project.year}
                  </Text>
                  <Heading level={3}>{project.title}</Heading>
                </VStack>
                <Text as="p" display="block">
                  {project.shortDescription}
                </Text>
                <HStack gap={1} wrap="wrap">
                  {project.tech.slice(0, 6).map((t) => (
                    <Token key={t} label={t} size="sm" />
                  ))}
                </HStack>
                <HStack gap={2} wrap="wrap" className="mt-auto">
                  <Button
                    label="Case file"
                    variant="primary"
                    size="sm"
                    href={`/projects/${project.slug}`}
                  />
                  {project.github && (
                    <Button
                      label="GitHub"
                      size="sm"
                      href={project.github}
                      target="_blank"
                      rel="noopener noreferrer"
                      icon={<Github className="h-4 w-4" />}
                    />
                  )}
                  {project.demo && (
                    <Button
                      label="Live"
                      size="sm"
                      href={project.demo}
                      target="_blank"
                      rel="noopener noreferrer"
                      icon={<ExternalLink className="h-4 w-4" />}
                    />
                  )}
                </HStack>
              </VStack>
            </Card>
          ))}
        </Grid>
      </VStack>

      <VStack as="section" gap={4}>
        <SectionHeading eyebrow="Armory manifest" title="Skills" />
        <Card elevation="med" padding={6}>
          <VStack gap={5}>
            {skills.map((cat) => (
              <VStack key={cat.name} gap={2}>
                <Heading level={3}>{cat.name}</Heading>
                <HStack gap={1} wrap="wrap">
                  {cat.skills.map((skill) => (
                    <Token key={skill} label={skill} size="sm" />
                  ))}
                </HStack>
              </VStack>
            ))}
          </VStack>
        </Card>
      </VStack>

      <VStack as="section" gap={4}>
        <SectionHeading eyebrow="Contact protocol" title="Get in touch" />
        <Card elevation="med" padding={6}>
          <VStack gap={4}>
            <Text as="p" display="block">
              {personalInfo.quickFacts.education}. Open to{" "}
              {personalInfo.quickFacts.lookingFor.toLowerCase()} — email is the
              fastest way to reach me at {personalInfo.email}.
            </Text>
            <RecruiterActions primary="puzzle" />
          </VStack>
        </Card>
      </VStack>
    </VStack>
  )
}
