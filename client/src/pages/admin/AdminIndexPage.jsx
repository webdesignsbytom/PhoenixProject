import React from 'react';
import { Navigate } from 'react-router';
// Constants
import { ADMIN_CONTACT_FORM_PAGE_URL } from '@/utils/constants/routes';

// /admin has no page of its own: the contact forms are the whole admin area.
// Inside the AdminOnly guard (src/routes.js), so a signed-out visitor goes to
// the login page first.
export default function AdminIndexPage() {
  return <Navigate to={ADMIN_CONTACT_FORM_PAGE_URL} replace />;
}
