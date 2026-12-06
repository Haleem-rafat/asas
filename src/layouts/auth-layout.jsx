import React from 'react'
import {Route, Switch} from 'react-router-dom'

import Logo from '../components/icons/logo'
import Login from '../pages/auth/login'
import RequestPasswordReset from '../pages/auth/request-password-rest'
import ResetPassword from '../pages/auth/reset-password'
import routes from '../routes'

const AuthLayout = () => {
  React.useEffect(() => {
    document.body.classList.add('bg-primary')
    return () => {
      document.body.classList.remove('bg-primary')
    }
  }, [])

  return (
    <div className="flex flex-col items-center justify-center">
      <div className="mt-40">
        <Logo.White size="72" />
      </div>

      <div className="mt-10 w-full px-5 md:px-0">
        <Switch>
          <Route path={routes.auth.login} component={Login} />
          <Route
            path={routes.auth.requestPasswordReset}
            component={RequestPasswordReset}
          />
          <Route path={routes.auth.resetPassword} component={ResetPassword} />
        </Switch>
      </div>
    </div>
  )
}

export default AuthLayout
