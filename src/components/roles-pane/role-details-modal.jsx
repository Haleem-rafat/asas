import {Formik} from 'formik'
import React from 'react'
import {Button, Form, Modal, Popup} from 'semantic-ui-react'
import api from '../../api'
import {authAxios} from '../../config/axios-config'
import {useLanguage} from '../../lib/language-context'
import useAxios from '../../lib/use-axios'
import content from '../../localization/content'
import localizationKeys from '../../localization/localization-keys'
import {permissions} from '../../permissions'
import {
  capitalizeFirstLetter,
  getNameBasedOnLanguage,
} from '../../utils/string-utils'
import ResponseError from '../common/response-error'
import FormikDropdown from '../formik/formik-dropdown'
import FormikInput from '../formik/formik-input'

const RoleDetailsModal = ({
  isOpen,
  onClose,
  reload,
  role: incommingRole,
  type,
}) => {
  const [role, setRole] = React.useState(null)
  const [isEditing, setIsEditing] = React.useState(false)
  const [permisisonsOptions, setPermissionsOptions] = React.useState([])

  const [lang] = useLanguage()
  const selectedContent = content[lang]
  const {run, isLoading, isError, error} = useAxios()

  const handleClose = () => {
    setIsEditing(false)
    onClose()
  }

  const onUpdate = values => {
    run(authAxios.put(api.role.update(role?._id), values)).then(({data}) => {
      reload()
      setIsEditing(false)
      setRole(data.data)
    })
  }

  const onDelete = () => {
    run(authAxios.delete(api.role.remove(role?._id))).then(() => {
      reload()
      handleClose()
      setIsEditing(false)
    })
  }

  React.useEffect(() => {
    if (isOpen) setRole(incommingRole)
  }, [incommingRole, isOpen])

  React.useEffect(() => {
    const options = permissions[type].map(sp => ({
      key: sp,
      text: capitalizeFirstLetter(sp.split('_').join(' ')),
      value: sp,
    }))

    setPermissionsOptions(options)
  }, [])

  return (
    <Modal
      open={Boolean(isOpen)}
      onClose={handleClose}
      size="mini"
      centered={false}
      className="scale-in"
    >
      <Modal.Header className="flex items-center justify-between font-serifAR">
        {selectedContent[localizationKeys.roleDetails]}
      </Modal.Header>

      <Modal.Content>
        {isError && <ResponseError error={error} />}
        {isEditing ? (
          <Formik
            initialValues={{
              nameEN: role?.nameEN,
              nameAR: role?.nameAR,
              permissions: role?.permissions,
            }}
            onSubmit={onUpdate}
            enableReinitialize
          >
            {formik => (
              <>
                {isError && <ResponseError error={error} />}

                <Form onSubmit={formik.handleSubmit} loading={isLoading}>
                  <FormikInput
                    name="nameEN"
                    label={selectedContent[localizationKeys.englishName]}
                  />
                  <FormikInput
                    name="nameAR"
                    label={selectedContent[localizationKeys.arabicName]}
                  />
                  <FormikDropdown
                    name="permissions"
                    label={selectedContent[localizationKeys.permissions]}
                    options={permisisonsOptions}
                    multiple
                  />

                  <div className="flex justify-end gap-2 pt-2">
                    <Button
                      className="w-full font-serifAR"
                      onClick={() => setIsEditing(false)}
                    >
                      {selectedContent[localizationKeys.cancel]}
                    </Button>
                    <Button className="w-full font-serifAR" primary>
                      {selectedContent[localizationKeys.update]}
                    </Button>
                  </div>
                </Form>
              </>
            )}
          </Formik>
        ) : (
          <>
            <p className="text-xs tracking-widest text-gray-400 font-bold mt-3">
              {selectedContent[localizationKeys.name]}
            </p>
            <h2>{role && getNameBasedOnLanguage({item: role, lang})}</h2>

            <p className="text-xs tracking-widest text-gray-400 font-bold mt-3">
              {selectedContent[localizationKeys.permissions]}
            </p>
            <ul className="list-disc mx-5 ">
              {role?.permissions.map(p => (
                <li key={p}>{capitalizeFirstLetter(p.split('_').join(' '))}</li>
              ))}
            </ul>

            <div className="flex mt-4">
              <Button
                className="w-full font-serifAR"
                onClick={() => setIsEditing(true)}
              >
                {selectedContent[localizationKeys.edit]}
              </Button>
              <Popup
                pinned
                on="click"
                trigger={
                  <Button color="red" className="w-full font-serifAR">
                    {selectedContent[localizationKeys.delete]}
                  </Button>
                }
                content={
                  <div className="flex items-center gap-2">
                    <p> {selectedContent[localizationKeys.areYouSure]}</p>
                    <Button
                      className="font-serifAR"
                      color="red"
                      size="mini"
                      onClick={onDelete}
                    >
                      {selectedContent[localizationKeys.delete]}
                    </Button>
                  </div>
                }
              />
            </div>
          </>
        )}
      </Modal.Content>
    </Modal>
  )
}

export default RoleDetailsModal
