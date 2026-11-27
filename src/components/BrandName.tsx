interface BrandNameProps {
  spaced?: boolean
  className?: string
}

/**
 * Renders the Abucay Guardian wordmark with "Abucay" in brand red (#f50000)
 * and "Guardian" in brand blue (#0cc0df).
 */
export function BrandName({ spaced = false, className = '' }: BrandNameProps) {
  return (
    <span className={className}>
      <span className="text-[#f50000]">Abucay</span>
      {spaced ? ' ' : null}
      <span className="text-[#0cc0df]">Guardian</span>
    </span>
  )
}
