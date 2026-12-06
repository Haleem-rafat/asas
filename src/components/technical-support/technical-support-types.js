import {capitalizeFirstLetter} from '../../utils/string-utils'

export const ticketStatus = {
  PENDING: 'pending',
  IN_PROGRESS: 'in_progress',
  REJECTED: 'rejected',
  COMPLETED: 'completed',
}

export const ticketTypes = {
  E_HEALTH: 'e_health',
  MEDICAL_MAINTAINANCE: 'medical_maintainance',
  TECHNICAL_MAINTAINANCE: 'technical_maintainance',
  NON_MEDICAL_MAINTAINANCE: 'non_medical_maintainance',
}

export const requestTypes = {
  [ticketTypes.E_HEALTH]: {
    ASAS_PROGRAM: 'asas_program',
    DEVICES_AND_SYSTEMS: 'devices_and_systems',
    REQUEST_REPAIR: 'request_repair',
    NETWORK_AND_INTERNET: 'network_and_internet',
  },
  [ticketTypes.MEDICAL_MAINTAINANCE]: {
    REQUEST_SPAIR_PART: 'request_spair_part',
    REPAIR: 'repair',
  },
  [ticketTypes.TECHNICAL_MAINTAINANCE]: {
    REPORT_VIOLATION: 'report_violation',
    FILE_COMPLAINT: 'file_complaint',
  },
}

export const ticketTypesOptions = Object.values(ticketTypes).map(tt => ({
  text: capitalizeFirstLetter(tt?.split('_').join(' ')),
  value: tt,
  key: tt,
}))

export const requestTypesOptions = ticketType =>
  ticketType &&
  Object.values(requestTypes[ticketType]).map(rt => ({
    text: capitalizeFirstLetter(rt?.split('_').join(' ')),
    value: rt,
    key: rt,
  }))
