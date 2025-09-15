// src/pages/VisitorHistoryPage.jsx
import { useState } from 'react';
import { MagnifyingGlassIcon } from '@heroicons/react/24/solid';
import axios from 'axios';

export default function VisitorHistoryPage() {
  const [searchTerm, setSearchTerm] = useState('');
  const [searchResults, setSearchResults] = useState([]);
  const [hasSearched, setHasSearched] = useState(false);
  const [isLoading, setIsLoading] = useState(false); // Nuevo estado de carga

  const handleSearch = async (e) => {
    e.preventDefault();
    setHasSearched(true);
    setIsLoading(true); // Activa el estado de carga
    setSearchResults([]); // Limpia resultados anteriores

    try {
      const response = await axios.get(`http://127.0.0.1:5000/api/history?q=${searchTerm}`);
      const formattedResults = response.data.map(v => ({
        ...v,
        date: new Date(v.entryTime).toLocaleDateString(),
        entryTime: new Date(v.entryTime).toLocaleTimeString('es-CO', { hour: '2-digit', minute: '2-digit' }),
        exitTime: v.exitTime ? new Date(v.exitTime).toLocaleTimeString('es-CO', { hour: '2-digit', minute: '2-digit' }) : '---'
      }));
      setSearchResults(formattedResults);
    } catch (error) {
      console.error("Error al buscar historial:", error);
      setSearchResults([]);
    } finally {
      setIsLoading(false); // Desactiva el estado de carga
    }
  };

  const renderContent = () => {
    if (isLoading) {
      return (
        <div className="flex justify-center items-center h-48">
          <p className="text-gray-500 dark:text-gray-400">Buscando registros...</p>
        </div>
      );
    }

    if (hasSearched && searchResults.length === 0) {
      return (
        <div className="flex justify-center items-center h-48">
          <p className="text-gray-500 dark:text-gray-400">No se encontraron registros para "{searchTerm}".</p>
        </div>
      );
    }

    if (searchResults.length > 0) {
      return (
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200 dark:divide-gray-700">
            <thead className="bg-gray-50 dark:bg-gray-700">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider text-gray-500 dark:text-gray-300">Fecha</th>
                <th className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider text-gray-500 dark:text-gray-300">Nombre</th>
                <th className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider text-gray-500 dark:text-gray-300">DNI</th>
                <th className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider text-gray-500 dark:text-gray-300">Destino</th>
                <th className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider text-gray-500 dark:text-gray-300">Entrada</th>
                <th className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider text-gray-500 dark:text-gray-300">Salida</th>
              </tr>
            </thead>
            <tbody className="bg-white dark:bg-gray-800 divide-y divide-gray-200 dark:divide-gray-700">
              {searchResults.map(visit => (
                <tr key={visit.id}>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900 dark:text-gray-200">{visit.date}</td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900 dark:text-gray-200">{visit.name}</td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500 dark:text-gray-400">{visit.dni}</td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500 dark:text-gray-400">{visit.apartment}</td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500 dark:text-gray-400">{visit.entryTime}</td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500 dark:text-gray-400">{visit.exitTime}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      );
    }
  };

  return (
    <div className="space-y-8">
      <h1 className="text-3xl font-bold text-gray-900 dark:text-white">Historial de Visitantes</h1>
      <div className="bg-white dark:bg-gray-800 p-6 rounded-lg shadow-md">
        <form onSubmit={handleSearch} className="flex flex-col sm:flex-row items-center gap-4">
          <div className="flex-grow w-full">
            <label htmlFor="search" className="sr-only">Buscar por DNI o nombre</label>
            <div className="relative">
              <div className="pointer-events-none absolute inset-y-0 left-0 pl-3 flex items-center">
                <MagnifyingGlassIcon className="h-5 w-5 text-gray-400" />
              </div>
              <input
                type="text"
                id="search"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="block w-full pl-10 pr-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-blue-500 focus:border-blue-500 dark:bg-gray-700 dark:border-gray-600 dark:text-white"
                placeholder="Buscar por DNI o nombre..."
              />
            </div>
          </div>
          <button
            type="submit"
            className="w-full sm:w-auto px-6 py-2 font-medium rounded-md text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
          >
            Buscar
          </button>
        </form>
      </div>
      <div className="bg-white dark:bg-gray-800 p-6 rounded-lg shadow-md">
        <h2 className="text-xl font-bold mb-4">Resultados de la Búsqueda <span className="text-base font-normal text-gray-500 dark:text-gray-400">({searchResults.length} registros)</span></h2>
        {renderContent()}
      </div>
    </div>
  );
}