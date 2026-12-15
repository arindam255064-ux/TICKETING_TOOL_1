
import { Routes, Route } from "react-router-dom";

// Login
import Login from "../pages/Login/Login";

// Dashboard
import Dashboard from "../pages/Dashboard/Dashboard";

// Reports
import Reports from "../pages/Reports/Reports";
import ExecutiveDashboard from "../pages/Reports/ExecutiveDashboard";

// Users
import Users from "../pages/Users/Users";
import UserDetails from "../pages/Users/UserDetails";
import UserEdit from "../pages/Users/UserEdit";

// Departments
import Departments from "../pages/Departments/Departments";
import DepartmentDetails from "../pages/Departments/DepartmentDetails";
import DepartmentEdit from "../pages/Departments/DepartmentEdit";

// Teams
import Teams from "../pages/Teams/Teams";
import TeamDetails from "../pages/Teams/TeamDetails";
import EditTeam from "../pages/Teams/EditTeam";

// Profile
import Profile from "../pages/Profile/Profile";
import ChangePassword from "../pages/Profile/ChangePassword";

// Tickets
import Tickets from "../pages/Tickets/Tickets";
import TicketDetails from "../pages/Tickets/TicketDetails";
import TicketEdit from "../pages/Tickets/TicketEdit";

// Grievances
import Grievances from "../pages/Grievances/Grievances";

// RBAC
import Roles from "../pages/Roles/Roles";
import Permissions from "../pages/Permissions/Permissions";
import PermissionSets from "../pages/PermissionSets/PermissionSets";

// Layout and protection
import MainLayout from "../layouts/MainLayout";
import ProtectedRoute from "./ProtectedRoute";
import PermissionRoute from "./PermissionRoute";

export default function AppRoutes() {
  return (
    <Routes>
      {/* Login */}
      <Route path="/" element={<Login />} />

      <Route
        element={
          <ProtectedRoute>
            <MainLayout />
          </ProtectedRoute>
        }
      >
        {/* Dashboard */}
        <Route path="/dashboard" element={<Dashboard />} />

        {/* Reports */}
        <Route path="/reports" element={<Reports />} />

        {/* Executive Dashboard */}
        <Route
          path="/reports/executive-dashboard"
          element={<ExecutiveDashboard />}
        />

        {/* Users */}
        <Route path="/users" element={<Users />} />
        <Route path="/users/:id" element={<UserDetails />} />
        <Route path="/users/:id/edit" element={<UserEdit />} />

        {/* Departments */}
        <Route path="/departments" element={<Departments />} />
        <Route path="/departments/:id" element={<DepartmentDetails />} />
        <Route path="/departments/:id/edit" element={<DepartmentEdit />} />

        {/* Teams */}
        <Route path="/teams" element={<Teams />} />
        <Route path="/teams/:id" element={<TeamDetails />} />
        <Route path="/teams/:id/edit" element={<EditTeam />} />

        {/* Profile */}
        <Route path="/profile" element={<Profile />} />
        <Route
          path="/profile/change-password"
          element={<ChangePassword />}
        />

        {/* Tickets */}
        <Route path="/tickets" element={<Tickets />} />
        <Route path="/tickets/:id" element={<TicketDetails />} />
        <Route path="/tickets/:id/edit" element={<TicketEdit />} />

        {/* Grievance Center */}
        <Route path="/grievances" element={<Grievances />} />

        {/* Roles - independent permission check */}
        <Route element={<PermissionRoute permission="role.view" />}>
          <Route path="/roles" element={<Roles />} />
        </Route>

        {/* Individual Permissions - independent permission check */}
        <Route element={<PermissionRoute permission="permission.view" />}>
          <Route path="/permissions" element={<Permissions />} />
        </Route>

        {/* Permission Set Management */}
        <Route element={<PermissionRoute permission="permission_set.view" />}>
          <Route path="/permission-sets" element={<PermissionSets />} />
        </Route>

        {/* Unauthorized */}
        <Route
          path="/unauthorized"
          element={
            <h2>You do not have permission to access this page.</h2>
          }
        />
      </Route>
    </Routes>
  );
}
