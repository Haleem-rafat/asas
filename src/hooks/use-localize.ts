import {useLanguage} from 'lib/language-context'
import {useCallback} from 'react'
import content from '@/localization/content'
import localizationKeys from '@/localization/localization-keys'

export default function useLocalize() {
  const [lang] = useLanguage()
  const selectedContent = content[lang]

  const localize = useCallback(
    (key: keyof typeof localizationKeys): string => {
      const wordKey = localizationKeys[key]
      return selectedContent[wordKey] as string
    },
    [lang],
  )

  return {localize, lang}
}
