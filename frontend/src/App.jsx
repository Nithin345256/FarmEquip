import { Routes, Route } from 'react-router-dom';
import Layout from './components/Layout';
import ProtectedRoute from './components/ProtectedRoute';
import RoleRoute from './components/RoleRoute';
import Home from './pages/Home';
import FarmerLogin from './pages/farmer/FarmerLogin';
import FarmerRegister from './pages/farmer/FarmerRegister';
import FarmerDashboard from './pages/farmer/FarmerDashboard';
import FindMachines from './pages/farmer/FindMachines';
import FarmerBookings from './pages/farmer/FarmerBookings';
import FarmerProfile from './pages/farmer/FarmerProfile';
import Recommendations from './pages/farmer/Recommendations';
import OwnerLogin from './pages/owner/OwnerLogin';
import OwnerRegister from './pages/owner/OwnerRegister';
import OwnerDashboard from './pages/owner/OwnerDashboard';
import ManageMachines from './pages/owner/ManageMachines';
import OwnerBookings from './pages/owner/OwnerBookings';
import OwnerProfile from './pages/owner/OwnerProfile';
import OwnerDemand from './pages/owner/OwnerDemand';
import AdminLogin from './pages/admin/AdminLogin';
import AdminDashboard from './pages/admin/AdminDashboard';
import AdminUsers from './pages/admin/AdminUsers';
import AdminMachines from './pages/admin/AdminMachines';
import AdminBookings from './pages/admin/AdminBookings';
import AdminDemand from './pages/admin/AdminDemand';

const guarded = (role, element) => (
  <ProtectedRoute>
    <RoleRoute requiredRole={role}>{element}</RoleRoute>
  </ProtectedRoute>
);

function App() {
  return (
    <Layout>
      <Routes>
        <Route path="/" element={<Home />} />

        <Route path="/farmer/login" element={<FarmerLogin />} />
        <Route path="/farmer/register" element={<FarmerRegister />} />
        <Route path="/farmer/dashboard" element={guarded('farmer', <FarmerDashboard />)} />
        <Route path="/farmer/machines" element={guarded('farmer', <FindMachines />)} />
        <Route path="/farmer/recommendations" element={guarded('farmer', <Recommendations />)} />
        <Route path="/farmer/bookings" element={guarded('farmer', <FarmerBookings />)} />
        <Route path="/farmer/profile" element={guarded('farmer', <FarmerProfile />)} />

        <Route path="/owner/login" element={<OwnerLogin />} />
        <Route path="/owner/register" element={<OwnerRegister />} />
        <Route path="/owner/dashboard" element={guarded('owner', <OwnerDashboard />)} />
        <Route path="/owner/machines" element={guarded('owner', <ManageMachines />)} />
        <Route path="/owner/bookings" element={guarded('owner', <OwnerBookings />)} />
        <Route path="/owner/demand" element={guarded('owner', <OwnerDemand />)} />
        <Route path="/owner/profile" element={guarded('owner', <OwnerProfile />)} />

        <Route path="/admin/login" element={<AdminLogin />} />
        <Route path="/admin/dashboard" element={guarded('admin', <AdminDashboard />)} />
        <Route path="/admin/users" element={guarded('admin', <AdminUsers />)} />
        <Route path="/admin/machines" element={guarded('admin', <AdminMachines />)} />
        <Route path="/admin/bookings" element={guarded('admin', <AdminBookings />)} />
        <Route path="/admin/demand" element={guarded('admin', <AdminDemand />)} />
      </Routes>
    </Layout>
  );
}

export default App;
