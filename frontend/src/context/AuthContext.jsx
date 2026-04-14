import { createContext, useState, useContext, useEffect } from 'react';
import axios from 'axios';

const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
    const [user, setUser] = useState(() => {
        const savedUser = localStorage.getItem('usuario_data');
        return savedUser ? JSON.parse(savedUser) : null;
    });

    // 🔄 EFECTO: Configurar Token inicial y Interceptor
    useEffect(() => {
        const token = localStorage.getItem('token');
        if (token) {
            axios.defaults.headers.common['Authorization'] = `Bearer ${token}`;
        }

        // Interceptor para detectar expiración de sesión (401/403)
        const interceptor = axios.interceptors.response.use(
            (response) => response,
            (error) => {
                if (error.response && (error.response.status === 401 || error.response.status === 403)) {
                    // Si el backend dice "Token inválido" o "Expirado"
                    // Evitamos logout si es 403 por falta de permisos pero el token es válido (aunque verifyToken suele dar 403 si falta token)
                    // En tu backend: 
                    // 401 = Token Expirado/Inválido -> Logout
                    // 403 = Sin permiso (Rol incorrecto) -> No necesariamente logout, pero "Acceso Denegado".
                    // 403 también es "No tienes sesión iniciada" según tu backend.

                    if (error.response.data.error && error.response.data.error.includes('sesión')) {
                        logout(); // Solo logout si es error de sesión
                    }
                }
                return Promise.reject(error);
            }
        );

        return () => {
            axios.interceptors.response.eject(interceptor);
        };
    }, []);

    const login = (userData, token) => {
        setUser(userData);
        localStorage.setItem('usuario_data', JSON.stringify(userData));
        localStorage.setItem('token', token);

        // Configurar Axios Global
        axios.defaults.headers.common['Authorization'] = `Bearer ${token}`;
    };

    const logout = () => {
        setUser(null);
        localStorage.removeItem('token');
        localStorage.removeItem('usuario_data');

        // Limpiar Axios Global
        delete axios.defaults.headers.common['Authorization'];
    };

    return (
        <AuthContext.Provider value={{ user, login, logout }}>
            {children}
        </AuthContext.Provider>
    );
};

export const useAuth = () => useContext(AuthContext);