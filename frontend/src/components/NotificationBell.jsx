import { useState, useEffect, useRef, useCallback } from 'react';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';

const TIPO_ICONO = {
    matricula: '📋',
    pago: '💳',
    alerta: '⚠️',
    info: 'ℹ️',
};

const TIPO_COLOR = {
    matricula: '#0077b6',
    pago: '#2d6a4f',
    alerta: '#e76f51',
    info: '#6c757d',
};

function NotificationBell() {
    const { user } = useAuth();
    const [notificaciones, setNotificaciones] = useState([]);
    const [open, setOpen] = useState(false);
    const dropdownRef = useRef(null);

    const noLeidas = notificaciones.filter(n => !n.leido).length;

    const fetchNotificaciones = useCallback(async () => {
        try {
            const { data } = await axios.get('http://localhost:3000/api/notificaciones');
            setNotificaciones(data);
        } catch {
            // silencioso — no mostrar error si el token falla
        }
    }, []);

    // Polling cada 30 segundos
    useEffect(() => {
        if (!user) return;
        fetchNotificaciones();
        const interval = setInterval(fetchNotificaciones, 30000);
        return () => clearInterval(interval);
    }, [user, fetchNotificaciones]);

    // Cerrar al click fuera
    useEffect(() => {
        const handler = (e) => {
            if (dropdownRef.current && !dropdownRef.current.contains(e.target)) {
                setOpen(false);
            }
        };
        document.addEventListener('mousedown', handler);
        return () => document.removeEventListener('mousedown', handler);
    }, []);

    const marcarLeida = async (id) => {
        try {
            await axios.put(`http://localhost:3000/api/notificaciones/${id}/leer`);
            setNotificaciones(prev =>
                prev.map(n => n.id === id ? { ...n, leido: 1 } : n)
            );
        } catch { /* silencioso */ }
    };

    const marcarTodasLeidas = async () => {
        try {
            await axios.put('http://localhost:3000/api/notificaciones/leer-todas');
            setNotificaciones(prev => prev.map(n => ({ ...n, leido: 1 })));
        } catch { /* silencioso */ }
    };

    const formatFecha = (fecha) => {
        const d = new Date(fecha);
        const ahora = new Date();
        const diffMin = Math.floor((ahora - d) / 60000);
        if (diffMin < 1) return 'Ahora mismo';
        if (diffMin < 60) return `Hace ${diffMin} min`;
        if (diffMin < 1440) return `Hace ${Math.floor(diffMin / 60)} h`;
        return d.toLocaleDateString('es-PE', { day: '2-digit', month: 'short' });
    };

    if (!user) return null;

    return (
        <div ref={dropdownRef} style={{ position: 'relative' }}>
            {/* ——— BOTÓN CAMPANITA ——— */}
            <button
                id="btn-notificaciones"
                onClick={() => setOpen(p => !p)}
                style={{
                    position: 'relative',
                    background: 'none',
                    border: 'none',
                    cursor: 'pointer',
                    fontSize: '1.5rem',
                    padding: '4px 8px',
                    borderRadius: '50%',
                    transition: 'background 0.2s',
                    lineHeight: 1,
                    color: '#495057',
                }}
                onMouseEnter={e => e.currentTarget.style.background = '#f0f2f5'}
                onMouseLeave={e => e.currentTarget.style.background = 'none'}
                title="Notificaciones"
                aria-label={`${noLeidas} notificaciones sin leer`}
            >
                🔔
                {noLeidas > 0 && (
                    <span style={{
                        position: 'absolute',
                        top: '-2px',
                        right: '-2px',
                        background: '#e63946',
                        color: '#fff',
                        borderRadius: '50%',
                        fontSize: '0.65rem',
                        fontWeight: 700,
                        minWidth: '18px',
                        height: '18px',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        padding: '0 3px',
                        lineHeight: 1,
                        border: '2px solid white',
                        animation: 'notif-pulse 2s infinite',
                    }}>
                        {noLeidas > 9 ? '9+' : noLeidas}
                    </span>
                )}
            </button>

            {/* ——— DROPDOWN PANEL ——— */}
            {open && (
                <div style={{
                    position: 'absolute',
                    top: 'calc(100% + 8px)',
                    right: 0,
                    width: '360px',
                    maxHeight: '480px',
                    background: '#fff',
                    borderRadius: '12px',
                    boxShadow: '0 8px 32px rgba(0,0,0,0.18)',
                    zIndex: 9999,
                    display: 'flex',
                    flexDirection: 'column',
                    overflow: 'hidden',
                    border: '1px solid #e9ecef',
                }}>
                    {/* Header del dropdown */}
                    <div style={{
                        padding: '14px 18px',
                        borderBottom: '1px solid #f0f2f5',
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'center',
                        background: 'linear-gradient(135deg, #03045e 0%, #0077b6 100%)',
                    }}>
                        <div>
                            <h6 style={{ margin: 0, color: '#fff', fontWeight: 700 }}>
                                🔔 Notificaciones
                            </h6>
                            {noLeidas > 0 && (
                                <small style={{ color: '#90e0ef' }}>
                                    {noLeidas} sin leer
                                </small>
                            )}
                        </div>
                        {noLeidas > 0 && (
                            <button
                                onClick={marcarTodasLeidas}
                                style={{
                                    background: 'rgba(255,255,255,0.15)',
                                    border: '1px solid rgba(255,255,255,0.3)',
                                    color: '#fff',
                                    borderRadius: '6px',
                                    padding: '4px 10px',
                                    fontSize: '0.72rem',
                                    cursor: 'pointer',
                                    whiteSpace: 'nowrap',
                                }}
                            >
                                ✓ Leer todas
                            </button>
                        )}
                    </div>

                    {/* Lista */}
                    <div style={{ overflowY: 'auto', flex: 1 }}>
                        {notificaciones.length === 0 ? (
                            <div style={{
                                padding: '40px 20px',
                                textAlign: 'center',
                                color: '#adb5bd',
                            }}>
                                <div style={{ fontSize: '2.5rem', marginBottom: '8px' }}>🔕</div>
                                <p style={{ margin: 0, fontSize: '0.9rem' }}>Sin notificaciones</p>
                            </div>
                        ) : (
                            notificaciones.map(n => (
                                <div
                                    key={n.id}
                                    onClick={() => !n.leido && marcarLeida(n.id)}
                                    style={{
                                        padding: '12px 18px',
                                        borderBottom: '1px solid #f8f9fa',
                                        background: n.leido ? '#fff' : '#f0f7ff',
                                        cursor: n.leido ? 'default' : 'pointer',
                                        display: 'flex',
                                        gap: '12px',
                                        alignItems: 'flex-start',
                                        transition: 'background 0.15s',
                                    }}
                                    onMouseEnter={e => {
                                        if (!n.leido) e.currentTarget.style.background = '#e0f0ff';
                                    }}
                                    onMouseLeave={e => {
                                        e.currentTarget.style.background = n.leido ? '#fff' : '#f0f7ff';
                                    }}
                                >
                                    {/* Icono tipo */}
                                    <div style={{
                                        width: '36px',
                                        height: '36px',
                                        borderRadius: '50%',
                                        background: (TIPO_COLOR[n.tipo] || '#6c757d') + '20',
                                        display: 'flex',
                                        alignItems: 'center',
                                        justifyContent: 'center',
                                        fontSize: '1rem',
                                        flexShrink: 0,
                                    }}>
                                        {TIPO_ICONO[n.tipo] || '🔔'}
                                    </div>

                                    {/* Contenido */}
                                    <div style={{ flex: 1, minWidth: 0 }}>
                                        <p style={{
                                            margin: '0 0 3px',
                                            fontSize: '0.83rem',
                                            color: '#212529',
                                            lineHeight: 1.4,
                                            fontWeight: n.leido ? 400 : 600,
                                        }}>
                                            {n.mensaje}
                                        </p>
                                        <small style={{ color: '#adb5bd', fontSize: '0.72rem' }}>
                                            {formatFecha(n.fecha)}
                                        </small>
                                    </div>

                                    {/* Indicador no leído */}
                                    {!n.leido && (
                                        <div style={{
                                            width: '8px',
                                            height: '8px',
                                            borderRadius: '50%',
                                            background: '#0077b6',
                                            flexShrink: 0,
                                            marginTop: '4px',
                                        }} />
                                    )}
                                </div>
                            ))
                        )}
                    </div>
                </div>
            )}

            {/* Estilos animación pulse */}
            <style>{`
                @keyframes notif-pulse {
                    0%, 100% { transform: scale(1); }
                    50% { transform: scale(1.2); }
                }
            `}</style>
        </div>
    );
}

export default NotificationBell;
