import { useState, useEffect } from 'react';
import axios from 'axios';
import BotonPagoNiubiz from '../components/BotonPagoNiubiz';
import { useAuth } from '../context/AuthContext';

/**
 * GestionPagosPage.jsx
 * ====================
 * Vista para SECRETARIA: tabla completa de pagos con filtros y badges de estado.
 * Vista para PADRE: acceso rápido a pagar su solicitud de matrícula pendiente.
 */
function GestionPagosPage() {
    const { user } = useAuth();
    const esSecretaria = user?.id_rol === 2 || user?.nombre_rol === 'Secretaria';
    const esPadre = user?.id_rol === 4 || user?.nombre_rol === 'Padre';

    return (
        <div>
            <div className="d-flex align-items-center gap-2 mb-4">
                <div style={{
                    width: '46px', height: '46px', borderRadius: '12px',
                    background: 'linear-gradient(135deg, #03045e, #0077b6)',
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                    fontSize: '1.4rem',
                }}>💳</div>
                <div>
                    <h4 style={{ margin: 0, fontWeight: 800, color: '#03045e' }}>
                        {esSecretaria ? 'Gestión de Pagos' : 'Pago de Matrícula'}
                    </h4>
                    <small style={{ color: '#6c757d' }}>
                        {esSecretaria
                            ? 'Supervisa todos los pagos de matrícula recibidos'
                            : 'Realiza el pago de tu solicitud de matrícula'}
                    </small>
                </div>
            </div>

            {esSecretaria && <VistaPagosSecretaria />}
            {esPadre && <VistaPagoPadre user={user} />}
            {!esSecretaria && !esPadre && (
                <div className="alert alert-warning">
                    ⛔ No tienes permiso para ver esta sección.
                </div>
            )}
        </div>
    );
}

// ─────────────────────────────────────────────────────────
//  VISTA SECRETARIA: Tabla de todos los pagos
// ─────────────────────────────────────────────────────────
function VistaPagosSecretaria() {
    const [pagos, setPagos] = useState([]);
    const [filtro, setFiltro] = useState('Todos');
    const [busqueda, setBusqueda] = useState('');
    const [cargando, setCargando] = useState(true);
    const [voucherPago, setVoucherPago] = useState(null);

    const fetchPagos = async () => {
        try {
            const { data } = await axios.get('http://localhost:3000/api/pagos');
            setPagos(data);
        } catch {
            setPagos([]);
        } finally {
            setCargando(false);
        }
    };

    useEffect(() => { fetchPagos(); }, []);

    const pagosFiltrados = pagos.filter(p => {
        const coincideFiltro = filtro === 'Todos' || p.estado_pago === filtro;
        const coincideBusq = !busqueda || (
            `${p.nombre_alumno} ${p.apellido_alumno} ${p.numero_tramite} ${p.dni_alumno}`
                .toLowerCase()
                .includes(busqueda.toLowerCase())
        );
        return coincideFiltro && coincideBusq;
    });

    const totales = {
        todos: pagos.length,
        pagados: pagos.filter(p => p.estado_pago === 'Pagado').length,
        pendientes: pagos.filter(p => p.estado_pago === 'Pendiente').length,
        rechazados: pagos.filter(p => p.estado_pago === 'Rechazado').length,
    };

    const sumaRecaudada = pagos
        .filter(p => p.estado_pago === 'Pagado')
        .reduce((acc, p) => acc + parseFloat(p.monto || 0), 0);

    return (
        <>
            {/* KPIs */}
            <div className="row g-3 mb-4">
                {[
                    { label: 'Total Cobrado', valor: `S/ ${sumaRecaudada.toFixed(2)}`, icon: '💰', color: '#2d6a4f', bg: '#d8f3dc' },
                    { label: 'Pagados', valor: totales.pagados, icon: '✅', color: '#1976d2', bg: '#e3f2fd' },
                    { label: 'Pendientes', valor: totales.pendientes, icon: '⏳', color: '#e65100', bg: '#fff3e0' },
                    { label: 'Rechazados', valor: totales.rechazados, icon: '❌', color: '#c62828', bg: '#fce4ec' },
                ].map(({ label, valor, icon, color, bg }) => (
                    <div key={label} className="col-6 col-md-3">
                        <div style={{
                            background: bg, borderRadius: '12px',
                            padding: '16px', border: `1px solid ${color}30`,
                        }}>
                            <div style={{ fontSize: '1.6rem' }}>{icon}</div>
                            <div style={{ fontSize: '1.4rem', fontWeight: 800, color }}>{valor}</div>
                            <small style={{ color: '#6c757d' }}>{label}</small>
                        </div>
                    </div>
                ))}
            </div>

            {/* Filtros */}
            <div className="d-flex gap-2 mb-3 flex-wrap">
                <input
                    type="text"
                    className="form-control"
                    placeholder="🔍 Buscar alumno, DNI o trámite..."
                    value={busqueda}
                    onChange={e => setBusqueda(e.target.value)}
                    style={{ maxWidth: '300px' }}
                />
                {['Todos', 'Pagado', 'Pendiente', 'Rechazado'].map(f => (
                    <button
                        key={f}
                        className={`btn btn-sm ${filtro === f ? 'btn-primary' : 'btn-outline-secondary'}`}
                        onClick={() => setFiltro(f)}
                    >
                        {f}
                    </button>
                ))}
                <button className="btn btn-sm btn-outline-primary ms-auto" onClick={fetchPagos}>
                    🔄 Actualizar
                </button>
            </div>

            {/* Tabla */}
            <div style={{ background: '#fff', borderRadius: '16px', overflow: 'hidden', boxShadow: '0 2px 16px rgba(0,0,0,0.07)' }}>
                {cargando ? (
                    <div className="text-center py-5">
                        <div className="spinner-border text-primary" />
                        <p className="mt-2 text-muted">Cargando pagos...</p>
                    </div>
                ) : pagosFiltrados.length === 0 ? (
                    <div className="text-center py-5 text-muted">
                        <div style={{ fontSize: '2.5rem' }}>🔍</div>
                        <p>No se encontraron pagos</p>
                    </div>
                ) : (
                    <div style={{ overflowX: 'auto' }}>
                        <table className="table table-hover mb-0">
                            <thead style={{ background: '#03045e', color: '#fff' }}>
                                <tr>
                                    <th style={{ padding: '14px 16px' }}>#</th>
                                    <th>Alumno</th>
                                    <th>DNI</th>
                                    <th>Padre/Tutor</th>
                                    <th>Trámite</th>
                                    <th>Monto</th>
                                    <th>Estado</th>
                                    <th>ID Niubiz</th>
                                    <th>Fecha</th>
                                    <th>Voucher</th>
                                </tr>
                            </thead>
                            <tbody>
                                {pagosFiltrados.map((p, i) => (
                                    <tr key={p.id_pago}>
                                        <td style={{ color: '#6c757d', fontSize: '0.85rem' }}>{i + 1}</td>
                                        <td>
                                            <div style={{ fontWeight: 600, color: '#212529' }}>
                                                {p.apellido_alumno}, {p.nombre_alumno}
                                            </div>
                                        </td>
                                        <td><code style={{ color: '#0077b6' }}>{p.dni_alumno}</code></td>
                                        <td style={{ fontSize: '0.85rem', color: '#495057' }}>
                                            {p.nom_padre} {p.ape_padre}
                                        </td>
                                        <td>
                                            <code style={{ fontSize: '0.78rem', color: '#6f42c1' }}>
                                                {p.numero_tramite}
                                            </code>
                                        </td>
                                        <td style={{ fontWeight: 700, color: '#2d6a4f' }}>
                                            S/ {parseFloat(p.monto).toFixed(2)}
                                        </td>
                                        <td>
                                            <EstadoBadge estado={p.estado_pago} />
                                        </td>
                                        <td>
                                            <code style={{ fontSize: '0.72rem', color: '#868e96' }}>
                                                {p.id_transaccion_niubiz
                                                    ? p.id_transaccion_niubiz.substring(0, 12) + '...'
                                                    : '—'}
                                            </code>
                                        </td>
                                        <td style={{ fontSize: '0.82rem', color: '#6c757d' }}>
                                            {new Date(p.fecha).toLocaleDateString('es-PE', {
                                                day: '2-digit', month: 'short', year: 'numeric'
                                            })}
                                        </td>
                                        <td className="text-center">
                                            {p.estado_pago === 'Pagado' ? (
                                                <button className="btn btn-sm btn-outline-info" onClick={() => setVoucherPago(p)}>
                                                    🎟️ Ver
                                                </button>
                                            ) : (
                                                <span className="text-muted">—</span>
                                            )}
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                )}
            </div>

            {/* Modal de Voucher */}
            {voucherPago && (
                <div style={{
                    position: 'fixed', top: 0, left: 0, right: 0, bottom: 0,
                    background: 'rgba(0,0,0,0.5)', zIndex: 1050,
                    display: 'flex', alignItems: 'center', justifyContent: 'center'
                }}>
                    <div style={{
                        background: '#fff', padding: '30px', borderRadius: '12px',
                        width: '400px', maxWidth: '90%', boxShadow: '0 10px 25px rgba(0,0,0,0.2)'
                    }}>
                        <div className="text-center mb-3">
                            <div style={{ fontSize: '2rem' }}>🏫</div>
                            <h5 className="fw-bold mb-0" style={{ color: '#03045e' }}>C.V. César Vallejo</h5>
                            <small className="text-muted">Comprobante de Pago Electrónico</small>
                        </div>
                        <div style={{ borderTop: '2px dashed #dee2e6', margin: '15px 0' }}></div>
                        <div className="mb-2"><strong>ID Transacción:</strong> <span className="float-end">{voucherPago.id_transaccion_niubiz || 'N/A'}</span></div>
                        <div className="mb-2"><strong>Fecha:</strong> <span className="float-end">{new Date(voucherPago.fecha).toLocaleString('es-PE')}</span></div>
                        <div className="mb-2"><strong>Trámite:</strong> <span className="float-end text-primary fw-bold">{voucherPago.numero_tramite}</span></div>
                        <div style={{ borderTop: '1px solid #dee2e6', margin: '15px 0' }}></div>
                        <div className="mb-1"><strong>Alumno matriculado:</strong></div>
                        <div className="text-muted mb-2 fw-semibold text-dark">{voucherPago.apellido_alumno}, {voucherPago.nombre_alumno} <br/><small className="text-muted">DNI: {voucherPago.dni_alumno}</small></div>
                        
                        <div className="mb-1"><strong>Pagador (Padre/Tutor):</strong></div>
                        <div className="text-muted mb-2">{voucherPago.nom_padre} {voucherPago.ape_padre}</div>
                        <div style={{ borderTop: '2px dashed #dee2e6', margin: '15px 0' }}></div>
                        <div className="d-flex justify-content-between fs-5 fw-bold">
                            <span>TOTAL PAGADO:</span>
                            <span className="text-success">S/ {parseFloat(voucherPago.monto).toFixed(2)}</span>
                        </div>
                        <div style={{ borderTop: '2px dashed #dee2e6', margin: '15px 0' }}></div>
                        <div className="text-center mt-4">
                            <button 
                                className="btn w-100 mb-2 text-white fw-bold" 
                                style={{ background: '#03045e' }}
                                onClick={() => {
                                    alert('Pulsa Ctrl + P para imprimir el comprobante desde el navegador.');
                                }}
                            >
                                🖨️ Imprimir Recibo
                            </button>
                            <button className="btn btn-light w-100 fw-bold" onClick={() => setVoucherPago(null)}>Cerrar</button>
                        </div>
                    </div>
                </div>
            )}
        </>
    );
}

// ─────────────────────────────────────────────────────────
//  VISTA PADRE: Pagar su solicitud pendiente
// ─────────────────────────────────────────────────────────
function VistaPagoPadre({ user }) {
    const [hijos, setHijos] = useState([]);
    const [cargando, setCargando] = useState(true);
    const [hijoSeleccionado, setHijoSeleccionado] = useState(null);

    useEffect(() => {
        axios.get('http://localhost:3000/api/padre/mishijos')
            .then(({ data }) => setHijos(data))
            .catch(() => setHijos([]))
            .finally(() => setCargando(false));
    }, []);

    const pendientes = hijos.filter(h => h.estado_tramite === 'Apto para Pago');

    if (cargando) return (
        <div className="text-center py-5">
            <div className="spinner-border text-primary" />
        </div>
    );

    if (pendientes.length === 0) return (
        <div style={{
            background: '#fff3cd', borderRadius: '12px', padding: '24px',
            textAlign: 'center', border: '1px solid #ffc107',
        }}>
            <div style={{ fontSize: '2rem' }}>ℹ️</div>
            <h6 style={{ color: '#856404', margin: '8px 0' }}>No hay pagos pendientes</h6>
            <p style={{ color: '#856404', margin: 0, fontSize: '0.9rem' }}>
                Solo aparecerán aquí las matrículas cuyos documentos hayan sido <strong>aprobados</strong> por la Secretaría y estén <strong>aptas para pago</strong>.
            </p>
        </div>
    );

    return (
        <div className="row g-3">
            {/* Lista de hijos aprobados */}
            <div className="col-md-5">
                <h6 className="fw-bold text-muted mb-3">Selecciona al alumno:</h6>
                {pendientes.map(h => (
                    <div
                        key={h.id_solicitud}
                        onClick={() => setHijoSeleccionado(h)}
                        style={{
                            background: hijoSeleccionado?.id_solicitud === h.id_solicitud
                                ? '#e0f0ff' : '#fff',
                            border: hijoSeleccionado?.id_solicitud === h.id_solicitud
                                ? '2px solid #0077b6' : '1px solid #dee2e6',
                            borderRadius: '12px',
                            padding: '16px',
                            cursor: 'pointer',
                            marginBottom: '12px',
                            transition: 'all 0.15s',
                        }}
                    >
                        <div style={{ fontWeight: 700, color: '#212529' }}>
                            👦 {h.nombre_alumno} {h.apellido_alumno}
                        </div>
                        <div style={{ fontSize: '0.82rem', color: '#6c757d', marginTop: '4px' }}>
                            DNI: {h.dni_alumno} | {h.nivel_postula} — {h.grado_postula}
                        </div>
                        <div className="mt-1">
                            <EstadoBadge estado={h.estado_tramite} />
                        </div>
                    </div>
                ))}
            </div>

            {/* Botón de pago */}
            <div className="col-md-7">
                {hijoSeleccionado ? (
                    <>
                        <h6 className="fw-bold text-muted mb-3">
                            Pago para: {hijoSeleccionado.nombre_alumno} {hijoSeleccionado.apellido_alumno}
                        </h6>
                        <BotonPagoNiubiz
                            idSolicitud={hijoSeleccionado.id_solicitud} // <--- CAMBIO AQUÍ
                            onPagado={() => {
                                setHijoSeleccionado(null);
                                // Rebuscar hijos para actualizar
                                axios.get('http://localhost:3000/api/padre/mishijos')
                                    .then(({ data }) => setHijos(data));
                            }}
                        />
                    </>
                ) : (
                    <div style={{
                        background: '#f8f9fa', borderRadius: '16px',
                        padding: '40px', textAlign: 'center',
                        border: '2px dashed #dee2e6',
                    }}>
                        <div style={{ fontSize: '2.5rem', marginBottom: '12px' }}>👈</div>
                        <p style={{ color: '#6c757d', margin: 0 }}>
                            Selecciona un alumno de la lista para continuar con el pago.
                        </p>
                    </div>
                )}
            </div>
        </div>
    );
}

// Badge de estado reutilizable
function EstadoBadge({ estado }) {
    const config = {
        'Pagado': { bg: '#d8f3dc', color: '#2d6a4f', icon: '✅' },
        'Pendiente': { bg: '#fff3e0', color: '#e65100', icon: '⏳' },
        'Rechazado': { bg: '#fce4ec', color: '#c62828', icon: '❌' },
        'Anulado': { bg: '#f3e5f5', color: '#7b1fa2', icon: '🚫' },
        'Aprobado': { bg: '#e3f2fd', color: '#1565c0', icon: '📋' },
    };
    const { bg, color, icon } = config[estado] || { bg: '#f8f9fa', color: '#6c757d', icon: '❓' };

    return (
        <span style={{
            background: bg, color, borderRadius: '20px',
            padding: '3px 10px', fontSize: '0.78rem', fontWeight: 600,
            display: 'inline-flex', alignItems: 'center', gap: '4px',
        }}>
            {icon} {estado}
        </span>
    );
}

export default GestionPagosPage;
