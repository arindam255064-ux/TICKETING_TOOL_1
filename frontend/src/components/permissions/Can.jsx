
import usePermission from "../../hooks/usePermission";

export default function Can({
  permission,
  permissions = [],
  requireAll = false,
  children,
  fallback = null,
}) {
  const {
    hasPermission,
    hasAnyPermission,
    hasAllPermissions,
  } = usePermission();

  let allowed = true;

  if (permission) {
    allowed = hasPermission(permission);
  } else if (permissions.length > 0) {
    allowed = requireAll
      ? hasAllPermissions(permissions)
      : hasAnyPermission(permissions);
  }

  return allowed ? children : fallback;
}
