import React, {useEffect} from 'react'
import {useHistory, useLocation} from 'react-router-dom'
import {Tab} from 'semantic-ui-react'
import api from '../../api'
import {authAxios} from '../../config/axios-config'
import {useLanguage} from '../../lib/language-context'
import useAxios from '../../lib/use-axios'
import content from '../../localization/content'
import localizationKeys from '../../localization/localization-keys'
import ResponseError from '../common/response-error'
import ButtonFilter from '../filters/button-filter'
import LimitFilter from '../filters/limit-filter'
import PageFilter from '../filters/page-filter'
import TransactionsTable from './transactions-table'

function ActiveTransactions({forceReload}) {
  const {run, isLoading, data, error} = useAxios()
  const {search} = useLocation()
  const history = useHistory()
  const [lang] = useLanguage()
  const selectedContent = content[lang]

  React.useEffect(() => {
    run(authAxios.get(`${api.adminCom.default}${search ?? ''}`))
  }, [run, search, forceReload])

  useEffect(() => {
    // history.push(routes.adminCom.activeTransactions + '?IsAssignee=true')
  }, [])

  return (
    <Tab.Pane loading={isLoading} className="animate-in">
      {error && <ResponseError error={error} />}

      <div className="mb-4 flex gap-5">
        <ButtonFilter
          name="IsAssignee"
          label={selectedContent[localizationKeys.active]}
          size="small"
        />
        <ButtonFilter
          name="IsObserver"
          label={selectedContent[localizationKeys.observer]}
          size="small"
        />
        <ButtonFilter
          name="IsReviewer"
          label={selectedContent[localizationKeys.reviewer]}
          size="small"
        />
      </div>

      <TransactionsTable isLoading={isLoading} data={data?.docs} />

      <div class="mt-4 flex justify-end gap-4">
        <LimitFilter />
        <PageFilter totalPages={data?.totalPages} activePage={data?.page} />
      </div>
    </Tab.Pane>
  )
}

export default ActiveTransactions
