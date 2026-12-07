import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import Registrazione from './Registrazione';
import Login from './Login';
import Dashboard from './Dashboard';

function RottaProtetta({ children }) {
  const token = localStorage.getItem('token');
  return token ? children : <Navigate to="/login" replace />;
}

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Navigate to="/login" replace />} />
        <Route path="/registrazione" element={<Registrazione />} />
        <Route path="/login" element={<Login />} />
        <Route
          path="/dashboard"
          element={
            <RottaProtetta>
              <Dashboard />
            </RottaProtetta>
          }
        />
        <Route path="*" element={<Navigate to="/login" replace />} />
      </Routes>
    </BrowserRouter>
  );
}