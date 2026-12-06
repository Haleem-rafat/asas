import PropTypes from 'prop-types'
import {RiFileEditFill, RiFileEditLine} from 'react-icons/ri'
import {useLanguage} from '../../../lib/language-context'
import content from '../../../localization/content'
import IconButton from '../../common/icon-button'
import localizationKeys from '../../../localization/localization-keys'
// const {default: IconButton} = require('components/common/icon-button')
// const {default: localizationKeys} = require('localization/localization-keys')

function ProfileEditIcon({editMode, setEditMode}) {
  const [lang] = useLanguage()
  const selectedContent = content[lang]

  return (
    <div className="flex w-full flex-row justify-end p-4">
      <IconButton
        active={editMode}
        color="primary"
        basic={false}
        size="small"
        onClick={() => setEditMode(s => !s)}
        className="flex flex-row gap-3"
        compact
        positive
        toggle
        type="button"
      >
        {selectedContent[localizationKeys.edit]}
        {(editMode && <RiFileEditFill />) || <RiFileEditLine />}
      </IconButton>
    </div>
  )
}

// define PropTypes as alternative for TS :/
ProfileEditIcon.propTypes = {
  editMode: PropTypes.bool.isRequired,
  setEditMode: PropTypes.func.isRequired,
  selectedContent: PropTypes.object.isRequired,
}
export default ProfileEditIcon
