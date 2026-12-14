import React from 'react';
import { Outlet } from 'react-router';
import { AuthenticateAdmin } from '../AuthenticateUser';

// Layout route (src/routes.js): every page inside it needs an admin.
export default function AdminOnly() {
  return (
    <AuthenticateAdmin>
      <Outlet />
    </AuthenticateAdmin>
  );
}
