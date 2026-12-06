import {type IDepartmentsAccess} from './department.type'

export interface ITokenData {
  userId: string

  user: IUser
  role?: IRole

  isApproved?: boolean
  isAdmin: boolean
  isManager: boolean
  isViceManager: boolean

  iat: number
  exp: number
}

export interface IUser {
  _id: string
  socketId?: string

  firstNameAR: string
  firstNameEN: string
  lastNameAR: string
  lastNameEN: string

  role?: IRole
  avatar: IAvatar
  email: string
  gender?: string
  birthDate?: string
  address?: string
  jobTitle?: string
  gosiNumber?: string
  phoneNumber: string
  bankAccount?: string
  nationality?: string

  /* PERMISSION */
  isAdmin: boolean
  isActive: boolean
  isDeleted?: boolean
  isArchived: boolean
  isApproved?: boolean // not used

  /* ACCESS */
  departmentsAccess: IDepartmentsAccess[]

  avgRate?: number
  createdAt: string
  updatedAt: string
  lastActiveAt: string
  tokenVersion: number
  SCFHSNumber?: string
}

export interface IAvatar {
  link: string
  path: string
}

export interface IRole {
  _id: string

  nameAR: string
  nameEN: string

  permissions: string[]
  type: string

  createdAt: string
  updatedAt: string
}
