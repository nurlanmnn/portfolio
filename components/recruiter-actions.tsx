import { Button } from "@astryxdesign/core/Button"
import { HStack } from "@astryxdesign/core/HStack"
import { FileText, Github, Linkedin, Mail, Puzzle, Zap } from "lucide-react"
import { personalInfo } from "@/lib/data"

const iconClass = "h-4 w-4"

export function RecruiterActions({
  primary = "overview",
}: {
  primary?: "overview" | "puzzle"
}) {
  return (
    <HStack gap={2} wrap="wrap">
      {primary === "overview" ? (
        <Button
          label="Quick view"
          variant="primary"
          href="/overview"
          icon={<Zap className={iconClass} />}
        />
      ) : (
        <Button
          label="Play the puzzle"
          variant="primary"
          href="/"
          icon={<Puzzle className={iconClass} />}
        />
      )}
      <Button
        label="Resume"
        href={personalInfo.resume}
        target="_blank"
        rel="noopener noreferrer"
        icon={<FileText className={iconClass} />}
      />
      <Button
        label="Email"
        href={`mailto:${personalInfo.email}`}
        icon={<Mail className={iconClass} />}
      />
      <Button
        label="LinkedIn"
        href={personalInfo.linkedin}
        target="_blank"
        rel="noopener noreferrer"
        icon={<Linkedin className={iconClass} />}
      />
      <Button
        label="GitHub"
        href={personalInfo.github}
        target="_blank"
        rel="noopener noreferrer"
        icon={<Github className={iconClass} />}
      />
    </HStack>
  )
}
