export const internalMemos = {
  default: '/internal-memo',
  new: '/internal-memo',

  update: internalMemoId => `internal-memo/${internalMemoId}`,
  delete: internalMemoId => `internal-memo/${internalMemoId}`,
}
