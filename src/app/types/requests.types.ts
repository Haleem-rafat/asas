import {type IUser} from './auth.type'
import {type IDepartment} from './department.type'

export interface IVacationRequest {
  _id: string
  duration: IDuration
  leaveStatus: string
  vacationType: string
  start: Date
  end: Date
  status: string
  awaitingApprovalFrom: IDepartment | null
  user: IUser
  department: IDepartment
  canBeCanceled: boolean
  isGrantedToVice: boolean
  suggestions: any[]
  date: Date
  createdAt: Date
  updatedAt: Date
  __v: number
  rejectionReason?: string
}

export interface IDuration {
  days: number
  hours: number
  minutes: number
}
