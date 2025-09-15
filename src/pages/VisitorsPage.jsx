// src/pages/VisitorsPage.jsx
import { useState, useEffect } from 'react';
import VisitorForm from '../components/VisitorForm.jsx';
import AccessLogTable from '../components/AccessLogTable.jsx';
import Modal from '../components/ui/Modal.jsx';
import axios from 'axios';

export default function VisitorsPage() {
  const [visitsLog, setVisitsLog] = useState([]);
  const [isFormOpen, setIsFormOpen] = useState(false);

  useEffect(() => {
    fetchVisitorsInHouse();
  }, []);

  const fetchVisitorsInHouse = async () => {
    try {
      const response = await axios.get('http://127.0.0.1:5000/api/visitors');
      const formattedVisitors = response.data.map(v => ({
        ...v,
        entryTime: new Date(v.entryTime).toLocaleTimeString('es-CO', { hour: '2-digit', minute: '2-digit' }),
        exitTime: v.exitTime ? new Date(v.exitTime).toLocaleTimeString('es-CO', { hour: '2-digit', minute: '2-digit' }) : null
      }));
      setVisitsLog(formattedVisitors);
    } catch (error) {
      console.error("Error al obtener visitantes:", error);
    }
  };

  const handleAddVisitor = async (newVisitorData) => {
    try {
      await axios.post('http://127.0.0.1:5000/api/visitors', newVisitorData);
      fetchVisitorsInHouse();
      setIsFormOpen(false);
    } catch (error) {
      console.error("Error al registrar visitante:", error);
    }
  };

  const handleRegisterExit = async (visitId) => {
    try {
      await axios.put(`http://127.0.0.1:5000/api/visitors/${visitId}`); // Changed from POST to PUT
      fetchVisitorsInHouse();
    } catch (error) {
      console.error("Error al registrar salida:", error);
    }
  };

  return (
    <div className="space-y-8">
      <div className="flex justify-between items-center">
        <h1 className="text-3xl font-bold">Gestión de Visitantes</h1>
        <button
          onClick={() => setIsFormOpen(true)}
          className="px-4 py-2 font-medium rounded-md text-white bg-blue-600 hover:bg-blue-700"
        >
          Registrar Visitante
        </button>
      </div>
      <AccessLogTable visitors={visitsLog} onRegisterExit={handleRegisterExit} />
      <Modal isOpen={isFormOpen} onClose={() => setIsFormOpen(false)} title="Registrar Nuevo Visitante">
        <VisitorForm
          onAddVisitor={handleAddVisitor}
          onClose={() => setIsFormOpen(false)}
        />
      </Modal>
    </div>
  );
}