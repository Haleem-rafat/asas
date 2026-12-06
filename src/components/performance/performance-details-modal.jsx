import React, {useState} from 'react'
import {useHistory, useParams} from 'react-router-dom'
import {Button, Modal} from 'semantic-ui-react'
import api from '../../api'
import {authAxios} from '../../config/axios-config'
import {useLanguage} from '../../lib/language-context'
import useAxios from '../../lib/use-axios'
import content from '../../localization/content'
import localizationKeys from '../../localization/localization-keys'
import routes from '../../routes'
import {getNameBasedOnLanguage} from '../../utils/string-utils'
import AnimatedModal from '../common/animated-modal'
import UserNameWithDepartment from '../common/user-name-with-depratment'

const PerformanceDetailsModal = ({
  isOpen,
  onClose,
  record,
  user,
  department,
  showEdit,
  onReload,
}) => {
  const [edit, setIsEdit] = useState(false)
  const [lang] = useLanguage()
  const selectedContent = content[lang]

  return (
    <AnimatedModal isOpen={isOpen} onClose={onClose} size="small">
      <Modal.Header className="flex justify-between">
        <p>
          {edit
            ? `${selectedContent[localizationKeys.edit]} ${
                selectedContent[localizationKeys.performanceDetails]
              }`
            : `${selectedContent[localizationKeys.performanceDetails]}`}
        </p>
        <Button
          className={` font-serifAR ${edit && 'hidden'} ${
            showEdit && 'hidden'
          }`}
          onClick={() => {
            setIsEdit(true)
          }}
        >
          {selectedContent[localizationKeys.edit]}
        </Button>
      </Modal.Header>
      <Modal.Content>
        {user && department && (
          <UserNameWithDepartment
            centered
            user={user}
            department={department}
            size="32"
          />
        )}

        <div className="flex items-center justify-between">
          <p>{selectedContent[localizationKeys.overallScore]}</p>
          <p>{record.rate}%</p>
        </div>
        {record.performance.map(p => (
          <Group key={p.group._id} group={p} edit={edit} onReload={onReload} />
        ))}
      </Modal.Content>
    </AnimatedModal>
  )
}

export default PerformanceDetailsModal

const Group = ({group, edit, onReload}) => {
  const [lang] = useLanguage()

  return (
    <div>
      <div className="my-4 px-4 py-2 border border-gray-200 rounded-lg ">
        <div>
          <p>{getNameBasedOnLanguage({item: group?.group, lang})}</p>
        </div>
        <div className="ml-4 mt-4 mb-0">
          {group?.steps?.map((step, i) => (
            <Step key={step._id} step={step} edit={edit} onReload={onReload} />
          ))}
        </div>
      </div>
    </div>
  )
}

const Step = ({step, edit, onReload}) => {
  const [lang] = useLanguage()
  const selectedContent = content[lang]
  const [stepValue, setStepValue] = useState(step.value)

  const {departmentId} = useParams()

  const {run, isLoading} = useAxios()
  const updateEditPerformance = stepId => {
    const body = {
      value: stepValue,
    }
    run(
      authAxios
        .patch(
          api.performance.editUserPerofrmanceStep(departmentId, stepId),
          body,
        )
        .then(res => {
          onReload()
        }),
    )
  }
  return edit ? (
    <div className="flex items-baseline  gap-2">
      <p className="mt-2 px-4 py-2.5 bg-gray-100 rounded-lg  flex-grow">
        {getNameBasedOnLanguage({item: step.step, lang})}
      </p>
      <input
        className={`px-5 p-0.5 selection:ltr:pl-0 rtl:pr-0 font-bold text-base border-[1px] rounded-xl py-2 focus:border-primary justify-between  outline-none  `}
        type="number"
        value={stepValue}
        onChange={e => setStepValue(e?.target?.value)}
        min={0}
        max={5}
        maxLength={1}
      />
      / 5
      <Button
        primary
        size="small"
        loading={isLoading}
        className="font-serifAR"
        onClick={() => updateEditPerformance(step?._id)}
      >
        {selectedContent[localizationKeys.saveEdit]}
      </Button>
    </div>
  ) : (
    <div className="flex items-baseline justify-between gap-2">
      <p className="mt-2 px-4 py-2.5 bg-gray-100 rounded-lg flex-grow">
        {getNameBasedOnLanguage({item: step.step, lang})}
      </p>
      <p cl>{step.value}</p>
    </div>
  )
}
