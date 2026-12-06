import {Formik} from 'formik'
import React from 'react'
import {RiDeleteBinFill} from 'react-icons/ri'
import {Button, Form, Message, Modal, Tab, Table} from 'semantic-ui-react'
import * as Yup from 'yup'

import api from '../../api'
import {authAxios} from '../../config/axios-config'
import {useLanguage} from '../../lib/language-context'
import useAxios from '../../lib/use-axios'
import content from '../../localization/content'
import localizationKeys from '../../localization/localization-keys'
import {formatDate} from '../../utils/time-utils'
import ActionButtons from '../common/action-buttons'
import AnimatedModal from '../common/animated-modal'
import FileAttachment from '../common/file-attachment'
import ResponseError from '../common/response-error'
import WithConfirmation from '../common/with-confirmation'
import FormikDateTimePicker from '../formik/formik-datetime-picker'

const UserAttachments = ({user}) => {
  const [lang] = useLanguage()
  const selectedContent = content[lang]
  const [forceReload, setForceReload] = React.useState(false)

  const {run, isLoading, error, isError, data} = useAxios()

  React.useEffect(() => {
    if (user) run(authAxios.get(api.user.attachments(user._id)))
  }, [user, forceReload, run])

  return (
    <Tab.Pane className="animate-in" loading={isLoading}>
      {isError && <ResponseError error={error} />}

      <ProfileAttachment
        title={selectedContent[localizationKeys.CV]}
        type="cv"
        data={data?.cv}
        reload={() => setForceReload(prev => !prev)}
        user={user}
      />
      <ProfileAttachment
        title={selectedContent[localizationKeys.businessCard]}
        type="businessCard"
        data={data?.businessCard}
        reload={() => setForceReload(prev => !prev)}
        user={user}
      />
      <ProfileAttachment
        title={selectedContent[localizationKeys.IDResidenceCard]}
        type="residenceCard"
        data={data?.residenceCard}
        reload={() => setForceReload(prev => !prev)}
        user={user}
      />
      <ProfileAttachment
        title={
          selectedContent[localizationKeys.professionalAccreditationCertificate]
        }
        type="PACertificate"
        data={data?.PACertificate}
        reload={() => setForceReload(prev => !prev)}
        user={user}
      />
      <ProfileAttachment
        title={selectedContent[localizationKeys.CPRCertificate]}
        type="CPRCertificate"
        data={data?.CPRCertificate}
        reload={() => setForceReload(prev => !prev)}
        user={user}
      />
    </Tab.Pane>
  )
}

export default UserAttachments

const ProfileAttachment = ({title, type, data, reload, user}) => {
  const [lang] = useLanguage()
  const selectedContent = content[lang]
  const [isAdding, setIsAdding] = React.useState(false)

  const {run, isLoading, isError, error} = useAxios()

  const onDelete = () => {
    run(authAxios.delete(api.user.removeAttachment(user._id, type))).then(
      () => {
        reload()
      },
    )
  }

  return (
    <div className="mx-auto mb-8 max-w-lg">
      {isError && <ResponseError error={error} />}

      <div className="my-4 flex justify-between">
        <h3 className="font-bold">{title}</h3>
        {!data?.path && (
          <Button
            className="font-serifAR"
            size="tiny"
            primary
            onClick={() => setIsAdding(true)}
          >
            {selectedContent[localizationKeys.add]}
          </Button>
        )}
      </div>

      {data?.path && (
        <Table basic celled>
          <Table.Header>
            <Table.Row>
              <Table.HeaderCell>
                {selectedContent[localizationKeys.file]}
              </Table.HeaderCell>
              {type !== 'cv' && (
                <Table.HeaderCell>
                  {selectedContent[localizationKeys.expires]}
                </Table.HeaderCell>
              )}
              <Table.HeaderCell>
                {selectedContent[localizationKeys.actions]}
              </Table.HeaderCell>
            </Table.Row>
          </Table.Header>
          <Table.Body>
            <Table.Row>
              <Table.Cell>
                <a
                  href={data.link}
                  target="_blank"
                  rel="noreferrer"
                  className="underline"
                >
                  {selectedContent[localizationKeys.attachments]}
                </a>
              </Table.Cell>
              {type !== 'cv' && (
                <Table.Cell>{formatDate(data.expires)}</Table.Cell>
              )}
              <Table.Cell className="flex gap-2">
                <WithConfirmation
                  onClick={() => onDelete()}
                  component={({onClick}) => (
                    <Button
                      size="mini"
                      basic
                      className="px-2.5"
                      onClick={onClick}
                      loading={isLoading}
                    >
                      <RiDeleteBinFill size="16" />
                    </Button>
                  )}
                />
              </Table.Cell>
            </Table.Row>
          </Table.Body>
        </Table>
      )}

      {isAdding && (
        <NewAttachment
          isOpen={isAdding}
          onClose={() => setIsAdding(false)}
          reload={reload}
          type={type}
          user={user}
        />
      )}
    </div>
  )
}

const NewAttachment = ({isOpen, onClose, reload, type, user}) => {
  const [lang] = useLanguage()
  const selectedContent = content[lang]
  const [dataError, setDataError] = React.useState(null)
  const [attachmentData, setAttachmentData] = React.useState(null)

  const attachmentSchema = Yup.object({
    ...(type !== 'cv' && {expires: Yup.date().required()}),
  })

  const {run, isLoading, error, isError} = useAxios()

  const addAttachment = values => {
    const formData = new FormData()

    if (!attachmentData) {
      setDataError(`You have to provide an attachment`)
      return
    }

    formData.append('type', type)
    formData.append('expires', values?.expires)
    formData.append('attachment', attachmentData)

    run(authAxios.post(api.user.attachments(user._id), formData)).then(() => {
      reload()
      onClose()
    })
  }

  return (
    <AnimatedModal isOpen={isOpen} onClose={onClose}>
      <Modal.Header className="font-serifAR">
        {selectedContent[localizationKeys.uploadAttachment]}
      </Modal.Header>
      <Modal.Content>
        {isError && <ResponseError error={error} />}
        {dataError && <Message content={dataError} negative />}

        <Formik
          initialValues={{expires: ''}}
          // validationSchema={attachmentSchema}
          onSubmit={addAttachment}
        >
          {formik => (
            <Form onSubmit={formik.submitForm}>
              {type !== 'cv' && (
                <FormikDateTimePicker
                  label={selectedContent[localizationKeys.expires]}
                  name="expires"
                />
              )}
              <FileAttachment id={type} setAttachmentData={setAttachmentData} />
              <ActionButtons
                fullWidth
                okText={selectedContent[localizationKeys.Ok]}
                cancelText={selectedContent[localizationKeys.cancel]}
                cancelAction={onClose}
                loadingOkAction={isLoading}
              />
            </Form>
          )}
        </Formik>
      </Modal.Content>
    </AnimatedModal>
  )
}
