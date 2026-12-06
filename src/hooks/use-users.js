import React from 'react'
import queryString from 'query-string'

import {authAxios} from '../config/axios-config'
import useAxios from '../lib/use-axios'
import api from '../api'
import {getUserFullName} from '../utils/string-utils'
import {useLanguage} from '../lib/language-context'

export default function useUsers({permissions = [], type = 'system'}) {
  const [userOptions, setUserOptions] = React.useState([])

  const [lang] = useLanguage()
  const {run, isLoading, error, isError, data} = useAxios()

  React.useEffect(() => {
    if (type === 'system')
      run(authAxios.get(api.user.withSystemPermission({permissions}))).then(
        ({data}) => {
          const users = data.data
          setUserOptions(
            users.map(u => ({
              text: getUserFullName({user: u, lang}),
              value: u._id,
              key: u._id,
            })),
          )
        },
      )
  }, [run])

  return {
    userOptions,
    loadingUsers: isLoading,
    errorGettingUsers: error,
    isErrorGettingUsers: isError,
  }
}
