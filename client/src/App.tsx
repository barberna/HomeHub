/** App declares the route tree; pages stay separate from authentication and shell mechanics. */
import { Navigate, Route, Routes } from 'react-router-dom';
import { AppShell } from './shared/layout/AppShell';
import { AdminRoute, ProtectedRoute } from './shared/routing/RouteGuards';
import { routes } from './config/appConfig';
import { DashboardPage } from './features/dashboard/DashboardPage';
import { HelpPage } from './features/help/HelpPage';
import { LoginPage } from './features/auth/LoginPage';
import { ProfilePage } from './features/profile/ProfilePage';
import { ServicesPage } from './features/services/ServicesPage';
import { ForbiddenPage, NotFoundPage } from './shared/routing/SystemPages';
import { AdminLoginPage } from './features/setup/AdminSetupPage'
import { CreateMemberPage } from './features/members/CreateMemberPage';
import { ResetPasswordPage } from './features/auth/ResetPasswordPage';

import JellyfinDashboard from './features/jellyfin/JellyfinPage';

export default function App() {
  return (
    <Routes>
      <Route path={routes.setup} element={<AdminLoginPage/>}  />
      <Route path={routes.login} element={<LoginPage />} />
      <Route path={routes.resetPassword} element={<ResetPasswordPage/>} />
      
      <Route element={<ProtectedRoute />}>
        <Route element={<AppShell />}>
          <Route index element={<Navigate to={routes.dashboard} replace />} />
          <Route path={routes.dashboard} element={<DashboardPage />} />
          <Route path={routes.jellyFin} element={<JellyfinDashboard />} />
          <Route path={routes.services} element={<ServicesPage />} />
          <Route path={routes.profile} element={<ProfilePage />} />
          <Route path={routes.help} element={<HelpPage />} />

          {/* These routes are nested under AdminRoute to match the administrator-only nav group. */}
          <Route element={<AdminRoute />}>
            <Route path={routes.createMember} element={<CreateMemberPage/>} />
          </Route>
          <Route path={routes.forbidden} element={<ForbiddenPage />} />
          <Route path="*" element={<NotFoundPage />} />
        </Route>
      </Route>
    </Routes>
  );
}

