interface PillProps {
  children: string
  small?: boolean
}

export function Pill({ children, small }: PillProps) {
  const size = small ? 'px-1.5 py-0.5 text-xs' : 'px-2 py-0.5 text-sm'
  return (
    <span className={`rounded-sm border border-primary-dim/60 bg-canvas text-paper ${size}`}>{children}</span>
  )
}
