export const meeting = {
  default: 'meeting/',

  get: meetingId => `meeting/${meetingId}`,
  update: meetingId => `meeting/${meetingId}`,

  excuse: meetingId => `meeting/${meetingId}/excuse`,
  start: meetingId => `meeting/${meetingId}/start`,
  end: meetingId => `meeting/${meetingId}/end`,
}
