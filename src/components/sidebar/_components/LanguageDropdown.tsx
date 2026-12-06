import content from '@/localization/content'
import localizationKeys from '@/localization/localization-keys'
import {useLanguage} from 'lib/language-context'
import {Dropdown} from 'semantic-ui-react'

const LanguageDropdown: React.FC = () => {
  const [lang, setLang] = useLanguage()
  const selectedContent: {[x: string]: string} = (content as any)[lang]

  return (
    <div className="mx-2 my-4 flex items-center justify-between text-white">
      {selectedContent[localizationKeys.language]}
      <div>
        <Dropdown
          text={lang?.toUpperCase()}
          direction={lang === 'ar' ? 'right' : 'left'}
          className="rounded-lg border border-white px-4 py-2"
        >
          <Dropdown.Menu>
            <Dropdown.Item text="EN" onClick={() => setLang('en')} />
            <Dropdown.Item text="AR" onClick={() => setLang('ar')} />
          </Dropdown.Menu>
        </Dropdown>
      </div>
    </div>
  )
}

export default LanguageDropdown
