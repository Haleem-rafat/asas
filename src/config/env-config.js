const isLocal = import.meta.env.MODE === 'be-local'
// the demo runs on the mock API (src/mocks) unless VITE_USE_MOCKS=false
const usesMocks = import.meta.env.VITE_USE_MOCKS !== 'false'
const MOCK_URL = '/api'

const envConfigKeys = {
  dev_url: isLocal
    ? 'http://192.168.1.217:8080/api/'
    : import.meta.env.VITE_DEV_URL,
  server_url: isLocal
    ? 'http://192.168.1.217:8080/api/'
    : import.meta.env.VITE_SERVER_URL,

  base_url: isLocal
    ? 'http://192.168.1.217:8080/api/'
    : usesMocks
    ? MOCK_URL
    : import.meta.env.PROD
    ? import.meta.env.VITE_SERVER_URL
    : import.meta.env.VITE_DEV_URL,
  socket_url: isLocal
    ? 'http://192.168.1.217:8080/'
    : import.meta.env.VITE_DEV_WEB_SOCKET_URL,
}

Object.entries(envConfigKeys).forEach(([key, val]) => {
  if (!val && !usesMocks) {
    if (!import.meta.env.PROD)
      return console.error(
        `${key} is not existed, please check the environmental variables to fix this error!`,
      )
    return console.error(
      'Some configurations are missing, please contact the developers to check!',
    )
  }
})

export default envConfigKeys
