// src/components/layout/Navbar.jsx
import { UserCircleIcon, ArrowRightOnRectangleIcon } from '@heroicons/react/24/solid';
import { useAuth } from '../../utils/auth';
import { useNavigate } from 'react-router-dom';

export default function Navbar() {
  const { role, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login'); // redirige al inicio de sesión
  };

  return (
    <header className="sticky top-0 z-10 flex items-center justify-between h-16 bg-white shadow-md dark:bg-gray-800 px-4">
      <div>
        <h1 className="text-xl font-semibold">Dashboard</h1>
      </div>
      <div className="flex items-center space-x-3">
        {/* Muestra el rol actual */}
        <span className="capitalize">{role}</span>
        <UserCircleIcon className="h-8 w-8 text-gray-500" />

        {/* Botón de cerrar sesión */}
        <button
          onClick={handleLogout}
          className="p-2 rounded-full hover:bg-gray-200 dark:hover:bg-gray-700"
          title="Cerrar sesión"
        >
          <ArrowRightOnRectangleIcon className="h-6 w-6 text-red-600" />
        </button>
      </div>
    </header>
  );
}
