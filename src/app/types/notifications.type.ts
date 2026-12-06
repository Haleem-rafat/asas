import {type IRole, type IAvatar, type IUser} from './auth.type'

export interface INotificationResponseData {
  _id: string

  user: IUser
  messages: INotificationMessage[]
}

export interface INotificationMessage {
  _id: string
  department?:string

  titleAR: string
  titleEN: string

  messageEN: string
  messageAR: string

  from: IFrom
  messageType: string
  appearance: string

  isRead: boolean
  isCleared: boolean

  createdAt: string
}

export interface IFrom {
  _id: string
  avatar: IAvatar

  firstNameAR: string
  firstNameEN: string
  lastNameAR: string
  lastNameEN: string

  email: string
  phoneNumber: string
  role: IRole

  isActive: boolean
  isArchived: boolean
  isAdmin: boolean

  tokenVersion: number
  createdAt: string
  updatedAt: string
  lastActiveAt: string
  socketId: string
  jobTitle: string
  birthDate: string
  bankAccount: string
}
