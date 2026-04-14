import { useState, useEffect } from 'react';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';

const DIAS_ORDEN = ['Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes'];

const DIA_COLORES = {
    'Lunes':     { bg: '#e3f2fd', color: '#1565c0', header: '#1976d2' },
    'Martes':    { bg: '#f3e5f5', color: '#6a1b9a', header: '#7b1fa2' },
    'Miércoles': { bg: '#e8f5e9', color: '#2e7d32', header: '#388e3c' },
    'Jueves':    { bg: '#fff3e0', color: '#e65100', header: '#f57c00' },
    'Viernes':   { bg: '#fce4ec', color: '#880e4f', header: '#c2185b' },
};

function MiHorarioDocentePage() {
    const { user } = useAuth();
    const [horario, setHorario] = useState([]);
    const [apellidos, setApellidos] = useState('');
    const [cargando, setCargando] = useState(true);
    const [error, setError] = useState('');
    const [vista, setVista] = useState('semanal'); // 'semanal' | 'lista'

    useEffect(() => {
        if (!user?.id_usuario) return;
        setCargando(true);
        axios.get(`http://localhost:3000/api/docente/${user.id_usuario}/horario`)
            .then(({ data }) => {
                setHorario(data.horario || []);
                setApellidos(data.apellidos || '');
            })
            .catch(() => setError('No se pudo cargar el horario. Verifica que el servidor esté activo.'))
            .finally(() => setCargando(false));
    }, [user]);

    // Agrupar por día
    const horarioPorDia = DIAS_ORDEN.reduce((acc, dia) => {
        acc[dia] = horario.filter(h => h.dia === dia)
            .sort((a, b) => a.hora_inicio.localeCompare(b.hora_inicio));
        return acc;
    }, {});

    const totalClases = horario.length;
    const diasActivos = DIAS_ORDEN.filter(d => horarioPorDia[d].length > 0).length;

    // Extraer todas las horas únicas ordenadas para la grilla
    const horasUnicas = [...new Set(horario.map(h => h.hora_inicio))]
        .sort((a, b) => a.localeCompare(b));

    if (cargando) return (
        <div className="d-flex justify-content-center align-items-center" style={{ minHeight: '300px' }}>
            <div>
                <div className="spinner-border text-primary" />
                <p className="mt-2 text-muted text-center">Cargando horario...</p>
            </div>
        </div>
    );

    return (
        <div>
            {/* Cabecera */}
            <div style={{
                background: 'linear-gradient(135deg, #03045e, #0077b6)',
                borderRadius: '20px',
                padding: '24px 28px',
                marginBottom: '24px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                flexWrap: 'wrap',
                gap: '16px',
            }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '14px' }}>
                    <div style={{
                        width: '52px', height: '52px', borderRadius: '14px',
                        background: 'rgba(255,255,255,0.15)',
                        display: 'flex', alignItems: 'center', justifyContent: 'center',
                        fontSize: '1.6rem',
                    }}>📅</div>
                    <div>
                        <h4 style={{ margin: 0, color: '#fff', fontWeight: 800 }}>Mi Horario</h4>
                        <p style={{ margin: 0, color: '#90e0ef', fontSize: '0.88rem' }}>
                            Docente: {user?.nombres} {apellidos} — Año Escolar 2026
                        </p>
                    </div>
                </div>

                {/* Estadísticas rápidas */}
                <div style={{ display: 'flex', gap: '16px' }}>
                    {[
                        { label: 'Clases / semana', valor: totalClases },
                        { label: 'Días activos',    valor: diasActivos },
                    ].map(({ label, valor }) => (
                        <div key={label} style={{
                            background: 'rgba(255,255,255,0.12)',
                            borderRadius: '12px',
                            padding: '12px 20px',
                            textAlign: 'center',
                        }}>
                            <div style={{ color: '#fff', fontWeight: 800, fontSize: '1.4rem' }}>{valor}</div>
                            <div style={{ color: '#caf0f8', fontSize: '0.72rem' }}>{label}</div>
                        </div>
                    ))}
                </div>
            </div>

            {/* Error */}
            {error && (
                <div className="alert alert-danger">{error}</div>
            )}

            {/* Sin horario */}
            {!error && horario.length === 0 && (
                <div style={{
                    background: '#fff',
                    borderRadius: '16px',
                    padding: '48px',
                    textAlign: 'center',
                    boxShadow: '0 2px 16px rgba(0,0,0,0.07)',
                }}>
                    <div style={{ fontSize: '3rem', marginBottom: '16px' }}>📭</div>
                    <h5 style={{ color: '#495057' }}>No hay horario asignado aún</h5>
                    <p style={{ color: '#6c757d', margin: 0 }}>
                        El Director/Coordinador aún no ha cargado tu horario en el sistema.
                        <br />Tu nombre en el sistema: <strong>{apellidos || '(no encontrado)'}</strong>
                    </p>
                </div>
            )}

            {/* Controles de vista */}
            {horario.length > 0 && (
                <>
                    <div className="d-flex gap-2 mb-3">
                        <button
                            className={`btn btn-sm ${vista === 'semanal' ? 'btn-primary' : 'btn-outline-primary'}`}
                            onClick={() => setVista('semanal')}
                        >
                            📅 Vista Semanal
                        </button>
                        <button
                            className={`btn btn-sm ${vista === 'lista' ? 'btn-primary' : 'btn-outline-primary'}`}
                            onClick={() => setVista('lista')}
                        >
                            📋 Vista Lista
                        </button>
                    </div>

                    {/* ── VISTA SEMANAL (columnas por día) ── */}
                    {vista === 'semanal' && (
                        <div style={{
                            background: '#fff',
                            borderRadius: '16px',
                            overflow: 'hidden',
                            boxShadow: '0 2px 16px rgba(0,0,0,0.07)',
                        }}>
                            <div style={{ display: 'grid', gridTemplateColumns: `80px repeat(5, 1fr)`, overflowX: 'auto' }}>
                                {/* Cabecera de días */}
                                <div style={{ background: '#f8f9fa', padding: '12px', borderRight: '1px solid #e9ecef', borderBottom: '1px solid #e9ecef' }} />
                                {DIAS_ORDEN.map(dia => (
                                    <div key={dia} style={{
                                        background: DIA_COLORES[dia]?.header || '#0077b6',
                                        color: '#fff',
                                        padding: '12px 8px',
                                        textAlign: 'center',
                                        fontWeight: 700,
                                        fontSize: '0.85rem',
                                        borderRight: '1px solid rgba(255,255,255,0.2)',
                                        borderBottom: '1px solid #e9ecef',
                                    }}>
                                        {dia}
                                        <div style={{ fontSize: '0.7rem', fontWeight: 400, opacity: 0.8 }}>
                                            {horarioPorDia[dia].length} clase{horarioPorDia[dia].length !== 1 ? 's' : ''}
                                        </div>
                                    </div>
                                ))}

                                {/* Filas por hora */}
                                {horasUnicas.map(hora => (
                                    <>
                                        <div key={`h-${hora}`} style={{
                                            background: '#f8f9fa',
                                            padding: '10px 6px',
                                            textAlign: 'center',
                                            fontSize: '0.75rem',
                                            color: '#495057',
                                            fontWeight: 600,
                                            borderRight: '1px solid #e9ecef',
                                            borderBottom: '1px solid #e9ecef',
                                        }}>
                                            {hora}
                                        </div>
                                        {DIAS_ORDEN.map(dia => {
                                            const clase = horarioPorDia[dia].find(h => h.hora_inicio === hora);
                                            const col = DIA_COLORES[dia];
                                            return (
                                                <div key={`${dia}-${hora}`} style={{
                                                    padding: '8px',
                                                    borderRight: '1px solid #e9ecef',
                                                    borderBottom: '1px solid #e9ecef',
                                                    background: clase ? col?.bg : 'transparent',
                                                    minHeight: '64px',
                                                }}>
                                                    {clase && (
                                                        <div style={{
                                                            background: col?.color,
                                                            color: '#fff',
                                                            borderRadius: '8px',
                                                            padding: '6px 8px',
                                                            fontSize: '0.75rem',
                                                            lineHeight: 1.3,
                                                        }}>
                                                            <div style={{ fontWeight: 700, marginBottom: '2px' }}>
                                                                {clase.curso_docente?.split(' - ')[0] || clase.curso_docente}
                                                            </div>
                                                            <div style={{ opacity: 0.85, fontSize: '0.68rem' }}>
                                                                {clase.hora_inicio} – {clase.hora_fin}
                                                            </div>
                                                            <div style={{ opacity: 0.7, fontSize: '0.65rem' }}>
                                                                {clase.grado} {clase.seccion}
                                                            </div>
                                                        </div>
                                                    )}
                                                </div>
                                            );
                                        })}
                                    </>
                                ))}
                            </div>
                        </div>
                    )}

                    {/* ── VISTA LISTA ── */}
                    {vista === 'lista' && (
                        <div className="row g-3">
                            {DIAS_ORDEN.filter(d => horarioPorDia[d].length > 0).map(dia => {
                                const col = DIA_COLORES[dia];
                                return (
                                    <div key={dia} className="col-md-6 col-lg-4">
                                        <div style={{
                                            background: '#fff',
                                            borderRadius: '16px',
                                            overflow: 'hidden',
                                            boxShadow: '0 2px 12px rgba(0,0,0,0.07)',
                                        }}>
                                            <div style={{
                                                background: col?.header,
                                                padding: '12px 16px',
                                                color: '#fff',
                                                fontWeight: 700,
                                            }}>
                                                {dia} · {horarioPorDia[dia].length} clase{horarioPorDia[dia].length !== 1 ? 's' : ''}
                                            </div>
                                            <div style={{ padding: '12px' }}>
                                                {horarioPorDia[dia].map((clase, i) => (
                                                    <div key={i} style={{
                                                        background: col?.bg,
                                                        borderRadius: '10px',
                                                        padding: '10px 14px',
                                                        marginBottom: i < horarioPorDia[dia].length - 1 ? '8px' : 0,
                                                        borderLeft: `3px solid ${col?.color}`,
                                                    }}>
                                                        <div style={{ fontWeight: 700, color: col?.color, fontSize: '0.88rem' }}>
                                                            {clase.curso_docente}
                                                        </div>
                                                        <div style={{ color: '#495057', fontSize: '0.78rem', marginTop: '3px' }}>
                                                            ⏰ {clase.hora_inicio} – {clase.hora_fin}
                                                            &nbsp;·&nbsp; {clase.grado} Sec. {clase.seccion}
                                                        </div>
                                                    </div>
                                                ))}
                                            </div>
                                        </div>
                                    </div>
                                );
                            })}
                        </div>
                    )}
                </>
            )}
        </div>
    );
}

export default MiHorarioDocentePage;
