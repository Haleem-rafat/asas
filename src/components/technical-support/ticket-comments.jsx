import {Formik} from 'formik'
import React from 'react'
import {Form} from 'semantic-ui-react'

import FormikInput from '../formik/formik-input'
import {useAuthState} from '../../context/auth-context'
import Avatar from '../sidebar/avatar'
import ActionButtons from '../common/action-buttons'
import useAxios from '../../lib/use-axios'
import {authAxios} from '../../config/axios-config'
import api from '../../api'
import ResponseError from '../common/response-error'
import {formatDate, formatTime} from '../../utils/time-utils'
import {useLanguage} from '../../lib/language-context'
import content from '../../localization/content'
import localizationKeys from '../../localization/localization-keys'
import moment from 'moment'

const TicketComments = ({ticketId, reload, comments: inCommingComments}) => {
  const [comments, setComments] = React.useState(inCommingComments || [])
  const [lang] = useLanguage()
  const selectedContent = content[lang]

  const scrollRef = React.useRef(null)
  const {user} = useAuthState()

  const {run, isLoading, error, isError} = useAxios()

  const addComment = (values, {resetForm}) => {

    if (values.comment)
      run(authAxios.post(api.technicalSupport.comments(ticketId), values)).then(
        ({data}) => {
          setComments(data.data)
          reload()
          resetForm()
        },
      )
  }

  React.useEffect(() => {
    if (scrollRef.current) scrollRef.current.scrollIntoView()
  }, [comments.length])

  return (
    <>
      <div className="w-full border border-gray-300 h-96 rounded-lg mt-4 px-6 py-4 overflow-scroll">
        {comments.map(comment => (
          <div
            key={comment._id}
            className="bg-gray-200 rounded-xl ltr:rounded-tl-none rtl:rounded-tr-none p-3 w-max mb-2"
          >
            <div class="flex justify-between gap-2">
              <Avatar user={comment.createdBy} invert defult />
              <div className="mt-0.5">|</div>
              <small className="mt-1">
                {moment(comment.createdAt).format('DD/MM/YYYY - hh:mm A')}
              </small>
            </div>

            <p className="mt-2">{comment.message}</p>
          </div>
        ))}
        <div ref={scrollRef} />
      </div>

      {isError && <ResponseError error={error} />}

      <Formik initialValues={{comment: ''}} onSubmit={addComment}>
        {formik => (
          <Form className="flex gap-2 " onSubmit={formik.handleSubmit}>
            <FormikInput
              name="comment"
              placeholder={selectedContent[localizationKeys.comments]}
            />
            <ActionButtons
              okText={selectedContent[localizationKeys.send]}
              withCancelButton={false}
              loadingOkAction={isLoading}
            />
          </Form>
        )}
      </Formik>
    </>
  )
}

export default TicketComments
