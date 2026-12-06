const withSystemPermission = (
  WrappedComponent,
  isAdmin = false,
  role,
  acceptedPermissions = [],
) => {
  if (isAdmin) return WrappedComponent

  if (
    acceptedPermissions?.filter(permission =>
      role?.permissions?.includes(permission),
    ).length !== 0
  )
    return WrappedComponent

  return null
}

export default withSystemPermission
