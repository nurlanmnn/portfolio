import "./title.css"
import { ViewTransition } from "@/components/view-transition"
import type { Project } from "@/lib/data"

/** Words on their own lines, so narrow screens can stack a two-word title. */
export function Title({ project, as: Tag }: { project: Project; as: "h1" | "span" }) {
  return (
    <ViewTransition name={`title-${project.slug}`} share="title-morph" default="none">
      <Tag className={`title title-${project.slug}`}>
        {project.title.split(" ").map((word, i) => (
          <span key={word}>
            {i > 0 && " "}
            {word}
          </span>
        ))}
      </Tag>
    </ViewTransition>
  )
}
