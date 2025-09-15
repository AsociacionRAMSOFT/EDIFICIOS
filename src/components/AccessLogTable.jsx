// src/components/AccessLogTable.jsx

// La tabla ahora recibe la lista y una función para registrar la salida
export default function AccessLogTable({ visitors, onRegisterExit }) {
  return (
    <div className="bg-white dark:bg-gray-800 p-6 rounded-lg shadow-md">
      <h2 className="text-xl font-bold mb-4">Historial de Accesos</h2>
      <div className="overflow-x-auto">
        <table className="min-w-full divide-y divide-gray-200 dark:divide-gray-700">
          <thead className="bg-gray-50 dark:bg-gray-700">
            <tr>
              <th scope="col" className="px-6 py-3 text-left text-xs font-medium uppercase">Nombre</th>
              <th scope="col" className="px-6 py-3 text-left text-xs font-medium uppercase">DNI</th>
              <th scope="col" className="px-6 py-3 text-left text-xs font-medium uppercase">Destino</th>
              <th scope="col" className="px-6 py-3 text-left text-xs font-medium uppercase">Hora Entrada</th>
              <th scope="col" className="px-6 py-3 text-left text-xs font-medium uppercase">Hora Salida</th>
              <th scope="col" className="px-6 py-3 text-left text-xs font-medium uppercase">Estado</th>
              <th scope="col" className="px-6 py-3 text-left text-xs font-medium uppercase">Acciones</th>
            </tr>
          </thead>
          <tbody className="bg-white dark:bg-gray-800 divide-y divide-gray-200 dark:divide-gray-700">
            {visitors.map((visitor) => (
              <tr key={visitor.id}>
                <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">{visitor.name}</td>
                <td className="px-6 py-4 whitespace-nowrap text-sm">{visitor.dni}</td>
                <td className="px-6 py-4 whitespace-nowrap text-sm">{visitor.apartment}</td>
                <td className="px-6 py-4 whitespace-nowrap text-sm">{visitor.entryTime}</td>
                {/* Mostramos la hora de salida solo si existe */}
                <td className="px-6 py-4 whitespace-nowrap text-sm">{visitor.exitTime || '---'}</td>
                <td className="px-6 py-4 whitespace-nowrap text-sm">
                  <span className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${
                    visitor.status === 'Adentro' 
                    ? 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-300' 
                    : 'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-300'
                  }`}>
                    {visitor.status}
                  </span>
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                  {/* Mostramos el botón solo si el visitante está "Adentro" */}
                  {visitor.status === 'Adentro' && (
                    <button
                      onClick={() => onRegisterExit(visitor.id)}
                      className="text-indigo-600 hover:text-indigo-900 dark:text-indigo-400 dark:hover:text-indigo-300"
                    >
                      Registrar Salida
                    </button>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}