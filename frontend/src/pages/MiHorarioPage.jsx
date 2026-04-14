import { useState, useEffect } from 'react';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';
import { useParams } from 'react-router-dom';

function MiHorarioPage() {
    const { user } = useAuth();
    const { id_alumno_param } = useParams(); // ID opcional desde URL (para padres)
    const [horarioData, setHorarioData] = useState([]);
    const [loading, setLoading] = useState(true);

    const idUsuarioObjetivo = id_alumno_param || user?.id_usuario;

    const bloques = [
        { inicio: '08:00', fin: '10:30', tipo: 'clase' },
        { inicio: '10:30', fin: '12:00', tipo: 'clase' },
        { inicio: '12:00', fin: '12:35', tipo: 'recreo' },
        { inicio: '12:35', fin: '13:55', tipo: 'clase' }
    ];
    const dias = ['Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes'];

    useEffect(() => {
        if (idUsuarioObjetivo) {
            // El endpoint devuelve una lista de objetos { dia, hora_inicio, curso_docente, ... }
            // Ya filtrado por el grado/sección del alumno
            axios.get(`http://localhost:3000/api/alumno/${idUsuarioObjetivo}/horario`)
                .then(res => {
                    setHorarioData(res.data);
                    setLoading(false);
                })
                .catch(err => {
                    console.error("Error cargando horario", err);
                    if (err.response?.status === 403) alert("⛔ Acceso denegado. No tienes permiso para ver este horario.");
                    setLoading(false);
                });
        }
    }, [idUsuarioObjetivo]);

    const getCelda = (dia, horaInicio) => {
        return horarioData.find(h => h.dia === dia && h.hora_inicio === horaInicio);
    };

    return (
        <div className="container mt-4">
            <h2 className="mb-4 text-primary">📅 Mi Horario de Clases</h2>

            {loading ? (
                <div className="text-center p-5"><div className="spinner-border text-primary"></div></div>
            ) : (
                <div className="table-responsive card shadow border-0">
                    <table className="table table-bordered text-center mb-0 align-middle">
                        <thead className="bg-dark text-white">
                            <tr>
                                <th className="py-3" style={{ width: '100px' }}>HORA</th>
                                {dias.map(d => <th key={d} className="py-3">{d.toUpperCase()}</th>)}
                            </tr>
                        </thead>
                        <tbody>
                            {bloques.map((bloque, index) => (
                                <tr key={index} className={bloque.tipo === 'recreo' ? 'table-secondary' : ''}>
                                    <td className="fw-bold bg-light small">{bloque.inicio} - {bloque.fin}</td>

                                    {bloque.tipo === 'recreo' ? (
                                        <td colSpan={5} className="fw-bold text-secondary fst-italic py-2" style={{ letterSpacing: '2px' }}>
                                            ☕ RECREO
                                        </td>
                                    ) : (
                                        dias.map(dia => {
                                            const clase = getCelda(dia, bloque.inicio);
                                            return (
                                                <td key={dia} className={`p-1 ${clase ? 'bg-primary bg-opacity-10' : ''}`} style={{ height: '80px', verticalAlign: 'middle' }}>
                                                    {clase ? (
                                                        <div>
                                                            <div className="fw-bold text-primary">{clase.curso_docente.split('\n')[0]}</div>
                                                            <div className="small text-muted fst-italic">{clase.curso_docente.split('\n')[1]}</div>
                                                        </div>
                                                    ) : (
                                                        <span className="text-muted small opacity-25">-</span>
                                                    )}
                                                </td>
                                            )
                                        })
                                    )}
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            )}
        </div>
    );
}

export default MiHorarioPage;
