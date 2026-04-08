import { Routes, Route } from 'react-router-dom';
import { AuthProvider } from './contexts/AuthContext';
import { ProtectedRoute as AdminProtectedRoute } from './components/ProtectedRoute';
import { UserProtectedRoute } from './components/UserProtectedRoute';
import Home from './pages/Home';
import Projects from './pages/Projects';
import ProjectDetail from './pages/ProjectDetail';
import Works from './pages/Works';
import Admin from './pages/Admin';
import AdminLogin from './pages/AdminLogin';
import Login from './pages/Login';
import Wallet from './pages/Wallet';
import Shop from './pages/Shop';
import ShopCoins from './pages/ShopCoins';
import TopupSuccess from './pages/TopupSuccess';

function App() {
  return (
    <AuthProvider>
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/projects" element={<Projects />} />
        <Route path="/projects/:id" element={<ProjectDetail />} />
        <Route path="/works" element={<Works />} />

        <Route
          path="/admin"
          element={
            <AdminProtectedRoute>
              <Admin />
            </AdminProtectedRoute>
          }
        />
        <Route path="/admin/login" element={<AdminLogin />} />

        <Route path="/login" element={<Login />} />

        <Route
          path="/wallet"
          element={
            <UserProtectedRoute>
              <Wallet />
            </UserProtectedRoute>
          }
        />

        <Route
          path="/shop"
          element={
            <UserProtectedRoute>
              <Shop />
            </UserProtectedRoute>
          }
        />

        <Route
          path="/shop/coins"
          element={
            <UserProtectedRoute>
              <ShopCoins />
            </UserProtectedRoute>
          }
        />

        <Route
          path="/topup/success"
          element={
            <UserProtectedRoute>
              <TopupSuccess />
            </UserProtectedRoute>
          }
        />
      </Routes>
    </AuthProvider>
  );
}

export default App;