import React from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { ShieldAlert, ArrowLeft } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { Button } from '../components/common/Button';

export function ProtectedRoute({ moduleKey, children }) {
  const { isAuthenticated, hasAccess, user } = useAuth();
  const location = useLocation();

  if (!isAuthenticated) {
    return <Navigate to={moduleKey === 'patient-portal' ? '/login?tab=patient' : '/login'} state={{ from: location }} replace />;
  }

  if (user?.role === 'Patient' && moduleKey !== 'patient-portal') {
    return <Navigate to="/patient-portal" replace />;
  }

  if (moduleKey && !hasAccess(moduleKey)) {
    return (
      <div className="flex min-h-[65vh] flex-col items-center justify-center px-4 text-center">
        <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-red-50 text-[#DC2626] border border-red-200">
          <ShieldAlert className="h-8 w-8" />
        </div>
        <h2 className="mt-4 text-xl font-extrabold text-[#0F172A]">Module Access Restricted</h2>
        <p className="mt-1.5 max-w-md text-sm text-[#64748B]">
          Your active role (<span className="font-bold text-[#0F766E]">{user?.role}</span>) does not have
          permission to open this clinical module. Switch accounts on the login screen or return to your dashboard.
        </p>
        <div className="mt-5 flex gap-3">
          <Button variant="primary" onClick={() => window.history.back()}>
            <ArrowLeft className="h-4 w-4" />
            Go Back
          </Button>
        </div>
      </div>
    );
  }

  return children;
}
