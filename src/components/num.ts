/** A number as players read it, in Arabic-Indic digits. */
export const num = (n: number) => n.toLocaleString('ar-EG', { useGrouping: false })
