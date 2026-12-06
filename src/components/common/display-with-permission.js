// TODO: remove this component as it is not used anymore
const DisplayWithPermission = ({
  permission,
  departmentAccess,
  isAdmin,
  component,
}) => {
  if (isAdmin) return component
  if (departmentAccess?.isMain) return component
  if (departmentAccess?.isManager || departmentAccess?.isViceManager)
    return component
  if (departmentAccess?.role.permissions.includes(permission)) return component

  return null
}

export default DisplayWithPermission
