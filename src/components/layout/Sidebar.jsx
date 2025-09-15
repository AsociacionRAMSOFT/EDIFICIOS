// src/components/layout/Sidebar.jsx
import { Link, useLocation } from 'react-router-dom';
import { HomeIcon, UserGroupIcon, DocumentChartBarIcon, Cog6ToothIcon, ClockIcon } from '@heroicons/react/24/outline';
import { useAuth } from '../../utils/auth';

const Logo = () => (
    <div className="px-4 py-5 text-2xl font-bold text-white">
        TEYCO
    </div>
);

const NavLink = ({ to, icon, children }) => {
    const location = useLocation();
    const isActive = location.pathname === to;

    const activeClasses = 'bg-gray-700 text-white';
    const inactiveClasses = 'text-gray-300 hover:bg-gray-700 hover:text-white';

    return (
        <Link 
            to={to} 
            className={`flex items-center px-4 py-2 rounded-lg ${isActive ? activeClasses : inactiveClasses}`}
        >
            {icon}
            <span className="ml-3">{children}</span>
        </Link>
    );
};

export default function Sidebar() {
    const { role } = useAuth();

    return (
        <aside className="fixed inset-y-0 left-0 flex flex-col w-64 bg-gray-800 dark:bg-gray-900 shadow-xl">
            <div className="flex-shrink-0">
                <Logo />
            </div>
            <nav className="flex-1 px-2 py-4 space-y-1">
                {/* Dashboard (todos) */}
                <NavLink to="/" icon={<HomeIcon className="w-6 h-6" />}>Dashboard</NavLink>

                {/* Visitantes (todos) */}
                <NavLink to="/visitantes" icon={<UserGroupIcon className="w-6 h-6" />}>Visitantes</NavLink>

                {/* Solo admin */}
                {role === "admin" && (
                  <>
                    <NavLink to="/historial" icon={<ClockIcon className="w-6 h-6" />}>Historial</NavLink>
                    <NavLink to="/reportes" icon={<DocumentChartBarIcon className="w-6 h-6" />}>Reportes</NavLink>
                    <NavLink to="/admin" icon={<Cog6ToothIcon className="w-6 h-6" />}>Administración</NavLink>
                  </>
                )}
            </nav>
        </aside>
    );
}
