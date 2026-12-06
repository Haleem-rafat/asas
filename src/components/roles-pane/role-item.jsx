import React from 'react'
import {useLanguage} from '../../lib/language-context'
import content from '../../localization/content'
import localizationKeys from '../../localization/localization-keys'
import {
  capitalizeFirstLetter,
  getNameBasedOnLanguage,
} from '../../utils/string-utils'

const RoleItem = ({role, onClick}) => {
  const [lang] = useLanguage()
  const selectedContent = content[lang]

  return (
    <div
      onClick={onClick}
      className="rounded-md border border-gray-200 w-72 h-44 px-4 py-2 overflow-hidden relative hover:border-primary-light cursor-pointer"
    >
      <p className="text-xs tracking-widest text-gray-400 font-bold">
        {selectedContent[localizationKeys.name]}
      </p>
      <h3>{getNameBasedOnLanguage({item: role, lang})}</h3>

      <p className="text-xs tracking-widest text-gray-400 font-bold mt-3">
        {selectedContent[localizationKeys.permissions]}
      </p>
      <ul className="list-disc ml-5">
        {role?.permissions.map(p => (
          <li key={p}>{capitalizeFirstLetter(p.split('_').join(' '))}</li>
        ))}
      </ul>

      {role.permissions.length >= 4 && (
        <div className="absolute bottom-0 left-0 w-full h-10 bg-gradient-to-t from-primary-lighter"></div>
      )}
    </div>
  )
}

export default RoleItem
