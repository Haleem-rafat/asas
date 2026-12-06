import PropTypes from 'prop-types'
import React, {createContext, useContext, useLayoutEffect} from 'react'
import useLocalStorage from './use-localstorage'

interface TLanguageProviderProps {
  children: React.ReactNode
}

const LanguageContext = createContext([
  'en',
  () => {
    /**/
  },
])

LanguageContext.displayName = 'LanguageContext' // react dev tools doesn't display the name of the context

function LanguageProvider({children}: TLanguageProviderProps): JSX.Element {
  const [direction, setDirection] = useLocalStorage('direction', 'ltr')
  const [language, setLocalStorageLanguage] = useLocalStorage('language', 'en')

  useLayoutEffect(() => {
    let dir = direction
    let lang = language

    if (!['en', 'ar'].includes(language)) {
      dir = 'ltr'
      lang = 'en'
      setLanguage(lang)
      setDirection(dir)
    }

    document.getElementsByTagName('html')[0].setAttribute('dir', dir)
    document.getElementsByTagName('html')[0].setAttribute('lang', lang)

    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  function setLanguage(language: string): void {
    const langDirection = language === 'en' ? 'ltr' : 'rtl'
    setDirection(langDirection)

    document.getElementsByTagName('html')[0].setAttribute('dir', langDirection)
    document.getElementsByTagName('html')[0].setAttribute('lang', language)

    setLocalStorageLanguage(language)
  }

  return (
    <LanguageContext.Provider value={[language, setLanguage]}>
      {children}
    </LanguageContext.Provider>
  )
}

LanguageProvider.propTypes = {
  children: PropTypes.node.isRequired,
}

function useLanguage(): [string, (x: string) => void] {
  const context = useContext(LanguageContext)
  if (!context) {
    throw new Error('useLanguage must be used within a LanguageProvider')
  }
  return context as [string, (x: string) => void]
}

export {LanguageProvider, useLanguage}
