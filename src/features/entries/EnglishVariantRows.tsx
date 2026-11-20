import { SpeakButton } from '../study/components/SpeakButton.tsx'
import { splitEnglishVariants } from '../sentences/englishVariants.ts'

export function EnglishVariantRows({
  english,
  listClassName = 'entry-english-variants',
  buttonClassName,
  buttonSize = 'small',
}: {
  english: string
  listClassName?: string
  buttonClassName?: string
  buttonSize?: 'small' | 'middle' | 'large'
}) {
  const variants = splitEnglishVariants(english)
  if (variants.length === 0) return null
  if (variants.length === 1) {
    return (
      <div className="entry-english-cell">
        <span lang="en">{variants[0]}</span>
        <SpeakButton
          english={variants[0]}
          size={buttonSize}
          className={buttonClassName}
        />
      </div>
    )
  }
  return (
    <ul className={listClassName}>
      {variants.map((line, index) => (
        <li key={`${index}-${line}`} className="entry-english-variant">
          <span lang="en">{line}</span>
          <div
            className="entry-english-speak"
            onClick={(event) => event.stopPropagation()}
            onKeyDown={(event) => event.stopPropagation()}
          >
            <SpeakButton english={line} size={buttonSize} className={buttonClassName} />
          </div>
        </li>
      ))}
    </ul>
  )
}