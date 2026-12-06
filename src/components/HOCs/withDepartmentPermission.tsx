import {type IDepartmentsAccess} from 'types/department.type'

function withDepartmentPermission(
  WrappedComponent: React.ReactElement,
  access: IDepartmentsAccess | undefined,
  isAdmin = false,
  acceptedPermissions = [] as string[],
  accessForMain = false,
): React.FC {
  /** ***<REDUNDANT>*****/

  const canMainAccess = accessForMain && access?.isMain
  const canMangerAccess =
    access != null && (access?.isManager || access?.isViceManager) // this is handled in BE
  const canPermissionAccess =
    acceptedPermissions?.filter(permission =>
      access?.role?.permissions.includes(permission),
    ).length !== 0

  const canAccess =
    isAdmin || canMainAccess || canMangerAccess || canPermissionAccess || access
  /** ***</REDUNDANT>*****/

  return () => WrappedComponent
}

export default withDepartmentPermission
