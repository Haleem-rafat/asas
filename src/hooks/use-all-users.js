import React from 'react'

import {authAxios} from '../config/axios-config'
import useAxios from '../lib/use-axios'
import api from '../api'
import {getUserFullName} from '../utils/string-utils'
import {useLanguage} from '../lib/language-context'

export default function useAllUsers() {
  const [allUserOptions, setAllUserOptions] = React.useState([])

  const [lang] = useLanguage()
  const {run, isLoading, error, isError} = useAxios()

  React.useEffect(() => {
    run(authAxios.get(`${api.user.all}?noPagination=true`)).then(({data}) => {
      const users = data.data.sort((a, b) =>
        getUserFullName({user: a, lang}),
      )

      setAllUserOptions(
        users.map(u => ({
          text: getUserFullName({user: u, lang}),
          value: u._id,
          key: u._id,
        })),
      )
    })
  }, [lang, run])

  return {
    allUserOptions,
    loadingAllUsers: isLoading,
    errorGettingAllUsers: error,
    isErrorGettingAllUsers: isError,
  }
}
