import { useState, useEffect } from 'react';
import Modal from '../components/ui/Modal.jsx';
import { BuildingOffice2Icon, UsersIcon, PencilIcon, TrashIcon } from '@heroicons/react/24/outline';
import axios from 'axios';
import { UserForm } from '../components/form/UserForm.jsx';
import { PropertyForm } from '../components/form/PropertyForm.jsx';

// Componente para editar usuarios
const EditUserForm = ({ user, onClose, onUpdate }) => {
    const [email, setEmail] = useState(user.email);
    const [role, setRole] = useState(user.role);

    const handleSubmit = async (e) => {
        e.preventDefault();
        await onUpdate(user.id, { email, role });
        onClose();
    };

    return (
        <form onSubmit={handleSubmit} className="space-y-4">
            <div>
                <label className="block text-sm font-medium">Correo</label>
                <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} required className="mt-1 block w-full p-2 border rounded-md" />
            </div>
            <div>
                <label className="block text-sm font-medium">Rol</label>
                <select value={role} onChange={(e) => setRole(e.target.value)} required className="mt-1 block w-full p-2 border rounded-md">
                    <option value="supervisor">Supervisor</option>
                    <option value="admin">Administrador</option>
                </select>
            </div>
            <div className="flex justify-end pt-2">
                <button type="button" onClick={onClose} className="mr-2 px-4 py-2 text-sm rounded-md bg-gray-200">Cancelar</button>
                <button type="submit" className="px-4 py-2 text-sm rounded-md text-white bg-blue-600">Guardar Cambios</button>
            </div>
        </form>
    );
};

export default function AdminPage() {
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [isUserModalOpen, setIsUserModalOpen] = useState(false);
    const [isEditUserModalOpen, setIsEditUserModalOpen] = useState(false);
    const [editingUser, setEditingUser] = useState(null);
    const [properties, setProperties] = useState([]);
    const [users, setUsers] = useState([]);
    const [showUsers, setShowUsers] = useState(false);

    useEffect(() => {
        fetchProperties();
        if (showUsers) {
            fetchUsers();
        }
    }, [showUsers]);

    const fetchProperties = async () => {
        try {
            const response = await axios.get('http://127.0.0.1:5000/api/properties');
            setProperties(response.data);
        } catch (error) {
            console.error("Error al obtener propiedades:", error);
        }
    };
    
    const fetchUsers = async () => {
        try {
            const response = await axios.get('http://127.0.0.1:5000/api/users');
            setUsers(response.data);
        } catch (error) {
            console.error("Error al obtener usuarios:", error);
        }
    };

    const handleAddProperty = async (newProperty) => {
        try {
            await axios.post('http://127.0.0.1:5000/api/properties', newProperty);
            fetchProperties();
        } catch (error) {
            console.error("Error al agregar propiedad:", error);
        }
    };
    
    const handleUpdateUser = async (userId, updatedData) => {
        try {
            await axios.put(`http://127.0.0.1:5000/api/users/${userId}`, updatedData);
            fetchUsers();
        } catch (error) {
            console.error("Error al actualizar usuario:", error);
        }
    };
    
    const handleDeleteUser = async (userId) => {
        if (window.confirm("¿Estás seguro de que deseas eliminar este usuario?")) {
            try {
                await axios.delete(`http://127.0.0.1:5000/api/users/${userId}`);
                fetchUsers();
            } catch (error) {
                console.error("Error al eliminar usuario:", error);
            }
        }
    };

    return (
        <div className="space-y-8">
            <div className="flex justify-between items-center">
                <h1 className="text-3xl font-bold text-gray-900 dark:text-white">
                    Administración
                </h1>
                <div className="flex space-x-4">
                    <button
                        onClick={() => setIsModalOpen(true)}
                        className="px-4 py-2 font-medium rounded-md text-white bg-blue-600 hover:bg-blue-700"
                    >
                        Agregar Propiedad
                    </button>
                    <button
                        onClick={() => setIsUserModalOpen(true)}
                        className="px-4 py-2 font-medium rounded-md text-white bg-green-600 hover:bg-green-700"
                    >
                        Crear Usuario
                    </button>
                    <button
                        onClick={() => setShowUsers(!showUsers)}
                        className="px-4 py-2 font-medium rounded-md text-white bg-purple-600 hover:bg-purple-700"
                    >
                        {showUsers ? "Ver Propiedades" : "Ver Usuarios"}
                    </button>
                </div>
            </div>

            {/* Contenido dinámico */}
            {!showUsers && (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                    {properties.map(prop => (
                        <div key={prop.id} className="bg-white dark:bg-gray-800 rounded-lg shadow p-5">
                            <div className="flex items-center">
                                <div className="bg-blue-100 dark:bg-blue-900 p-3 rounded-full">
                                    <BuildingOffice2Icon className="h-6 w-6 text-blue-600 dark:text-blue-300" />
                                </div>
                                <div className="ml-4">
                                    <p className="text-lg font-bold text-gray-900 dark:text-white">{prop.tower} - {prop.apartment}</p>
                                    <div className="flex items-center text-sm text-gray-500 dark:text-gray-400 mt-1">
                                        <UsersIcon className="h-4 w-4 mr-1" />
                                        <span>Aforo: {prop.capacity} personas</span>
                                    </div>
                                </div>
                            </div>
                        </div>
                    ))}
                </div>
            )}
            
            {showUsers && (
                <div className="bg-white dark:bg-gray-800 p-6 rounded-lg shadow-md">
                    <h2 className="text-xl font-bold mb-4">Usuarios del Sistema</h2>
                    <div className="overflow-x-auto">
                        <table className="min-w-full divide-y divide-gray-200 dark:divide-gray-700">
                            <thead className="bg-gray-50 dark:bg-gray-700">
                                <tr>
                                    <th className="px-6 py-3 text-left text-xs font-medium uppercase">Email</th>
                                    <th className="px-6 py-3 text-left text-xs font-medium uppercase">Rol</th>
                                    <th className="px-6 py-3 text-right text-xs font-medium uppercase">Acciones</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-gray-200 dark:divide-gray-700">
                                {users.map(user => (
                                    <tr key={user.id}>
                                        <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">{user.email}</td>
                                        <td className="px-6 py-4 whitespace-nowrap text-sm">{user.role}</td>
                                        <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                                            <button 
                                                onClick={() => { setEditingUser(user); setIsEditUserModalOpen(true); }} 
                                                className="text-indigo-600 hover:text-indigo-900 dark:text-indigo-400 dark:hover:text-indigo-300 mr-4"
                                            >
                                                <PencilIcon className="h-5 w-5 inline-block" /> Editar
                                            </button>
                                            <button 
                                                onClick={() => handleDeleteUser(user.id)} 
                                                className="text-red-600 hover:text-red-900 dark:text-red-400 dark:hover:text-red-300"
                                            >
                                                <TrashIcon className="h-5 w-5 inline-block" /> Eliminar
                                            </button>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </div>
            )}

            {/* Modals */}
            <Modal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} title="Agregar Nueva Propiedad">
                <PropertyForm
                    onAddProperty={handleAddProperty}
                    onClose={() => setIsModalOpen(false)}
                />
            </Modal>
            <Modal isOpen={isUserModalOpen} onClose={() => setIsUserModalOpen(false)} title="Crear Nuevo Usuario">
                <UserForm onClose={() => setIsUserModalOpen(false)} />
            </Modal>
            <Modal isOpen={isEditUserModalOpen} onClose={() => setIsEditUserModalOpen(false)} title="Editar Usuario">
                {editingUser && <EditUserForm user={editingUser} onClose={() => setIsEditUserModalOpen(false)} onUpdate={handleUpdateUser} />}
            </Modal>
        </div>
    );
}