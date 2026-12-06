import React, {useState} from 'react'

import {RiDeleteBin6Fill} from 'react-icons/ri'
import {toast} from 'react-toastify'
import {Modal} from 'semantic-ui-react'
import api from '../../api'
import {authAxios} from '../../config/axios-config'
import {useLanguage} from '../../lib/language-context'
import useAxios from '../../lib/use-axios'
import content from '../../localization/content'
import localizationKeys from '../../localization/localization-keys'
import {getNameBasedOnLanguage} from '../../utils/string-utils'
import ActionButtons from '../common/action-buttons'
import AnimatedModal from '../common/animated-modal'
import IconButton from '../common/icon-button'
import ResponseError from '../common/response-error'

const DepartmentItem = ({department, onClick, mainDepartment}) => {
  const [lang] = useLanguage()
  const selectedContent = content[lang]
  const [showDeleteModal, setShowDeleteModal] = useState(false)
  const {run, isLoading, isError, error} = useAxios()

  const handleDepartmentDelete = evnt => {
    evnt.stopPropagation()
    setShowDeleteModal(true)
  }

  const handleDeleteConfirm = evnt => {
    evnt.stopPropagation()

    run(authAxios.delete(api.department.byId(department._id))).then(e => {
      toast.success('Deleled!')
      closeDeleteModal()
    })
  }

  const closeDeleteModal = () => setShowDeleteModal(false)

  return (
    <>
      <div
        onClick={onClick}
        className="relative h-32 w-72 cursor-pointer overflow-hidden rounded-md border border-gray-200 px-4 py-2 hover:border-primary-light"
      >
        <div className="absolute right-3 top-3">
          <IconButton onClick={handleDepartmentDelete}>
            <RiDeleteBin6Fill size="14" />
          </IconButton>
        </div>
        <p className="text-xs font-bold tracking-widest text-gray-400">
          {selectedContent[localizationKeys.name]}
        </p>
        <h3>{getNameBasedOnLanguage({item: department, lang})}</h3>
        {mainDepartment?._id && (
          <div className="mt-4">
            <p className="text-xs font-bold tracking-widest text-gray-400">
              {selectedContent[localizationKeys.mainDepartments]}
            </p>
            <p>{getNameBasedOnLanguage({item: mainDepartment, lang})}</p>
          </div>
        )}
      </div>
      <AnimatedModal
        open={showDeleteModal}
        size="mini"
        onClose={closeDeleteModal}
        centered
        className="relative z-20"
      >
        <Modal.Header className="font-serifAR">
          {selectedContent[localizationKeys.deleteDepartment]}
        </Modal.Header>
        <Modal.Content>
          {isError && <ResponseError error={error} />}
          {`${selectedContent[localizationKeys.remove]} `}{' '}
          {getNameBasedOnLanguage({item: department, lang})}{' '}
          {selectedContent[localizationKeys.department]} ?
          <ActionButtons
            loadingOkAction={isLoading}
            okAction={handleDeleteConfirm}
            cancelAction={closeDeleteModal}
            okText={selectedContent[localizationKeys.delete]}
            cancelText={selectedContent[localizationKeys.cancel]}
            fullWidth
          />
        </Modal.Content>
      </AnimatedModal>
    </>
  )
}

export default DepartmentItem
