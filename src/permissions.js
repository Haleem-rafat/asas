// TODO: NEED AN ENDPOINT TO IDENTIFY ALL AVAILABLE PERMISSIONS
export const allPermissions = {
  system: {
    user: {
      // Accepting/Rejecting new users
      // ACCEPT_OR_REJECT_NEW_USERS: 'accept_or_reject_new_users',
      ADD_USER: 'add_user',

      // Profile update
      UPDATE_USER_PROFILE: 'update_user_profile',
      // REQUEST_PROFILE_UPDATE: 'request_profile_update',
      // ACCEPT_OR_REJECT_PROFILE_UPDATE: 'accept_or_reject_profile_update',
      UPDATE_VACATIONS_LIMIT: 'update_vacations_limit',
    },
    meeting: {
      CREATE_MEETING: 'create_meeting',
      VIEW_MEETINGS: 'view_meetings',
      UPDATE_MEETINGS: 'update_meetings',
    },

    internalMemos: {
      CREATE_INTERNAL_MEMO: 'create_internal_memo',
      UPDATE_INTERNAL_MEMO: 'update_internal_memo',
      DELETE_INTERNAL_MEMO: 'delete_internal_memo',
      VIEW_INTERNAL_MEMO: 'view_internal_memo',
    },

    contacts: {
      CREATE_CONTACT: 'create_contact',
      VIEW_CONTACT: 'view_contact',
      UPDATE_CONTACT: 'update_contact',
      DELETE_CONTACT: 'delete_contact',
    },

    shift: {
      CREATE_SHIFT: 'create_shift',
      VIEW_SHIFT: 'view_shift',
      UPDATE_SHIFT: 'update_shift',
      DELETE_SHIFT: 'delete_shift',
    },

    appointment: {
      CREATE_APPOINTMENT: 'create_appointment',
      VIEW_APPOINTMENT: 'view_appointment',
      UPDATE_APPOINTMENT: 'update_appointment',
      DELETE_APPOINTMENT: 'delete_appointment',
      ACCEPT_APPOINTMENT: 'accept_appointment',
      CANCEL_APPOINTMENT: 'cancel_appointment',
    },

    adminCom: {
      CREATE_TRANSACTION: 'create_transaction',
      VIEW_TRANSACTION: 'view_transaction',
      UPDATE_TRANSACTION: 'update_transaction',
      DELETE_TRANSACTION: 'delete_transaction',
    },

    technicalSupport: {
      CREATE_TICKET: 'create_ticket',
      VIEW_TICKET: 'view_ticket',
      UPDATE_TICKET: 'update_ticket',
      DELETE_TICKET: 'delete_ticket',
      ACCEPT_OR_REJECT_TICKETS: 'accept_or_reject_tickets',
    },
  },
  department: {
    department: {
      GET_DEPARTMENT: 'get_department',
      GET_ALL_DEPARTMENTS: 'get_all_departments',
    },
    task: {
      CREATE_TASK: 'create_task',
      VIEW_TASK: 'view_task',
      UPDATE_TASK: 'update_task',
      DELETE_TASK: 'delete_task',
    },
  },
}

export const permissions = {
  system: Object.values(allPermissions.system)
    .map(v => Object.values(v))
    .flat(),
  department: Object.values(allPermissions.department)
    .map(v => Object.values(v))
    .flat(),
}
