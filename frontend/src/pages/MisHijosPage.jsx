import { useState, useEffect } from 'react';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';

function MisHijosPage() {
    const [hijos, setHijos] = useState([]);
    const [loading, setLoading] = useState(true);
    const navigate = useNavigate();

    useEffect(() => {
        axios.get('http://localhost:3000/api/padre/mishijos')
            .then(res => {
                setHijos(res.data);
                setLoading(false);
            })
            .catch(err => {
                console.error(err);
                if (err.response?.status === 403) alert("Sesión expirada o no autorizado.");
                setLoading(false);
            });
    }, []);

    if (loading) return <div className="text-center p-5"><div className="spinner-border text-primary"></div></div>;

    const getBadge = (estado) => {
        switch (estado) {
            case 'Aprobado':       return { clase: 'bg-success', icon: '✅', label: 'MATRICULADO' };
            case 'Apto para Pago': return { clase: 'bg-primary', icon: '💳', label: 'APTO PARA PAGO' };
            case 'Rechazado':      return { clase: 'bg-danger',  icon: '❌', label: 'RECHAZADO' };
            default:               return { clase: 'bg-warning text-dark', icon: '⏳', label: 'PENDIENTE' };
        }
    };

    const getBorderColor = (estado) => {
        switch (estado) {
            case 'Aprobado':       return 'border-success';
            case 'Apto para Pago': return 'border-primary';
            case 'Rechazado':      return 'border-danger';
            default:               return 'border-warning';
        }
    };

    return (
        <div className="container mt-4">
            <h2 className="mb-4 text-primary fw-bold">👨‍👩‍👧‍👦 Mis Hijos</h2>

            {hijos.length === 0 ? (
                <div className="alert alert-info">
                    No tienes hijos registrados o matriculados aún.{' '}
                    <button className="btn btn-link p-0 align-baseline" onClick={() => navigate('/matricula/nuevo')}>
                        ¡Matricula a uno aquí!
                    </button>
                </div>
            ) : (
                <div className="row">
                    {hijos.map((hijo, index) => {
                        const alumnoActivo = hijo.estado_alumno === 'Activo' && hijo.id_usuario_alumno;
                        const matriculaAprobada = hijo.estado_tramite === 'Aprobado';
                        const badge = getBadge(hijo.estado_tramite);

                        return (
                            <div key={index} className="col-md-6 mb-4">
                                <div className={`card shadow-sm border-0 h-100 border-start ${getBorderColor(hijo.estado_tramite)} border-5`}>
                                    <div className="card-body">
                                        {/* Cabecera */}
                                        <div className="d-flex justify-content-between align-items-start mb-2">
                                            <div>
                                                <h4 className="fw-bold mb-1">{hijo.nombre_alumno} {hijo.apellido_alumno}</h4>
                                                <p className="text-muted mb-1">DNI: {hijo.dni_alumno}</p>
                                                <span className="badge bg-light text-dark border">
                                                    {hijo.grado_postula} {hijo.nivel_postula}
                                                </span>
                                            </div>
                                            <span className={`badge ${badge.clase}`}>{badge.icon} {badge.label}</span>
                                        </div>

                                        <hr />

                                        {/* Estado pendiente */}
                                        {hijo.estado_tramite === 'Pendiente' && (
                                            <div className="alert alert-warning py-2 mb-2">
                                                <small>⏳ Tu solicitud está siendo revisada por la secretaría. Te notificaremos cuando tus documentos sean aprobados.</small>
                                            </div>
                                        )}

                                        {/* Estado rechazado */}
                                        {hijo.estado_tramite === 'Rechazado' && (
                                            <div className="alert alert-danger py-2 mb-2">
                                                <small>❌ Tu solicitud fue rechazada. Contáctate con la secretaría para más información.</small>
                                            </div>
                                        )}

                                        {/* Apto para pago — indicar que vaya a Pagar Matrícula */}
                                        {hijo.estado_tramite === 'Apto para Pago' && (
                                            <div className="alert alert-primary py-2 mb-2">
                                                <small>✅ <strong>¡Documentos aprobados!</strong> Dirígete al apartado de <strong>"Pagar Matrícula"</strong> en el menú lateral para realizar el pago.</small>
                                            </div>
                                        )}

                                        {/* Botones de notas/horario (solo si está matriculado) */}
                                        {matriculaAprobada && (
                                            <>
                                                <div className="d-flex gap-2">
                                                    <button
                                                        className="btn btn-outline-primary w-50"
                                                        disabled={!alumnoActivo}
                                                        onClick={() => navigate(`/notas-hijo/${hijo.id_usuario_alumno}`)}
                                                    >
                                                        📊 Ver Notas
                                                    </button>
                                                    <button
                                                        className="btn btn-outline-info w-50"
                                                        disabled={!alumnoActivo}
                                                        onClick={() => navigate(`/horario-hijo/${hijo.id_usuario_alumno}`)}
                                                    >
                                                        📅 Ver Horario
                                                    </button>
                                                </div>
                                                {!alumnoActivo && (
                                                    <small className="text-danger d-block mt-2">
                                                        * El alumno está aprobado pero aún no activo en el sistema. Contacte a soporte.
                                                    </small>
                                                )}
                                            </>
                                        )}

                                        {!matriculaAprobada && hijo.estado_tramite !== 'Apto para Pago' && hijo.estado_tramite !== 'Rechazado' && (
                                            <small className="text-muted d-block mt-2 fst-italic">
                                                * Las opciones de notas y horario se habilitarán cuando se complete el proceso de matrícula.
                                            </small>
                                        )}
                                    </div>
                                </div>
                            </div>
                        );
                    })}
                </div>
            )}
        </div>
    );
}

export default MisHijosPage;
