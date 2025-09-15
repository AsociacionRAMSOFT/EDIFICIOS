// src/App.js
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './utils/auth';
import MainLayout from './components/layout/MainLayout.jsx';
import LoginPage from './pages/LoginPage.jsx';
import HomePage from './pages/HomePage.jsx';
import VisitorsPage from './pages/VisitorsPage.jsx';
import ReportsPage from './pages/ReportsPage.jsx';
import AdminPage from './pages/AdminPage.jsx';
import VisitorHistoryPage from './pages/VisitorHistoryPage.jsx';

// 🔹 PrivateRoute ahora recibe allowedRoles
function PrivateRoute({ children, allowedRoles }) {
    const { isAuthenticated, role, isLoading } = useAuth();

    // Muestra una pantalla de carga mientras se verifica el estado de la sesión
    if (isLoading) {
        return <div>Cargando...</div>;
    }

    if (!isAuthenticated) {
        return <Navigate to="/login" />;
    }

    if (allowedRoles && !allowedRoles.includes(role)) {
        return <Navigate to="/" />;
    }

    return children;
}

function App() {
    return (
        <AuthProvider>
            <BrowserRouter>
                <Routes>
                    <Route path="/login" element={<LoginPage />} />

                    <Route
                        path="/"
                        element={
                            <PrivateRoute allowedRoles={["admin", "supervisor"]}>
                                <MainLayout><HomePage /></MainLayout>
                            </PrivateRoute>
                        }
                    />
                    <Route
                        path="/visitantes"
                        element={
                            <PrivateRoute allowedRoles={["admin", "supervisor"]}>
                                <MainLayout><VisitorsPage /></MainLayout>
                            </PrivateRoute>
                        }
                    />
                    <Route
                        path="/historial"
                        element={
                            <PrivateRoute allowedRoles={["admin"]}>
                                <MainLayout><VisitorHistoryPage /></MainLayout>
                            </PrivateRoute>
                        }
                    />
                    <Route
                        path="/reportes"
                        element={
                            <PrivateRoute allowedRoles={["admin"]}>
                                <MainLayout><ReportsPage /></MainLayout>
                            </PrivateRoute>
                        }
                    />
                    <Route
                        path="/admin"
                        element={
                            <PrivateRoute allowedRoles={["admin"]}>
                                <MainLayout><AdminPage /></MainLayout>
                            </PrivateRoute>
                        }
                    />

                    <Route path="*" element={<Navigate to="/" />} />
                </Routes>
            </BrowserRouter>
        </AuthProvider>
    );
}

export default App;