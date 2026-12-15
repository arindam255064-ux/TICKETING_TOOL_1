
import usePermission from "../hooks/usePermission";
import { Navigate, Outlet } from "react-router-dom";

export default function PermissionRoute({
  permission,
  permissions = [],
  requireAll = false,
}) {
  const {
    hasPermission,
    hasAnyPermission,
    hasAllPermissions,
  } = usePermission();

  let allowed = false;

  if (permission) {
    allowed = hasPermission(permission);
  } else if (permissions.length > 0) {
    allowed = requireAll
      ? hasAllPermissions(permissions)
      : hasAnyPermission(permissions);
  }

  if (!allowed) {
    return <Navigate to="/unauthorized" replace />;
  }

  return <Outlet />;
}
