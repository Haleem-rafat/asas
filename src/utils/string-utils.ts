export const getUserFullName = ({user, lang}): string =>
  (user &&
    `${user[`firstName${lang.toUpperCase()}`]} ${
      user[`lastName${lang.toUpperCase()}`]
    }`) ||
  ''
export const getUserFullNameChat = (user, lang = 'en') =>
  (user &&
    `${user[`firstName${lang.toUpperCase()}`]} ${
      user[`lastName${lang.toUpperCase()}`]
    }`) ||
  ''

export const capitalizeFirstLetter = word =>
  word.slice(0, 1).toUpperCase() + word.slice(1)

export const getNameBasedOnLanguage = ({
  item,
  lang,
}: {
  item: any
  lang: string
}): string => `${item ? item[`name${lang.toUpperCase()}`] : ''}`

export const getFieldBasedOnLanguage = ({item, field, lang}) =>
  `${item ? item[`${field}${lang.toUpperCase()}`] : ''}`

export const truncate = (string = '', maxLength = 50) =>
  string.length > maxLength ? `${string.substring(0, maxLength)}…` : string
