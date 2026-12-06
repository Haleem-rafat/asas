import WithConfirmation from 'components/common/with-confirmation'
import useAxios from 'lib/use-axios'
import {useState} from 'react'
import {RiEdit2Fill} from 'react-icons/ri'
import {toast} from 'react-toastify'
import {Button} from 'semantic-ui-react'
import {getNameBasedOnLanguage} from '../../utils/string-utils'
import ActionButtons from '../common/action-buttons'
import IconButton from '../common/icon-button'
import CreateEditGroupSchemaModal from './create-edit-group-schema-modal'
import CreateEditStepSchemaModal from './create-edit-step-schema-modal'
import PerformanceStep from './performance-step'
import {useLocalize} from '@/hooks'
import {authAxios} from '@/config/axios-config'
import api from '@/api'

const PerformanceGroup = ({group, reload}): React.ReactElement => {
  const {lang, localize} = useLocalize()
  const [loading, setLoading] = useState(false)
  const [addingStep, setAddingStep] = useState(false)
  const [editingGroup, setEditingGroup] = useState(null)
  const {run, data, isLoading} = useAxios({data: {}})

  const handleDeleteSchema = async (id: string) => {
    setLoading(true)
    run(authAxios.delete(`${api.performance.deleteGroup(id)}`))
      .then(() => {
        toast.success(localize('done'))
        reload()
      })
      .finally(() => {
        setLoading(false)
      })
  }

  return (
    <div
      key={group.group._id}
      className="m-4 rounded-lg border border-gray-200 px-4 py-2"
    >
      <div className="flex items-center justify-between">
        <p>{getNameBasedOnLanguage({item: group.group, lang})}</p>

        <IconButton
          onClick={() => {
            setEditingGroup(group.group)
          }}
        >
          <RiEdit2Fill size="14" />
        </IconButton>
      </div>

      <div className="mb-0 ml-4 mt-4">
        {group.steps.map(step => (
          <PerformanceStep key={step._id} step={step} reload={reload} />
        ))}
      </div>
      <div className="flex w-full flex-row justify-end py-3">
        <div className="mb-2 flex w-fit justify-end gap-2 font-serifAR">
          <WithConfirmation
            component={({onClick}) => (
              <Button
                primary
                size="small"
                disabled={loading}
                type="button"
                className="font-serifAR"
                onClick={onClick}
              >
                {localize('remove')}
              </Button>
            )}
            onClick={() => {
              handleDeleteSchema(group.group._id)
            }}
          />
        </div>

        <ActionButtons
          okText={`${localize('add')} ${localize('step')}`}
          className="w-fit"
          okAction={(): any => {
            setAddingStep(true)
          }}
          withCancelButton={false}
        />
      </div>
      {addingStep && (
        <CreateEditStepSchemaModal
          groupId={group.group._id}
          isOpen={addingStep}
          onClose={() => {
            setAddingStep(false)
          }}
          reload={reload}
        />
      )}

      {!!editingGroup && (
        <CreateEditGroupSchemaModal
          isEditing={true}
          group={editingGroup}
          isOpen={editingGroup}
          onClose={() => {
            setEditingGroup(null)
          }}
          reload={reload}
        />
      )}
    </div>
  )
}

export default PerformanceGroup
