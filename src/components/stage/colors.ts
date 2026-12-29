/** Contestant colours as [colour, deep], in the order teams take them. */
export const colors = (['red', 'teal', 'amber', 'lime', 'blue', 'orchid'] as const).map(
  (name) => [`var(--color-team-${name})`, `var(--color-team-${name}-deep)`] as const,
)
