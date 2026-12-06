import {type IAvatar} from './auth.type'

export interface IInternalMemo {
  attachment: Attachment
  _id: string
  title: string
  content: string
  from: string
  referenceNumber: string
  to: To[]
  departments: string[]
  createdBy: CreatedBy
  date: string
  createdAt: string
  updatedAt: string
  __v: number
}

export interface Attachment {
  link: string
  path: string
}

export interface To {
  avatar: IAvatar
  _id: string
  firstNameEN: string
  lastNameEN: string
  firstNameAR: string
  lastNameAR: string
}

export interface CreatedBy {
  avatar: IAvatar
  _id: string
  firstNameEN: string
  lastNameEN: string
  firstNameAR: string
  lastNameAR: string
}
