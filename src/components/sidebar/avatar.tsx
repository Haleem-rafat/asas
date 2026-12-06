import classNames from 'classnames'
import PropTypes from 'prop-types'
import {useState, type HTMLAttributes} from 'react'
import {IoMdPerson} from 'react-icons/io'
import {Image} from 'semantic-ui-react'
import {type IUser} from 'types/auth.type'
import {useLanguage} from '../../lib/language-context'
import content from '../../localization/content'
import localizationKeys from '../../localization/localization-keys'
import {getUserFullName} from '../../utils/string-utils'
import {cn} from '@/utils/classnames'

interface TAvatarProps extends HTMLAttributes<HTMLDivElement> {
  user: Partial<IUser>
  invert?: boolean
  size?: 'default' | 'small' | 'medium' | 'large'
  defult?: boolean
  showTitle?: boolean
  className?: string
}
// TODO: defult is not correct but correcting it results in other problems

const Avatar = ({
  user,
  invert = false,
  size = 'default',
  defult,
  showTitle = true,
  className,
  style,
}: TAvatarProps): React.ReactElement => {
  const [error, setError] = useState(false)

  const [lang] = useLanguage()
  const selectedContent: Record<string, string> = (content as any)[lang]

  const avatarImage = user?.avatar?.link ?? ''

  const userNameTitleEN = user?.departmentsAccess?.[0]?.department?.nameEN
  const userNameTitleAR = user?.departmentsAccess?.[0]?.department?.nameAR
  const userNameTitle = lang === 'en' ? userNameTitleEN : userNameTitleAR

  const userName = !user?.departmentsAccess?.length
    ? selectedContent[localizationKeys.user]
    : userNameTitle

  const title = user?.isAdmin
    ? selectedContent[localizationKeys.administrator]
    : userName

  const departmentAccessTitle = defult ? '' : title

  return (
    <div
      className={cn(
        'flex items-center',
        {
          'flex-col gap-8 p-3': size === 'large',
          'gap-4': size !== 'large',
        },
        className,
      )}
      style={style}
    >
      {/* USER IMAGE */}
      <div
        className={classNames(
          'flex shrink-0 grow-0 flex-row items-center justify-center overflow-hidden rounded-full shadow-md',
          {
            'h-28 w-28': size === 'large',
            'h-16 w-16': size === 'medium' || size === 'default',
            'h-9 w-9': size === 'small',
          },
          {
            'bg-primary': invert,
            'bg-white': !invert,
          },
        )}
      >
        {!!avatarImage && !error ? (
          <Image
            className="h-full w-full shrink-0 grow-0 object-cover"
            src={avatarImage}
            onError={() => {
              setError(true)
            }}
          />
        ) : (
          <IoMdPerson
            size={size === 'large' ? '60' : '24'}
            className={invert ? 'text-white' : 'text-primary'}
          />
        )}
      </div>
      {/* USER NAME */}
      {showTitle && (
        <div
          className={classNames({
            'text-black': invert,
            'text-white': !invert,
            'text-center': size === 'large',
          })}
        >
          <h4
            className={cn('text-xl font-bold', {
              'text-md': size === 'small',
              'text-lg': size === 'medium',
            })}
          >
            {getUserFullName({user, lang})}
          </h4>
          <h5
            className={classNames(
              {'text-sm': size !== 'large'},
              {
                'mt-3 text-center font-semibold text-primary-dark':
                  size === 'large',
              },
            )}
          >
            {departmentAccessTitle}
          </h5>
        </div>
      )}
    </div>
  )
}

Avatar.propTypes = {
  user: PropTypes.shape({
    avatar: PropTypes.shape({
      link: PropTypes.string,
    }),
    isAdmin: PropTypes.bool,
    departmentsAccess: PropTypes.arrayOf(
      PropTypes.shape({
        department: PropTypes.shape({
          nameEN: PropTypes.string,
          nameAR: PropTypes.string,
        }),
      }),
    ),
  }),
  invert: PropTypes.bool,
  size: PropTypes.oneOf(['default', 'large', 'medium', 'small']),
  defult: PropTypes.bool,
}

Avatar.defaultProps = {
  user: {
    firstNameEN: '',
    firstNameAR: '',
    lastNameEN: '',
    lastNameAR: '',
  },
}

export default Avatar
