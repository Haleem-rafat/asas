import React from 'react'

import {authAxios} from '../config/axios-config'
import useAxios from '../lib/use-axios'
import api from '../api'
import {getUserFullName} from '../utils/string-utils'
import {useLanguage} from '../lib/language-context'

const uniqueUsers = users =>
  Array.from(new Set(users?.map(a => a?.user?._id)))?.map(id => {
    return users?.find(a => a?.user?._id === id)
  })

export default function useDepartmentUsers({
  departments = [],
  callOnMount = true,
}) {
  const [userOptions, setUserOptions] = React.useState([])

  const [lang] = useLanguage()
  const {run, isLoading, error, isError} = useAxios()

  const getDepartmentsUsers = (departments = []) => {
    run(authAxios.get(api.department.departmentsUsers(departments))).then(
      ({data}) => {
        const users = uniqueUsers(data.data).sort((a, b) =>
          getUserFullName({user: a.user, lang}).localeCompare(
            getUserFullName({user: b.user, lang}),
          ),
        )

        setUserOptions(
          users.map(u => ({
            text: getUserFullName({user: u.user, lang}),
            value: u.user._id,
            key: u.user._id,
          })),
        )
      },
    )
  }

  React.useEffect(() => {
    if (callOnMount) getDepartmentsUsers(departments)
  }, [])

  return {
    userOptions,
    loadingUsers: isLoading,
    errorGettingUsers: error,
    isErrorGettingUsers: isError,
    getDepartmentsUsers,
  }
}
