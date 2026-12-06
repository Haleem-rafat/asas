import React from 'react'
import {Button, Tab} from 'semantic-ui-react'

import api from '../../api'
import {authAxios} from '../../config/axios-config'
import {useLanguage} from '../../lib/language-context'
import useAxios from '../../lib/use-axios'
import content from '../../localization/content'
import localizationKeys from '../../localization/localization-keys'
import ResponseError from '../common/response-error'
import CreateEditGroupSchemaModal from './create-edit-group-schema-modal'
import PerformanceGroup from './performance-group'

const PerformanceSettings = () => {
  const [addingGroup, setIsAddingGroup] = React.useState(false)
  const [forceReload, setForceReload] = React.useState(false)

  const {run, data, isLoading, error, isError} = useAxios({data: []})

  React.useEffect(() => {
    run(authAxios.get(api.performance.getShcema))
  }, [run, forceReload])

  const [lang] = useLanguage()
  const selectedContent = content[lang]

  return (
    <>
      <Tab.Pane className="animate-in" loading={isLoading}>
        {isError && <ResponseError error={error} />}

        {data?.length === 0 && (
          <p className="text-center my-8 text-gray-600">
            {selectedContent[localizationKeys.thereAreNoSchemas]}
          </p>
        )}

        {data?.map(group => (
          <PerformanceGroup
            key={group.group._id}
            group={group}
            reload={() => setForceReload(p => !p)}
          />
        ))}

        <Button
          primary
          onClick={() => setIsAddingGroup(true)}
          className="ml-4 font-serifAR"
        >
          {selectedContent[localizationKeys.addGroup]}
        </Button>
      </Tab.Pane>

      {addingGroup && (
        <CreateEditGroupSchemaModal
          isOpen={addingGroup}
          onClose={() => setIsAddingGroup(false)}
          reload={() => setForceReload(p => !p)}
        />
      )}
    </>
  )
}

export default PerformanceSettings
