import React from 'react'
import {RiEdit2Fill} from 'react-icons/ri'

import {useLanguage} from '../../lib/language-context'
import {getNameBasedOnLanguage} from '../../utils/string-utils'
import IconButton from '../common/icon-button'
import CreateEditStepSchemaModal from './create-edit-step-schema-modal'

const PerformanceStep = ({step, reload}) => {
  const [editingStep, setEditingStep] = React.useState(null)
  const [lang] = useLanguage()

  return (
    <div className="flex items-center justify-between gap-2">
      <p className="mt-2 px-2 py-1 border border-gray-200 rounded-lg flex-grow">
        {getNameBasedOnLanguage({item: step, lang})}
      </p>
      <IconButton onClick={() => setEditingStep(step._id)}>
        <RiEdit2Fill size="14" />
      </IconButton>

      {editingStep && (
        <CreateEditStepSchemaModal
          isEditing={true}
          isOpen={editingStep}
          onClose={() => setEditingStep(null)}
          reload={reload}
          step={step}
        />
      )}
    </div>
  )
}

export default PerformanceStep
