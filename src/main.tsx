import React from 'react';
import ReactDOM from 'react-dom/client';
import { createBrowserRouter, RouterProvider } from 'react-router-dom';
import { AuthProvider } from '@/components/auth-provider';
import './globals.css';

import { RootLayout } from '@/components/root-layout';
import { LoginPage } from '@/pages/login';
import { DashboardPage } from '@/pages/dashboard';
import { AgendaPage } from '@/pages/agenda';
import { LeadsPage } from '@/pages/leads';
import { FaturamentoPage } from '@/pages/faturamento';

const router = createBrowserRouter([
  {
    path: '/',
    element: <RootLayout />,
    children: [
      { index: true, element: <DashboardPage /> },
      { path: 'agenda', element: <AgendaPage /> },
      { path: 'leads', element: <LeadsPage /> },
      { path: 'faturamento', element: <FaturamentoPage /> },
    ],
  },
  { path: '/login', element: <LoginPage /> },
]);

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <AuthProvider>
      <RouterProvider router={router} />
    </AuthProvider>
  </React.StrictMode>
);
