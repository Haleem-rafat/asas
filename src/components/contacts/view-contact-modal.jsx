import React from 'react'
import {Image, Modal} from 'semantic-ui-react'
import AnimatedModal from '../common/animated-modal'
import {IoIosMail, IoMdContact, IoIosHome, IoIosCall} from 'react-icons/io'
import {getUserFullName} from '../../utils/string-utils'
import {useLanguage} from '../../lib/language-context'
import content from '../../localization/content'
import localizationKeys from '../../localization/localization-keys'
import {RiSuitcaseFill} from 'react-icons/ri'

const ViewContactModal = ({
  isViewing,
  setIsViewing,
  viewDetails,
  setViewDetails,
}) => {
  const [lang] = useLanguage()
  const selectedContent = content[lang]
  const extraInfo = React.useRef([
    {
      icon: IoIosMail,
      prop: 'email',
    },
    {
      icon: IoIosCall,
      prop: 'phoneNumber',
    },
    {
      icon: IoIosHome,
      prop: 'address',
    },
    {
      icon: IoIosHome,
      prop: 'company',
    },
    {
      icon: IoIosHome,
      prop: 'department',
    },
    {
      icon: RiSuitcaseFill,
      prop: 'title',
    },
  ])
  return (
    <AnimatedModal
      open={isViewing}
      centered
      size="mini"
      closeIcon
      closeOnEscape
      onClose={() => {
        setIsViewing(false)
        setViewDetails({})
      }}
      dimmer
    >
      <Modal.Content image scrolling className="flex flex-col">
        <div class="px-4 md:px-8">
          {viewDetails?.avatar?.link ? (
            <Image
              src={viewDetails?.avatar?.link}
              className="rounded-full w-14 h-14"
            />
          ) : (
            <IoMdContact size={64} className="text-primary" />
          )}

          <h2 className="mt-4">{getUserFullName({user: viewDetails, lang})}</h2>
          {/* <h2 className="mt-4">UserFullname</h2> */}

          <p className="text-sm text-green-600">{viewDetails.jobtitle}</p>
          <div className="my-4">
            {extraInfo.current.map(e => (
              <div className="flex items-center mb-2">
                <e.icon
                  size={24}
                  className="text-primary bg-green-50 p-1 rounded-full"
                />
                <p className="ltr:ml-2 rtl:mr-2">{viewDetails[e.prop]}</p>
              </div>
            ))}

            <div className="mt-4">
              <p className="text-gray-500">
                {selectedContent[localizationKeys.notes]}
              </p>
              <p>{viewDetails.notes}</p>
            </div>
          </div>
        </div>
      </Modal.Content>
    </AnimatedModal>
  )
}

export default ViewContactModal
