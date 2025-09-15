// src/utils/auth.js
import { createContext, useState, useContext, useEffect } from "react";
import axios from "axios";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
    const [isAuthenticated, setIsAuthenticated] = useState(false);
    const [role, setRole] = useState(null);
    const [isLoading, setIsLoading] = useState(true); // Nuevo estado para indicar que se está cargando la sesión

    // Efecto para restaurar la sesión desde localStorage al cargar la app
    useEffect(() => {
        const storedRole = localStorage.getItem('userRole');
        if (storedRole) {
            setIsAuthenticated(true);
            setRole(storedRole);
        }
        setIsLoading(false); // La carga ha terminado
    }, []);

    const login = async (email, password) => {
        try {
            const response = await axios.post('http://127.0.0.1:5000/api/auth/login', { email, password });
            
            if (response.status === 200) {
                setIsAuthenticated(true);
                setRole(response.data.role);
                localStorage.setItem('userRole', response.data.role);
                return true;
            }
        } catch (error) {
            console.error("Error de login:", error.response?.data?.message || "Error de red");
            return false;
        }
    };

    const logout = () => {
        setIsAuthenticated(false);
        setRole(null);
        localStorage.removeItem('userRole');
    };

    return (
        <AuthContext.Provider value={{ isAuthenticated, role, login, logout, isLoading }}>
            {children}
        </AuthContext.Provider>
    );
}

export function useAuth() {
    return useContext(AuthContext);
}