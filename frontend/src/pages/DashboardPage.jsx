import { useEffect, useState } from 'react';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';

// ──────────────────────────────────────
// Tarjeta de KPI reutilizable
// ──────────────────────────────────────
function KpiCard({ icon, label, valor, color, bg, onClick }) {
    return (
        <div
            onClick={onClick}
            style={{
                background: bg,
                borderRadius: '16px',
                padding: '20px',
                border: `1px solid ${color}30`,
                cursor: onClick ? 'pointer' : 'default',
                transition: 'transform 0.15s, box-shadow 0.15s',
                boxShadow: '0 2px 12px rgba(0,0,0,0.06)',
            }}
            onMouseEnter={e => { if (onClick) { e.currentTarget.style.transform = 'translateY(-2px)'; e.currentTarget.style.boxShadow = '0 6px 20px rgba(0,0,0,0.12)'; }}}
            onMouseLeave={e => { e.currentTarget.style.transform = 'none'; e.currentTarget.style.boxShadow = '0 2px 12px rgba(0,0,0,0.06)'; }}
        >
            <div style={{ fontSize: '1.8rem', marginBottom: '8px' }}>{icon}</div>
            <div style={{ fontSize: '1.6rem', fontWeight: 800, color, lineHeight: 1.1 }}>{valor ?? '—'}</div>
            <div style={{ fontSize: '0.82rem', color: '#6c757d', marginTop: '4px' }}>{label}</div>
        </div>
    );
}

// ──────────────────────────────────────
// Tarjeta de acceso rápido
// ──────────────────────────────────────
function AccesoRapido({ icon, label, to, color }) {
    const navigate = useNavigate();
    return (
        <div
            onClick={() => navigate(to)}
            style={{
                background: '#fff',
                borderRadius: '14px',
                padding: '18px 16px',
                cursor: 'pointer',
                textAlign: 'center',
                border: `1px solid ${color}30`,
                transition: 'all 0.15s',
                boxShadow: '0 2px 10px rgba(0,0,0,0.06)',
            }}
            onMouseEnter={e => {
                e.currentTarget.style.background = color + '15';
                e.currentTarget.style.borderColor = color;
                e.currentTarget.style.transform = 'translateY(-3px)';
            }}
            onMouseLeave={e => {
                e.currentTarget.style.background = '#fff';
                e.currentTarget.style.borderColor = color + '30';
                e.currentTarget.style.transform = 'none';
            }}
        >
            <div style={{ fontSize: '1.8rem', marginBottom: '8px' }}>{icon}</div>
            <div style={{ fontSize: '0.82rem', fontWeight: 600, color: '#343a40' }}>{label}</div>
        </div>
    );
}

// ──────────────────────────────────────
// Banners de bienvenida por rol
// ──────────────────────────────────────
const BIENVENIDA_ROL = {
    Director:    { emoji: '👔', titulo: 'Panel del Director',    subtitulo: 'Control total del sistema académico.' },
    Coordinador: { emoji: '📐', titulo: 'Panel del Coordinador', subtitulo: 'Gestiona cursos y horarios del colegio.' },
    Secretaria:  { emoji: '📂', titulo: 'Panel de Secretaría',   subtitulo: 'Supervisa matrículas y pagos.' },
    Docente:     { emoji: '📖', titulo: 'Panel del Docente',     subtitulo: 'Administra tus cursos y notas.' },
    Profesor:    { emoji: '📖', titulo: 'Panel del Docente',     subtitulo: 'Administra tus cursos y notas.' },
    Padre:       { emoji: '👨‍👩‍👧', titulo: 'Portal de Padres',   subtitulo: 'Sigue el progreso de tus hijos.' },
    Alumno:      { emoji: '🎒', titulo: 'Portal del Estudiante', subtitulo: 'Consulta tus notas y horarios.' },
};

const ACCESOS_RAPIDOS = {
    Director: [
        { icon: '👥', label: 'Gestión Usuarios',    to: '/gestion-usuarios',   color: '#0077b6' },
        { icon: '📋', label: 'Matrículas',          to: '/gestion-matriculas', color: '#2d6a4f' },
        { icon: '📊', label: 'Reportes',            to: '/reportes',           color: '#6f42c1' },
        { icon: '📅', label: 'Horarios',            to: '/horarios',           color: '#e76f51' },
    ],
    Coordinador: [
        { icon: '📊', label: 'Reportes',    to: '/reportes',       color: '#6f42c1' },
        { icon: '📚', label: 'Cursos',      to: '/gestion-cursos', color: '#2d6a4f' },
        { icon: '📅', label: 'Horarios',    to: '/horarios',       color: '#e76f51' },
    ],
    Secretaria: [
        { icon: '📋', label: 'Matrículas', to: '/gestion-matriculas', color: '#0077b6' },
        { icon: '💳', label: 'Pagos',      to: '/gestion-pagos',      color: '#2d6a4f' },
    ],
    Docente: [
        { icon: '📚', label: 'Mis Cursos',  to: '/mis-cursos',         color: '#0077b6' },
        { icon: '📅', label: 'Mi Horario',  to: '/mi-horario-docente', color: '#e76f51' },
    ],
    Padre: [
        { icon: '📝', label: 'Nueva Matrícula', to: '/matricula/nuevo', color: '#2d6a4f' },
        { icon: '👦', label: 'Mis Hijos',       to: '/mis-hijos',       color: '#0077b6' },
        { icon: '💳', label: 'Pagar',           to: '/gestion-pagos',   color: '#e76f51' },
    ],
    Alumno: [
        { icon: '📊', label: 'Mis Notas',   to: '/mis-notas',  color: '#0077b6' },
        { icon: '📅', label: 'Mi Horario',  to: '/mi-horario', color: '#e76f51' },
    ],
};

// ──────────────────────────────────────
// COMPONENTE PRINCIPAL
// ──────────────────────────────────────
function DashboardPage() {
    const { user } = useAuth();
    const [resumen, setResumen] = useState(null);
    const rol = user?.nombre_rol || 'Alumno';
    const bienvenida = BIENVENIDA_ROL[rol] || BIENVENIDA_ROL['Alumno'];
    const accesos = ACCESOS_RAPIDOS[rol] || ACCESOS_RAPIDOS['Alumno'];

    const esAdmin = ['Director', 'Coordinador', 'Secretaria'].includes(rol);

    useEffect(() => {
        if (esAdmin) {
            axios.get('http://localhost:3000/api/reportes/resumen')
                .then(({ data }) => setResumen(data))
                .catch(() => {});
        }
    }, [esAdmin]);

    const fecha = new Date().toLocaleDateString('es-PE', {
        weekday: 'long', year: 'numeric', month: 'long', day: 'numeric',
    });

    return (
        <div>
            {/* ──── BANNER DE BIENVENIDA ──── */}
            <div style={{
                background: 'linear-gradient(135deg, #03045e 0%, #0077b6 60%, #00b4d8 100%)',
                borderRadius: '20px',
                padding: '28px 32px',
                marginBottom: '28px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                boxShadow: '0 8px 32px rgba(3,4,94,0.25)',
                position: 'relative',
                overflow: 'hidden',
            }}>
                {/* Decoración de fondo */}
                <div style={{
                    position: 'absolute', right: '-30px', top: '-30px',
                    width: '200px', height: '200px', borderRadius: '50%',
                    background: 'rgba(255,255,255,0.05)',
                }} />
                <div style={{
                    position: 'absolute', right: '60px', bottom: '-60px',
                    width: '160px', height: '160px', borderRadius: '50%',
                    background: 'rgba(255,255,255,0.04)',
                }} />

                <div style={{ position: 'relative', zIndex: 1 }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '14px', marginBottom: '8px' }}>
                        <span style={{ fontSize: '2.5rem' }}>{bienvenida.emoji}</span>
                        <div>
                            <h3 style={{ margin: 0, color: '#fff', fontWeight: 800, fontSize: '1.4rem' }}>
                                ¡Bienvenido, {user?.nombres}!
                            </h3>
                            <p style={{ margin: 0, color: '#90e0ef', fontSize: '0.9rem' }}>
                                {bienvenida.titulo} — {bienvenida.subtitulo}
                            </p>
                        </div>
                    </div>
                    <div style={{
                        background: 'rgba(255,255,255,0.12)',
                        borderRadius: '8px',
                        padding: '6px 14px',
                        display: 'inline-block',
                        color: '#caf0f8',
                        fontSize: '0.8rem',
                        textTransform: 'capitalize',
                    }}>
                        📅 {fecha}
                    </div>
                </div>

                <div style={{
                    background: 'rgba(255,255,255,0.12)',
                    borderRadius: '16px',
                    padding: '16px 24px',
                    textAlign: 'center',
                    position: 'relative', zIndex: 1,
                    display: window.innerWidth < 600 ? 'none' : 'block',
                }}>
                    <div style={{ fontSize: '2rem', fontWeight: 800, color: '#fff' }}>
                        I.E.P.
                    </div>
                    <div style={{ color: '#90e0ef', fontSize: '0.7rem', letterSpacing: '0.1em' }}>
                        CÉSAR VALLEJO
                    </div>
                </div>
            </div>

            {/* ──── KPIs (solo para roles admin) ──── */}
            {esAdmin && (
                <div className="row g-3 mb-4">
                    {[
                        { icon: '🎓', label: 'Alumnos Matriculados', valor: resumen?.matriculados, color: '#0077b6', bg: '#e3f2fd' },
                        { icon: '⏳', label: 'Solicitudes Pendientes', valor: resumen?.pendientes,   color: '#e65100', bg: '#fff3e0' },
                        { icon: '✅', label: 'Notas Aprobadas',        valor: resumen?.aprobados,    color: '#2d6a4f', bg: '#d8f3dc' },
                        { icon: '❌', label: 'Notas Desaprobadas',     valor: resumen?.desaprobados, color: '#c62828', bg: '#fce4ec' },
                    ].map(kpi => (
                        <div key={kpi.label} className="col-6 col-md-3">
                            <KpiCard {...kpi} />
                        </div>
                    ))}
                </div>
            )}

            {/* ──── ACCESOS RÁPIDOS ──── */}
            <div style={{
                background: '#fff',
                borderRadius: '16px',
                padding: '20px 24px',
                boxShadow: '0 2px 16px rgba(0,0,0,0.07)',
            }}>
                <h6 style={{ fontWeight: 700, color: '#03045e', marginBottom: '16px' }}>
                    ⚡ Accesos Rápidos
                </h6>
                <div className="row g-3">
                    {accesos.map(a => (
                        <div key={a.to} className="col-6 col-md-3">
                            <AccesoRapido {...a} />
                        </div>
                    ))}
                </div>
            </div>

            {/* ──── INFO ROL (para Alumnos y Padres) ──── */}
            {['Alumno', 'Padre'].includes(rol) && (
                <div style={{
                    marginTop: '24px',
                    background: 'linear-gradient(135deg, #caf0f8, #e0f7ff)',
                    borderRadius: '16px',
                    padding: '20px 24px',
                    border: '1px solid #90e0ef',
                    display: 'flex',
                    gap: '16px',
                    alignItems: 'center',
                }}>
                    <div style={{ fontSize: '2rem' }}>💡</div>
                    <div>
                        <div style={{ fontWeight: 700, color: '#023e8a', marginBottom: '4px' }}>
                            Tip del sistema
                        </div>
                        <div style={{ color: '#0077b6', fontSize: '0.88rem' }}>
                            {rol === 'Padre'
                                ? 'Recuerda que debes pagar la matrícula después de que sea aprobada por la Secretaria. Ve a "Pagar Matrícula" para continuar.'
                                : 'Consulta tus notas y horarios desde el menú de la izquierda. Si tienes dudas, contacta a tu docente o a la Secretaría.'}
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}

export default DashboardPage;