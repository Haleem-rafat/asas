import {adminCom} from './endpoints/admin-com'
import {appointment} from './endpoints/appointment'
import {auth} from './endpoints/auth'
import {contacts} from './endpoints/contacts'
import {department} from './endpoints/department'
import {internalMemos} from './endpoints/internal-memos'
import {meeting} from './endpoints/meeting'
import {performance} from './endpoints/performance'
import {permissionRequest} from './endpoints/permission-request'
import {role} from './endpoints/role'
import {settings} from './endpoints/settings'
import {shift} from './endpoints/shift'
import {technicalSupport} from './endpoints/technical-support'
import {user} from './endpoints/user'
import {vacationRequest} from './endpoints/vacation-request'

/**
 * API OBJECT:
 * {
 *    default : <main-endpoint>
 *    get 
 *    getAll
 *    create 
 *    update
 *
 * }
 */

const api = {
  auth,

  user,

  department,

  role,

  permissionRequest,

  vacationRequest,

  technicalSupport,

  meeting,

  settings,

  internalMemos,

  contacts,

  adminCom,

  performance,

  shift,

  appointment,
}

export default api
