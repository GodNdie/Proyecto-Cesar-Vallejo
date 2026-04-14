import { useAuth } from '../context/AuthContext';
import NotificationBell from './NotificationBell';

function Header() {
    const { user } = useAuth();

    return (
        <header
            className="border-bottom shadow-sm"
            style={{
                backgroundColor: 'white',
                padding: '0 0',
                position: 'sticky',
                top: 0,
                zIndex: 100,
            }}
        >
            <div
                className="container-fluid d-flex align-items-center justify-content-between"
                style={{ minHeight: '64px', padding: '0 24px' }}
            >
                {/* ── Lado Izquierdo: Nombre del Colegio ── */}
                <div className="d-flex align-items-center gap-2">
                    <div style={{
                        width: '36px', height: '36px', borderRadius: '10px',
                        background: 'linear-gradient(135deg, #03045e, #0077b6)',
                        display: 'flex', alignItems: 'center', justifyContent: 'center',
                        fontSize: '1.1rem',
                    }}>🎓</div>
                    <h5 className="my-0 fw-bold" style={{ color: '#03045e', fontSize: '1rem' }}>
                        I.E.P. César Vallejo
                    </h5>
                </div>

                {/* ── Lado Derecho: Campanita + Info del Usuario ── */}
                <div className="d-flex align-items-center gap-3">

                    {/* 🔔 CAMPANITA DE NOTIFICACIONES */}
                    <NotificationBell />

                    {/* Separador visual */}
                    <div style={{ width: '1px', height: '32px', background: '#e9ecef' }} />

                    {/* Info del usuario */}
                    <div className="text-end d-none d-sm-block">
                        <div className="fw-bold" style={{ color: '#03045e', fontSize: '0.9rem', lineHeight: 1.2 }}>
                            {user.nombres} {user.apellidos}
                        </div>
                        <span
                            className="badge"
                            style={{
                                background: 'linear-gradient(135deg, #0077b6, #00b4d8)',
                                color: '#fff',
                                fontSize: '0.7rem',
                                fontWeight: 600,
                            }}
                        >
                            {user.nombre_rol}
                        </span>
                    </div>

                    {/* Avatar circular */}
                    <div
                        style={{
                            width: '38px', height: '38px', borderRadius: '50%',
                            background: 'linear-gradient(135deg, #03045e, #0077b6)',
                            display: 'flex', alignItems: 'center', justifyContent: 'center',
                            color: '#fff', fontWeight: 700, fontSize: '1rem',
                            flexShrink: 0,
                            boxShadow: '0 2px 8px rgba(3,4,94,0.25)',
                        }}
                        title={`${user.nombres} ${user.apellidos}`}
                    >
                        {(user.nombres || user.correo).charAt(0).toUpperCase()}
                    </div>
                </div>
            </div>
        </header>
    );
}

export default Header;