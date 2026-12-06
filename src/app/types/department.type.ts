import {type IRole, type IUser} from './auth.type'

export interface IDepartment {
  _id: string
  nameEN: string
  nameAR: string

  isMain: boolean
  isCentral: boolean

  mainDepartment?: string

  createdAt: string
  updatedAt: string
}

export interface IDepartmentsAccess {
  _id: string

  user: IUser
  role: IRole
  department: IDepartment

  isMain: boolean
  isManager: boolean
  isViceManager: boolean

  createdAt: string
  updatedAt: string
}
