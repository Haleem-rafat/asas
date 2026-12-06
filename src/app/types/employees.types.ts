import {type IRole, type IUser} from './auth.type'
import {type IDepartment} from './department.type'

export interface IEmployee {
  _id: string
  department: IDepartment
  user: IUser
  role: IRole
  isManager: boolean
  isViceManager: boolean
  isMain: boolean
  createdAt: Date
  updatedAt: Date
  __v: number
}
