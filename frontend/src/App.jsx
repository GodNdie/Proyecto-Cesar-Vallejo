import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import Layout from './components/Layout';

// --- IMPORTACIÓN DE PÁGINAS ---
import LoginPage from './pages/LoginPage';
import RegisterPage from './pages/RegisterPage';
import DashboardPage from './pages/DashboardPage';
import MatriculaPage from './pages/MatriculaPage';
import GestionMatriculasPage from './pages/GestionMatriculasPage';
import NotasPage from './pages/NotasPage';
import MisCursosPage from './pages/MisCursosPage';
import ReportesPage from './pages/ReportesPage';
import GestionUsuariosPage from './pages/GestionUsuariosPage';
import HorariosPage from './pages/HorariosPage';
import GestionCursosPage from './pages/GestionCursosPage';
import MisNotasPage from './pages/MisNotasPage';
import MiHorarioPage from './pages/MiHorarioPage';
import MisHijosPage from './pages/MisHijosPage';
import GestionPagosPage from './pages/GestionPagosPage';       // 💳 MÓDULO 2
import MiHorarioDocentePage from './pages/MiHorarioDocentePage'; // 💳 MÓDULO 1
import PagoExitosoPage from './pages/PagoExitosoPage';
import PagoFallidoPage from './pages/PagoFallidoPage';
import DisponibilidadDocentePage from './pages/DisponibilidadDocentePage';

// Protección de rutas
const RutaProtegida = ({ children }) => {
    const { user } = useAuth();
    if (!user) return <Navigate to="/" />;
    return children;
};

function App() {
    return (
        <AuthProvider>
            <BrowserRouter>
                <Routes>
                    {/* --- ZONA PÚBLICA --- */}
                    <Route path="/" element={<LoginPage />} />

                    {/* 👇 AGREGA ESTA LÍNEA (Para que localhost:5173/login funcione) 👇 */}
                    <Route path="/login" element={<LoginPage />} />

                    {/* 👇 AGREGA ESTA LÍNEA (Para que localhost:5173/registro funcione) 👇 */}
                    <Route path="/registro" element={<RegisterPage />} />

                    {/* --- ZONA PRIVADA (Con Menú Lateral) --- */}
                    <Route element={<Layout />}>

                        {/* DASHBOARD */}
                        <Route
                            path="/dashboard"
                            element={
                                <RutaProtegida>
                                    <DashboardPage />
                                </RutaProtegida>
                            }
                        />

                        {/* MÓDULO: MATRÍCULA (Padres) */}
                        <Route
                            path="/matricula/nuevo"
                            element={
                                <RutaProtegida>
                                    <MatriculaPage />
                                </RutaProtegida>
                            }
                        />

                        {/* MÓDULO: SUPERVISIÓN (Director/Secretaria) */}
                        <Route
                            path="/gestion-matriculas"
                            element={
                                <RutaProtegida>
                                    <GestionMatriculasPage />
                                </RutaProtegida>
                            }
                        />

                        {/* MÓDULO: DOCENTES */}
                        <Route
                            path="/mis-cursos"
                            element={
                                <RutaProtegida>
                                    <MisCursosPage />
                                </RutaProtegida>
                            }
                        />

                        <Route
                            path="/mi-disponibilidad"
                            element={
                                <RutaProtegida>
                                    <DisponibilidadDocentePage />
                                </RutaProtegida>
                            }
                        />

                        <Route
                            path="/notas/:id_carga"
                            element={
                                <RutaProtegida>
                                    <NotasPage />
                                </RutaProtegida>
                            }
                        />

                        {/* MÓDULO: DIRECTOR */}
                        <Route
                            path="/reportes"
                            element={
                                <RutaProtegida>
                                    <ReportesPage />
                                </RutaProtegida>
                            }
                        />

                        <Route
                            path="/gestion-usuarios"
                            element={
                                <RutaProtegida>
                                    <GestionUsuariosPage />
                                </RutaProtegida>
                            }
                        />

                        {/* MÓDULO: COORDINADOR */}

                        {/* 👇👇 2. AQUÍ ESTÁ LA NUEVA RUTA DE CURSOS 👇👇 */}
                        <Route
                            path="/gestion-cursos"
                            element={
                                <RutaProtegida>
                                    <GestionCursosPage />
                                </RutaProtegida>
                            }
                        />

                        <Route
                            path="/horarios"
                            element={
                                <RutaProtegida>
                                    <HorariosPage />
                                </RutaProtegida>
                            }
                        />

                        {/* MÓDULO: ALUMNO (NUEVO) */}
                        <Route path="/mis-notas" element={<RutaProtegida><MisNotasPage /></RutaProtegida>} />
                        <Route path="/mi-horario" element={<RutaProtegida><MiHorarioPage /></RutaProtegida>} />

                        {/* MÓDULO: PADRES (NUEVO) */}
                        <Route path="/mis-hijos" element={<RutaProtegida><MisHijosPage /></RutaProtegida>} />

                        {/* RUTAS COMPARTIDAS (PADRE VE HIJO) */}
                        <Route path="/notas-hijo/:id_alumno_param" element={<RutaProtegida><MisNotasPage /></RutaProtegida>} />
                        <Route path="/horario-hijo/:id_alumno_param" element={<RutaProtegida><MiHorarioPage /></RutaProtegida>} />

                        {/* 💳 MÓDULO 2: PAGOS (Padres y Secretaria) */}
                        <Route path="/gestion-pagos" element={<RutaProtegida><GestionPagosPage /></RutaProtegida>} />

                        {/* 💳 MÓDULO 1: HORARIO DOCENTE */}
                        <Route path="/mi-horario-docente" element={<RutaProtegida><MiHorarioDocentePage /></RutaProtegida>} />

                        {/* 💳 RESULTADOS DE PAGO */}
                        <Route path="/pago-exitoso" element={<RutaProtegida><PagoExitosoPage /></RutaProtegida>} />
                        <Route path="/pago-fallido" element={<RutaProtegida><PagoFallidoPage /></RutaProtegida>} />

                    </Route>
                </Routes>
            </BrowserRouter>
        </AuthProvider>
    );
}

export default App;