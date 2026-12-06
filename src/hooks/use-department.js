import React from 'react'
import api from '../api'
import {authAxios} from '../config/axios-config'
import {useLanguage} from '../lib/language-context'
import useAxios from '../lib/use-axios'
import {getNameBasedOnLanguage} from '../utils/string-utils'

const useDepartments = () => {
  const [lang] = useLanguage()
  const [departmentOptions, setDepartmentOptions] = React.useState([])

  const {run, isLoading, error, isError} = useAxios()

  React.useEffect(() => {
    run(authAxios.get(api.department.all)).then(({data}) => {
      const departments = data.data
      const options = []

      departments.forEach(d =>
        options.push({
          text: getNameBasedOnLanguage({item: d, lang}),
          key: d._id,
          value: d._id,
        }),
      )

      setDepartmentOptions(options)
    })
  }, [lang, run])

  return {
    departmentOptions,
    loadingDepartments: isLoading,
    errorGettingDepartments: error,
    isErrorGettingDepartments: isError,
  }
}

export default useDepartments
