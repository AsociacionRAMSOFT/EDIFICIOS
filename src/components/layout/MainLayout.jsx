// src/components/layout/MainLayout.jsx
import Navbar from './Navbar';
import Sidebar from './Sidebar';

// Este componente recibirá las páginas (como HomePage, VisitorsPage, etc.)
// a través de la prop "children"
export default function MainLayout({ children }) {
  return (
    <div className="min-h-screen bg-gray-100 dark:bg-gray-900 text-gray-800 dark:text-gray-200">
      <Sidebar />
      <div className="flex flex-col flex-1 md:pl-64">
        <Navbar />
        <main className="flex-1 p-4 sm:p-6 lg:p-8">
          {/* Aquí se renderizará el contenido de cada página */}
          {children}
        </main>
      </div>
    </div>
  );
}