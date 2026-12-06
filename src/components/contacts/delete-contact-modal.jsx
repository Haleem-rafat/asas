import React from 'react'
import {Button, Modal} from 'semantic-ui-react'

import api from '../../api'
import {authAxios} from '../../config/axios-config'
import {useLanguage} from '../../lib/language-context'
import useAxios from '../../lib/use-axios'
import content from '../../localization/content'
import localizationKeys from '../../localization/localization-keys'
import {getUserFullName} from '../../utils/string-utils'
import AnimatedModal from '../common/animated-modal'
import LoadingSegment from '../common/loading-segment'
import ResponseError from '../common/response-error'

const DeleteContactModal = ({
  openDeleteConfirmation,
  setOpenDeleteConfirmation,
  onReload,
}) => {
  const {run, isLoading, isError, error} = useAxios()
  const [lang] = useLanguage()
  const selectedContent = content[lang]

  const onDelete = id => {
    run(authAxios.delete(api.contacts.delete(id))).then(() => {
      onReload()
      setOpenDeleteConfirmation(false)
    })
  }

  return (
    <AnimatedModal
      open={openDeleteConfirmation}
      size="mini"
      onClose={() => setOpenDeleteConfirmation('')}
      centered
    >
      {isError && <ResponseError error={error} />}
      <LoadingSegment
        loading={isLoading}
        className="bg-transparent border-0 shadow-none my-2"
      >
        <Modal.Content image scrolling className="flex flex-col">
          {`${selectedContent[localizationKeys.remove]} `}
          {getUserFullName({user: openDeleteConfirmation, lang})} !
          <div className="flex justify-end">
            <div className="mt-5 text-center ">
              <Button
                className="font-serifAR"
                onClick={() => setOpenDeleteConfirmation('')}
              >
                {selectedContent[localizationKeys.discard]}
              </Button>
              <Button
                className="bg-red-100 text-red-800 font-serifAR"
                onClick={() => onDelete(openDeleteConfirmation._id)}
              >
                {selectedContent[localizationKeys.delete]}
              </Button>
            </div>
          </div>
        </Modal.Content>
      </LoadingSegment>
    </AnimatedModal>
  )
}

export default DeleteContactModal
