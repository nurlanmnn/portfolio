"use client"

import * as React from "react"

type Props = React.ComponentProps<typeof React.ViewTransition>

// Next ships its own React build, which names this unstable_ViewTransition;
// fall back to a plain fragment where neither exists.
const Impl: React.ComponentType<Props> =
  (React as unknown as Record<string, React.ComponentType<Props>>).ViewTransition ??
  (React as unknown as Record<string, React.ComponentType<Props>>).unstable_ViewTransition ??
  (({ children }: Props) => <>{children}</>)

export function ViewTransition(props: Props) {
  return <Impl {...props} />
}
