// src/pages/ReportsPage.jsx
import { useState, useEffect } from 'react';
import { utils, writeFile } from 'xlsx';
import axios from 'axios';

export default function ReportsPage() {
    const [startDate, setStartDate] = useState('');
    const [endDate, setEndDate] = useState('');
    const [selectedApartment, setSelectedApartment] = useState('');
    const [reportData, setReportData] = useState([]);
    const [reportGenerated, setReportGenerated] = useState(false);
    const [apartments, setApartments] = useState([]);
    const [isLoading, setIsLoading] = useState(false); // Nuevo estado de carga

    useEffect(() => {
        fetchApartments();
    }, []);

    const fetchApartments = async () => {
        try {
            const response = await axios.get('http://127.0.0.1:5000/api/properties');
            // Obtén solo el apartamento y el id para el select
            const apartmentList = response.data.map(prop => ({ id: prop.id, apartment: prop.apartment }));
            setApartments(apartmentList);
        } catch (error) {
            console.error("Error al obtener apartamentos:", error);
        }
    };

    const handleGenerateReport = async () => {
        setIsLoading(true); // Inicia el estado de carga
        setReportGenerated(false); // Oculta el reporte anterior

        try {
            const params = {
                start_date: startDate,
                end_date: endDate,
                apartment: selectedApartment,
            };
            const response = await axios.get('http://127.0.0.1:5000/api/reports', { params });
            const formattedData = response.data.map(v => ({
                ...v,
                'Hora Entrada': new Date(v.entryTime).toLocaleString(),
                'Hora Salida': v.exitTime ? new Date(v.exitTime).toLocaleString() : '---',
            }));
            setReportData(formattedData);
            setReportGenerated(true);
        } catch (error) {
            console.error("Error al generar reporte:", error);
            setReportData([]);
            setReportGenerated(true);
        } finally {
            setIsLoading(false); // Detiene el estado de carga
        }
    };

    const handleExportExcel = () => {
        if (reportData.length === 0) {
            alert("No hay datos para exportar. Por favor, genera un reporte primero.");
            return;
        }
        
        const dataToExport = reportData.map(v => ({
            Nombre: v.name,
            DNI: v.dni,
            Destino: v.apartment,
            'Hora Entrada': v['Hora Entrada'], // Usa los datos ya formateados
            'Hora Salida': v['Hora Salida'],
            Estado: v.status,
        }));

        const ws = utils.json_to_sheet(dataToExport);
        const wb = utils.book_new();
        utils.book_append_sheet(wb, ws, "Reporte Visitantes");
        writeFile(wb, "ReporteDeVisitantes.xlsx");
    };

    return (
        <div className="space-y-8">
            <h1 className="text-3xl font-bold text-gray-900 dark:text-white">Generación de Reportes</h1>
            <div className="bg-white dark:bg-gray-800 p-6 rounded-lg shadow-md">
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                    <div>
                        <label htmlFor="apartment" className="block text-sm font-medium">Apartamento</label>
                        <select 
                            id="apartment" 
                            value={selectedApartment} 
                            onChange={e => setSelectedApartment(e.target.value)} 
                            className="mt-1 block w-full p-2 border border-gray-300 rounded-md dark:bg-gray-700 dark:border-gray-600"
                        >
                            <option value="">Todos</option>
                            {apartments.map(apt => (
                                <option key={apt.id} value={apt.apartment}>{apt.apartment}</option>
                            ))}
                        </select>
                    </div>
                    <div>
                        <label htmlFor="start-date" className="block text-sm font-medium">Fecha de Inicio</label>
                        <input 
                            type="date" 
                            id="start-date" 
                            value={startDate} 
                            onChange={e => setStartDate(e.target.value)} 
                            className="mt-1 block w-full p-2 border border-gray-300 rounded-md dark:bg-gray-700 dark:border-gray-600" 
                        />
                    </div>
                    <div>
                        <label htmlFor="end-date" className="block text-sm font-medium">Fecha de Fin</label>
                        <input 
                            type="date" 
                            id="end-date" 
                            value={endDate} 
                            onChange={e => setEndDate(e.target.value)} 
                            className="mt-1 block w-full p-2 border border-gray-300 rounded-md dark:bg-gray-700 dark:border-gray-600" 
                        />
                    </div>
                </div>
                <div className="flex justify-end mt-6">
                    <button 
                        onClick={handleGenerateReport} 
                        className="px-6 py-2 font-medium rounded-md text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
                    >
                        Generar Reporte
                    </button>
                </div>
            </div>
            
            {/* Sección de resultados */}
            {isLoading && (
                <div className="bg-white dark:bg-gray-800 p-6 rounded-lg shadow-md flex justify-center items-center h-48">
                    <p className="text-gray-500 dark:text-gray-400">Generando reporte...</p>
                </div>
            )}
            
            {!isLoading && reportGenerated && (
                <div className="bg-white dark:bg-gray-800 p-6 rounded-lg shadow-md">
                    <div className="flex justify-between items-center mb-4">
                        <h2 className="text-xl font-bold">Resultados del Reporte <span className="text-base font-normal text-gray-500 dark:text-gray-400">({reportData.length} registros encontrados)</span></h2>
                        <button 
                            onClick={handleExportExcel} 
                            className="px-4 py-2 font-medium rounded-md text-white bg-green-600 hover:bg-green-700"
                        >
                            Exportar a Excel
                        </button>
                    </div>
                    
                    {reportData.length > 0 ? (
                        <div className="overflow-x-auto mt-4">
                            <table className="min-w-full divide-y divide-gray-200 dark:divide-gray-700">
                                <thead className="bg-gray-50 dark:bg-gray-700">
                                    <tr>
                                        <th className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider text-gray-500 dark:text-gray-300">Nombre</th>
                                        <th className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider text-gray-500 dark:text-gray-300">DNI</th>
                                        <th className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider text-gray-500 dark:text-gray-300">Destino</th>
                                        <th className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider text-gray-500 dark:text-gray-300">Entrada</th>
                                        <th className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider text-gray-500 dark:text-gray-300">Salida</th>
                                        <th className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider text-gray-500 dark:text-gray-300">Estado</th>
                                    </tr>
                                </thead>
                                <tbody className="bg-white dark:bg-gray-800 divide-y divide-gray-200 dark:divide-gray-700">
                                    {reportData.map((v, index) => (
                                        <tr key={index}>
                                            <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900 dark:text-gray-200">{v.name}</td>
                                            <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500 dark:text-gray-400">{v.dni}</td>
                                            <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500 dark:text-gray-400">{v.apartment}</td>
                                            <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500 dark:text-gray-400">{v['Hora Entrada']}</td>
                                            <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500 dark:text-gray-400">{v['Hora Salida']}</td>
                                            <td className="px-6 py-4 whitespace-nowrap text-sm">
                                                <span className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${
                                                    v.status === 'Adentro'
                                                        ? 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-300'
                                                        : 'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-300'
                                                }`}>
                                                    {v.status}
                                                </span>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    ) : (
                        <p className="text-center py-4 text-gray-500 dark:text-gray-400">No se encontraron registros con los filtros seleccionados.</p>
                    )}
                </div>
            )}
        </div>
    );
}