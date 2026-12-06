import Axios from 'axios'
import {toast} from 'react-toastify'
import auth from '../utils/auth'
import envConfigKeys from './env-config'
import {installMocks} from '../mocks/adapter'
import {routes as mockRoutes} from '../mocks/api'

Axios.defaults.baseURL = envConfigKeys.base_url

const AuthAxios = Axios.create()

AuthAxios.interceptors.request.use(async config => {
  const accessToken = await auth.getToken()

  config.headers = {
    ...config.headers,
    Authorization: `Bearer ${accessToken}`,
    'Accept-Language': window.localStorage.getItem('language'),
  }
  return config
})

AuthAxios.interceptors.response.use(
  res => res,
  error => {
    if (error?.response?.data) {
      error.response.data.errors?.forEach(_err => {
        toast.error(_err.message)
      })
    }
    throw error
  },
)

// the demo answers every call from src/mocks unless VITE_USE_MOCKS=false
installMocks([Axios, AuthAxios], mockRoutes)

export const axios = Axios
export const authAxios = AuthAxios
