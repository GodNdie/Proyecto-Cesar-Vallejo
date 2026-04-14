import { useEffect, useState } from 'react';
import axios from 'axios';

function ReportesPage() {
    // 1. Estado para tus KPIs (El que ya tenías)
    const [stats, setStats] = useState({
        matriculados: 0,
        pendientes: 0,
        aprobados: 0,
        desaprobados: 0
    });

    // 2. NUEVO ESTADO: Para las tablas de vacantes
    const [vacantes, setVacantes] = useState([]);

    useEffect(() => {
        cargarDatos();
        // Opcional: Recargar cada 10 segundos para ver cambios en vivo
        const intervalo = setInterval(cargarDatos, 10000);
        return () => clearInterval(intervalo);
    }, []);

    const cargarDatos = () => {
        // Carga tus KPIs originales
        axios.get('http://localhost:3000/api/reportes/resumen')
            .then(res => setStats(res.data))
            .catch(err => console.error("Error KPIs:", err));

        // Carga las nuevas Vacantes
        axios.get('http://localhost:3000/api/vacantes')
            .then(res => setVacantes(res.data))
            .catch(err => console.error("Error Vacantes:", err));
    };

    // Filtramos los datos para las tablas
    const primaria = vacantes.filter(v => v.nivel === 'Primaria');
    const secundaria = vacantes.filter(v => v.nivel === 'Secundaria');

    return (
        <div className="container mt-4">
            <h2 className="mb-4 text-primary fw-bold">📊 Panel de Control General</h2>

            {/* --- SECCIÓN 1: TUS TARJETAS ORIGINALES (KPIS) --- */}
            <div className="row mb-4">
                <div className="col-md-3">
                    <div className="card text-white bg-primary mb-3 shadow border-0">
                        <div className="card-header fw-bold">Alumnos Activos</div>
                        <div className="card-body">
                            <h1 className="card-title display-4 fw-bold">{stats.matriculados}</h1>
                            <p className="card-text">Matriculados oficialmente.</p>
                        </div>
                    </div>
                </div>
                <div className="col-md-3">
                    <div className="card text-white bg-warning mb-3 shadow border-0">
                        <div className="card-header fw-bold text-dark">Por Revisar</div>
                        <div className="card-body text-dark">
                            <h1 className="card-title display-4 fw-bold">{stats.pendientes}</h1>
                            <p className="card-text">Solicitudes pendientes.</p>
                        </div>
                    </div>
                </div>
                <div className="col-md-3">
                    <div className="card text-white bg-success mb-3 shadow border-0">
                        <div className="card-header fw-bold">Aprobados</div>
                        <div className="card-body">
                            <h1 className="card-title display-4 fw-bold">{stats.aprobados}</h1>
                            <p className="card-text">Notas mayores a 12.5</p>
                        </div>
                    </div>
                </div>
                <div className="col-md-3">
                    <div className="card text-white bg-danger mb-3 shadow border-0">
                        <div className="card-header fw-bold">En Riesgo</div>
                        <div className="card-body">
                            <h1 className="card-title display-4 fw-bold">{stats.desaprobados}</h1>
                            <p className="card-text">Notas menores a 12.5</p>
                        </div>
                    </div>
                </div>
            </div>

            <hr className="my-5" />

            {/* --- SECCIÓN 2: CONTROL DE AFORO Y VACANTES (NUEVO) --- */}
            <h3 className="mb-4 text-secondary fw-bold">🏫 Monitor de Capacidad por Aula</h3>

            <div className="row">
                {/* TABLA PRIMARIA (Máx 25) */}
                <div className="col-md-6">
                    <div className="card shadow border-0 mb-4">
                        <div className="card-header bg-info text-white fw-bold d-flex justify-content-between">
                            <span>🎓 Nivel Primaria</span>
                            <span className="badge bg-white text-info">Tope: 25</span>
                        </div>
                        <div className="card-body p-0">
                            <table className="table table-striped mb-0 text-center align-middle">
                                <thead className="table-light">
                                    <tr>
                                        <th>Grado</th>
                                        <th>Progreso</th>
                                        <th>Estado</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {primaria.map((fila, idx) => (
                                        <tr key={idx}>
                                            <td className="fw-bold">{fila.grado}</td>
                                            <td>
                                                <div className="d-flex align-items-center justify-content-center">
                                                    <span className="me-2 text-muted small">{fila.ocupados}/25</span>
                                                    <div className="progress flex-grow-1" style={{ height: '8px', width: '80px' }}>
                                                        <div
                                                            className={`progress-bar ${fila.estado === 'LLENO' ? 'bg-danger' : 'bg-success'}`}
                                                            role="progressbar"
                                                            style={{ width: `${(fila.ocupados / 25) * 100}%` }}
                                                        ></div>
                                                    </div>
                                                </div>
                                            </td>
                                            <td>
                                                {fila.estado === 'LLENO' ?
                                                    <span className="badge bg-danger">⛔ AGOTADO</span> :
                                                    <span className="badge bg-success">✅ {fila.disponibles} LIBRES</span>
                                                }
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    </div>
                </div>

                {/* TABLA SECUNDARIA (Máx 28) */}
                <div className="col-md-6">
                    <div className="card shadow border-0">
                        <div className="card-header bg-dark text-white fw-bold d-flex justify-content-between">
                            <span>🏫 Nivel Secundaria</span>
                            <span className="badge bg-white text-dark">Tope: 28</span>
                        </div>
                        <div className="card-body p-0">
                            <table className="table table-striped mb-0 text-center align-middle">
                                <thead className="table-light">
                                    <tr>
                                        <th>Grado</th>
                                        <th>Progreso</th>
                                        <th>Estado</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {secundaria.map((fila, idx) => (
                                        <tr key={idx}>
                                            <td className="fw-bold">{fila.grado}</td>
                                            <td>
                                                <div className="d-flex align-items-center justify-content-center">
                                                    <span className="me-2 text-muted small">{fila.ocupados}/28</span>
                                                    <div className="progress flex-grow-1" style={{ height: '8px', width: '80px' }}>
                                                        <div
                                                            className={`progress-bar ${fila.estado === 'LLENO' ? 'bg-danger' : 'bg-primary'}`}
                                                            role="progressbar"
                                                            style={{ width: `${(fila.ocupados / 28) * 100}%` }}
                                                        ></div>
                                                    </div>
                                                </div>
                                            </td>
                                            <td>
                                                {fila.estado === 'LLENO' ?
                                                    <span className="badge bg-danger">⛔ AGOTADO</span> :
                                                    <span className="badge bg-primary">✅ {fila.disponibles} LIBRES</span>
                                                }
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}

export default ReportesPage;