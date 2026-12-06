import {type IUser} from './auth.type'

export interface IConversation {
  _id: string

  createdAt: string
  updatedAt: string

  members: IMember[]
  lastMessage?: IConversationMessage
}

export interface IMember {
  _id: string

  user: IUser
  unReadMessages: number
}

export interface IConversationMessage {
  _id: string
  conversationId: string

  isRead: boolean

  from: string
  message: string
  createdAt: string
  updatedAt: string
  attachments: IAttachments
}

export interface IAttachments {
  photos: any[]
}
