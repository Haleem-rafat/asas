/* eslint-disable react-refresh/only-export-components */
import React from 'react'
import ReactDOM from 'react-dom'
import {Provider} from 'react-redux'
import {BrowserRouter} from 'react-router-dom'
import {SWRConfig} from 'swr'
import App from './app'
import {AuthProvider} from './context/auth-context'
import {LanguageProvider} from './lib/language-context'
import store from './store'

//! ALL GLOBAL CSS SHOULD BE IMPORTED HERE
// icons has to be manually imported after using semantic rtl
import 'semantic-ui-css/semantic.min.css'
import 'animate.css'
import 'react-big-calendar/lib/addons/dragAndDrop/styles.css'
import 'react-big-calendar/lib/css/react-big-calendar.css'
import 'react-toastify/dist/ReactToastify.css'
import 'semantic-ui-css/components/icon.min.css'
import './assets/css/app.css'
import './assets/css/tailwind.css'
// moment.locale('ar-sa') // Set the locale to Arabic (Saudi Arabia)

const root = document.getElementById('root') as HTMLElement

const AppRender: React.ReactNode = (
  <React.StrictMode>
    <Provider store={store}>
      <BrowserRouter>
        <AuthProvider>
          <LanguageProvider>
            <SWRConfig
              value={{
                revalidateIfStale: false,
                revalidateOnMount: true,
                revalidateOnFocus: false,
                revalidateOnReconnect: true,
                errorRetryInterval: 2000,
                dedupingInterval: 3000,
                loadingTimeout: 5000,
                errorRetryCount: 3,
              }}
            >
              <App />
            </SWRConfig>
          </LanguageProvider>
        </AuthProvider>
      </BrowserRouter>
    </Provider>
  </React.StrictMode>
)

ReactDOM.render(AppRender, root)
