// src/components/ui/Modal.jsx
import { XMarkIcon } from '@heroicons/react/24/solid';

export default function Modal({ isOpen, onClose, title, children }) {
  if (!isOpen) return null;

  return (
    // Fondo oscuro semitransparente
    <div 
      className="fixed inset-0 bg-black bg-opacity-50 z-40 flex justify-center items-center"
      onClick={onClose} // Cierra el modal al hacer clic en el fondo
    >
      {/* Contenedor del Modal */}
      <div 
        className="bg-white dark:bg-gray-800 rounded-lg shadow-xl w-full max-w-md m-4"
        onClick={(e) => e.stopPropagation()} // Evita que el clic dentro del modal lo cierre
      >
        {/* Encabezado del Modal */}
        <div className="flex justify-between items-center p-4 border-b dark:border-gray-700">
          <h3 className="text-xl font-semibold text-gray-900 dark:text-white">{title}</h3>
          <button 
            onClick={onClose} 
            className="text-gray-400 hover:bg-gray-200 dark:hover:bg-gray-600 rounded-lg p-1.5"
          >
            <XMarkIcon className="h-6 w-6" />
          </button>
        </div>
        {/* Contenido del Modal (aquí irá nuestro formulario) */}
        <div className="p-6">
          {children}
        </div>
      </div>
    </div>
  );
}