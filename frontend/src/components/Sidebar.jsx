import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

// ---- Datos de menú por rol ----
const MENU_DIRECTOR = [
    { to: '/dashboard',        icon: '🏠', label: 'Inicio' },
    { to: '/gestion-usuarios', icon: '👥', label: 'Gestión de Usuarios' },
    { to: '/reportes',         icon: '📊', label: 'Reportes Generales' },
    { to: '/gestion-matriculas', icon: '📋', label: 'Supervisar Matrículas' },
    { to: '/gestion-cursos',   icon: '📚', label: 'Crear Cursos' },
    { to: '/horarios',         icon: '📅', label: 'Gestión de Horarios' },
];

const MENU_COORDINADOR = [
    { to: '/dashboard',        icon: '🏠', label: 'Inicio' },
    { to: '/reportes',         icon: '📊', label: 'Reportes Generales' },
    { to: '/gestion-cursos',   icon: '📚', label: 'Crear Cursos' },
    { to: '/horarios',         icon: '📅', label: 'Gestión de Horarios' },
];

const MENU_SECRETARIA = [
    { to: '/dashboard',          icon: '🏠', label: 'Inicio' },
    { to: '/gestion-usuarios',   icon: '👥', label: 'Gestión de Usuarios' }, // <-- COPIA ESTO AQUÍ
    { to: '/gestion-matriculas', icon: '📋', label: 'Supervisión de Matrículas' },
    { to: '/gestion-pagos',      icon: '💳', label: 'Gestionar Pagos' },
];

const MENU_DOCENTE = [
    { to: '/dashboard',       icon: '🏠',  label: 'Inicio' },
    { to: '/mis-cursos',      icon: '📚',  label: 'Mis Cursos' },
    { to: '/mi-horario-docente', icon: '📅', label: 'Mi Horario' },
    { to: '/mi-disponibilidad', icon: '⏱️', label: 'Horario Disponible' },
];

const MENU_PADRE = [
    { to: '/dashboard',      icon: '🏠',      label: 'Inicio' },
    { to: '/matricula/nuevo',icon: '📝',      label: 'Nueva Matrícula' },
    { to: '/mis-hijos',      icon: '👨‍👩‍👧‍👦', label: 'Mis Hijos' },
    { to: '/gestion-pagos',  icon: '💳',      label: 'Pagar Matrícula' },
];

const MENU_ALUMNO = [
    { to: '/dashboard',  icon: '🏠', label: 'Inicio' },
    { to: '/mis-notas',  icon: '📊', label: 'Mis Notas' },
    { to: '/mi-horario', icon: '📅', label: 'Mi Horario' },
];

// ---- Colores de acento por rol ----
const ROL_ACCENT = {
    Director:    '#00b4d8',
    Coordinador: '#52b788',
    Secretaria:  '#f4a261',
    Docente:     '#a8dadc',
    Profesor:    '#a8dadc',
    Padre:       '#ffd166',
    Alumno:      '#c77dff',
};

function Sidebar() {
    const { user, logout } = useAuth();
    const navigate  = useNavigate();
    const location  = useLocation();

    const handleLogout = () => { logout(); navigate('/'); };

    if (!user) return null;

    const rol = user.nombre_rol || 'Alumno';
    const id_rol = user.id_rol;
    const accent = ROL_ACCENT[rol] || '#90e0ef';

    // Elegir menú según rol
    let menu = MENU_ALUMNO;
    if (rol === 'Director'    || id_rol === 1) menu = MENU_DIRECTOR;
    else if (rol === 'Coordinador' || id_rol === 6) menu = MENU_COORDINADOR;
    else if (rol === 'Secretaria'  || id_rol === 2) menu = MENU_SECRETARIA;
    else if (rol === 'Docente' || rol === 'Profesor' || id_rol === 3) menu = MENU_DOCENTE;
    else if (rol === 'Padre'       || id_rol === 4) menu = MENU_PADRE;

    const isActive = (path) => location.pathname === path || location.pathname.startsWith(path + '/');

    return (
        <div
            style={{
                width: '260px',
                minWidth: '260px',
                minHeight: '100vh',
                background: 'linear-gradient(180deg, #03045e 0%, #023e8a 100%)',
                display: 'flex',
                flexDirection: 'column',
                boxShadow: '4px 0 20px rgba(0,0,0,0.25)',
                fontFamily: 'Inter, system-ui, sans-serif',
            }}
        >
            {/* ──── CABECERA DEL SIDEBAR ──── */}
            <div style={{ padding: '24px 20px 16px' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '14px' }}>
                    <div style={{
                        width: '40px', height: '40px', borderRadius: '10px',
                        background: 'rgba(255,255,255,0.15)',
                        display: 'flex', alignItems: 'center', justifyContent: 'center',
                        fontSize: '1.3rem',
                    }}>🏫</div>
                    <div>
                        <div style={{ color: '#fff', fontWeight: 800, fontSize: '0.95rem', lineHeight: 1.2 }}>
                            Intranet C.V.
                        </div>
                        <div style={{ color: '#90e0ef', fontSize: '0.72rem' }}>
                            César Vallejo
                        </div>
                    </div>
                </div>

                {/* Perfil mini */}
                <div style={{
                    background: 'rgba(255,255,255,0.08)',
                    borderRadius: '12px',
                    padding: '12px 14px',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '10px',
                }}>
                    <div style={{
                        width: '36px', height: '36px', borderRadius: '50%',
                        background: accent,
                        display: 'flex', alignItems: 'center', justifyContent: 'center',
                        color: '#03045e', fontWeight: 800, fontSize: '1rem',
                        flexShrink: 0,
                    }}>
                        {(user.nombres || user.correo || '?').charAt(0).toUpperCase()}
                    </div>
                    <div style={{ minWidth: 0 }}>
                        <div style={{
                            color: '#fff', fontWeight: 600, fontSize: '0.83rem',
                            whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis',
                        }}>
                            {user.nombres} {user.apellidos}
                        </div>
                        <span style={{
                            background: accent + '30',
                            color: accent,
                            borderRadius: '20px',
                            padding: '1px 8px',
                            fontSize: '0.68rem',
                            fontWeight: 700,
                            border: `1px solid ${accent}50`,
                        }}>
                            {rol}
                        </span>
                    </div>
                </div>
            </div>

            {/* ──── DIVIDER ──── */}
            <div style={{ height: '1px', background: 'rgba(255,255,255,0.1)', margin: '0 20px' }} />

            {/* ──── MENÚ DINÁMICO ──── */}
            <nav style={{ flex: 1, padding: '12px 12px 0', overflowY: 'auto' }}>
                <p style={{
                    color: 'rgba(255,255,255,0.35)',
                    fontSize: '0.65rem',
                    fontWeight: 700,
                    textTransform: 'uppercase',
                    letterSpacing: '0.1em',
                    padding: '8px 8px 4px',
                    margin: 0,
                }}>
                    Menú principal
                </p>

                {menu.map(({ to, icon, label }) => {
                    const active = isActive(to) && to !== '/dashboard'
                        ? true
                        : location.pathname === to;

                    return (
                        <Link
                            key={to}
                            to={to}
                            style={{
                                display: 'flex',
                                alignItems: 'center',
                                gap: '10px',
                                padding: '10px 12px',
                                borderRadius: '10px',
                                marginBottom: '4px',
                                textDecoration: 'none',
                                color: active ? '#fff' : 'rgba(255,255,255,0.7)',
                                background: active
                                    ? `linear-gradient(135deg, ${accent}30, ${accent}15)`
                                    : 'transparent',
                                borderLeft: active
                                    ? `3px solid ${accent}`
                                    : '3px solid transparent',
                                fontWeight: active ? 700 : 400,
                                fontSize: '0.88rem',
                                transition: 'all 0.15s',
                            }}
                            onMouseEnter={e => {
                                if (!active) {
                                    e.currentTarget.style.background = 'rgba(255,255,255,0.08)';
                                    e.currentTarget.style.color = '#fff';
                                }
                            }}
                            onMouseLeave={e => {
                                if (!active) {
                                    e.currentTarget.style.background = 'transparent';
                                    e.currentTarget.style.color = 'rgba(255,255,255,0.7)';
                                }
                            }}
                        >
                            <span style={{ fontSize: '1.05rem', flexShrink: 0 }}>{icon}</span>
                            <span style={{ flex: 1 }}>{label}</span>
                            {active && (
                                <span style={{ fontSize: '0.6rem', color: accent }}>●</span>
                            )}
                        </Link>
                    );
                })}
            </nav>

            {/* ──── BOTÓN LOGOUT ──── */}
            <div style={{ padding: '16px 12px 24px' }}>
                <div style={{ height: '1px', background: 'rgba(255,255,255,0.1)', marginBottom: '14px' }} />
                <button
                    onClick={handleLogout}
                    style={{
                        width: '100%',
                        padding: '10px',
                        background: 'rgba(230,57,70,0.15)',
                        border: '1px solid rgba(230,57,70,0.4)',
                        borderRadius: '10px',
                        color: '#f4a4ab',
                        fontWeight: 700,
                        fontSize: '0.88rem',
                        cursor: 'pointer',
                        transition: 'all 0.15s',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        gap: '8px',
                    }}
                    onMouseEnter={e => {
                        e.currentTarget.style.background = 'rgba(230,57,70,0.3)';
                        e.currentTarget.style.color = '#fff';
                    }}
                    onMouseLeave={e => {
                        e.currentTarget.style.background = 'rgba(230,57,70,0.15)';
                        e.currentTarget.style.color = '#f4a4ab';
                    }}
                >
                    🚪 Cerrar Sesión
                </button>
            </div>
        </div>
    );
}

export default Sidebar;
