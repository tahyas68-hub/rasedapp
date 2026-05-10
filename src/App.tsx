import React, { useEffect } from 'react';
import { Routes, Route, BrowserRouter, Navigate } from 'react-router-dom';
import AdminLayout from './components/layout/AdminLayout';
import Dashboard from './pages/Dashboard';
import IncomingOrders from './pages/IncomingOrders';
import Orders from './pages/Orders';
import Users from './pages/Users';
import Branches from './pages/Branches';
import Merchants from './pages/Merchants';
import Drivers from './pages/Drivers';
import Finance from './pages/Finance';
import Warehouse from './pages/Warehouse';
import WarehouseOrders from './pages/WarehouseOrders';
import Reports from './pages/Reports';
import Tracking from './pages/Tracking';
import Settings from './pages/Settings';
import Login from './pages/Login';
import { AuthProvider, useAuth } from './hooks/useAuth';

function ProtectedRoute({ children }: { children: React.ReactNode }) {
  const { user, loading } = useAuth();
  if (loading) return null;
  if (!user) return <Navigate to="/login" replace />;
  return <>{children}</>;
}

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/login" element={<Login />} />
          <Route path="/" element={<ProtectedRoute><AdminLayout /></ProtectedRoute>}>
            <Route index element={<Dashboard />} />
            <Route path="incoming-orders" element={<IncomingOrders />} />
            <Route path="orders" element={<Orders />} />
            <Route path="users" element={<Users />} />
            <Route path="branches" element={<Branches />} />
            <Route path="merchants" element={<Merchants />} />
            <Route path="drivers" element={<Drivers />} />
            <Route path="finance" element={<Finance />} />
            <Route path="warehouse-orders" element={<WarehouseOrders />} />
            <Route path="warehouse" element={<Warehouse />} />
            <Route path="reports" element={<Reports />} />
            <Route path="tracking" element={<Tracking />} />
            <Route path="settings" element={<Settings />} />
          </Route>
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}
