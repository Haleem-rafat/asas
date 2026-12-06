import classNames from 'classnames'
import {ModuleContainer} from 'components/UI'
import LoadingSegment from 'components/common/loading-segment'
import ResponseError from 'components/common/response-error'
import ButtonFilter from 'components/filters/button-filter'
import LimitFilter from 'components/filters/limit-filter'
import PageFilter from 'components/filters/page-filter'
import MeetingTable from 'components/meeting/meeting-table'
import {useEffect, useState} from 'react'
import {useLocation} from 'react-router-dom'
import {Button} from 'semantic-ui-react'
import api from '../../api'
import {authAxios} from '../../config/axios-config'
import {useLanguage} from '../../lib/language-context'
import useAxios from '../../lib/use-axios'
import useForceReload from '../../lib/use-forcereload'
import content from '../../localization/content'
import localizationKeys from '../../localization/localization-keys'
import CreateMeetingModal from './_components/create-meeting-modal'

const MeetingPage = () => {
  const [isCreating, setIsCreating] = useState(false)
  const [lang] = useLanguage()
  const selectedContent = content[lang]

  const {forceReload, reload} = useForceReload()
  const {run, isLoading, data, isError, error} = useAxios()
  const {search} = useLocation()

  useEffect(() => {
    run(authAxios.get(`${api.meeting.default}${search}`))
  }, [run, reload, search])

  return (
    <ModuleContainer
      title={selectedContent[localizationKeys.meetings]}
      action={
        <Button
          className="font-serifAR"
          primary
          size="small"
          onClick={() => {
            setIsCreating(true)
          }}
        >
          {selectedContent[localizationKeys.create]}
        </Button>
      }
    >
      {isError && <ResponseError error={error} />}

      <ButtonFilter
        name="assignedToMe"
        className={'w-fit font-serifAR'}
        label={selectedContent[localizationKeys.assignedToMe]}
        size="small"
      />

      <LoadingSegment
        loading={isLoading}
        className="border-0 bg-transparent p-0 shadow-none"
      >
        <MeetingTable data={data} reload={forceReload} />
      </LoadingSegment>

      <div
        className={classNames('flex justify-end gap-4', {
          hidden: !data?.docs?.length,
        })}
      >
        <LimitFilter />
        <PageFilter totalPages={data?.totalPages} activePage={data?.page} />
      </div>
      {isCreating && (
        <CreateMeetingModal
          isOpen={isCreating}
          onClose={() => {
            setIsCreating(false)
          }}
          reload={forceReload}
        />
      )}
    </ModuleContainer>
  )
}

export default MeetingPage
