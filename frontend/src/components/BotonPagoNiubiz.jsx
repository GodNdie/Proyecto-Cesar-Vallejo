import { useState } from 'react';
import axios from 'axios';

/**
 * BotonPagoNiubiz.jsx
 * ==================
 * Componente para Padres: genera sesión de pago Niubiz (Sandbox)
 * y lanza el checkout modal de Niubiz.
 */
function BotonPagoNiubiz({ idSolicitud }) {
    const [cargando, setCargando] = useState(false);
    const [error, setError] = useState('');

    const iniciarPago = async () => {
        if (!idSolicitud) {
            setError('No se encontró el ID de solicitud.');
            return;
        }
        setCargando(true);
        setError('');

        try {
            // 1. Pedir sesión al backend
            const { data } = await axios.post('http://localhost:3000/api/pagos/session', {
                id_solicitud: idSolicitud,
            });

            const { sessionToken, merchantId, monto, pedidoId } = data;

            // 2. Cargar el script de checkout de Niubiz dinámicamente
            await cargarScriptNiubiz();

            // 3. Configurar y abrir el checkout Niubiz
            window.VisanetCheckout.configure({
                sessiontoken: sessionToken,
                channel: 'web',
                merchantid: merchantId,
                purchasenumber: pedidoId,
                amount: monto.toFixed(2),
                expirationminutes: '20',
                timeouturl: window.location.href,
                merchantlogo: '',
                formbuttoncolor: '#03045e',
                // ⚠️ Niubiz enviará los datos a esta ruta de tu backend mediante POST (Formulario)
                action: 'http://localhost:3000/api/pagos/confirmacion?id_solicitud=' + idSolicitud + '&pedido=' + pedidoId,
            });

            window.VisanetCheckout.open();

        } catch (err) {
            const msg = err.response?.data?.error || 'Error al iniciar el pago. Intenta nuevamente.';
            setError(msg);
        } finally {
            setCargando(false);
        }
    };

    return (
        <div style={styles.wrapper}>
            <div style={styles.card}>
                <div style={styles.cardHeader}>
                    <div style={styles.logoRow}>
                        <span style={{ fontSize: '1.6rem' }}>💳</span>
                        <div>
                            <strong style={{ color: '#fff', display: 'block', fontSize: '0.95rem' }}>
                                Pago de Matrícula
                            </strong>
                            <small style={{ color: '#90e0ef' }}>Powered by Niubiz</small>
                        </div>
                    </div>
                </div>

                <div style={styles.montoBadge}>
                    <span style={styles.montoLabel}>Monto a pagar</span>
                    <span style={styles.montoValor}>S/ 150.00</span>
                    <span style={styles.montoSub}>Matrícula Escolar 2026</span>
                </div>

                <div style={styles.metodosRow}>
                    <span style={styles.metodoBadge}>💲 Visa</span>
                    <span style={styles.metodoBadge}>💲 Mastercard</span>
                    <span style={styles.metodoBadge}>📱 Yape</span>
                    <span style={styles.metodoBadge}>📱 Plin</span>
                </div>

                {error && (
                    <div style={styles.errorBox}>
                        ⚠️ {error}
                    </div>
                )}

                <button
                    onClick={iniciarPago}
                    disabled={cargando}
                    style={{
                        ...styles.btn,
                        ...(cargando ? styles.btnDisabled : {}),
                    }}
                    onMouseEnter={e => { if (!cargando) e.currentTarget.style.background = '#0077b6'; }}
                    onMouseLeave={e => { if (!cargando) e.currentTarget.style.background = '#03045e'; }}
                >
                    {cargando ? (
                        <>
                            <span className="spinner-border spinner-border-sm me-2" role="status" />
                            Conectando con Niubiz...
                        </>
                    ) : (
                        '🔒 Pagar Ahora — S/ 150.00'
                    )}
                </button>

                <p style={styles.seguridadTxt}>
                    🔐 Transacción cifrada SSL — Entorno Sandbox (Pruebas)
                </p>
            </div>
        </div>
    );
}

// Carga el script de Niubiz checkout dinámicamente (limpio)
function cargarScriptNiubiz() {
    return new Promise((resolve, reject) => {
        if (document.getElementById('niubiz-checkout-script')) {
            resolve();
            return;
        }
        const script = document.createElement('script');
        script.id = 'niubiz-checkout-script';
        script.src = 'https://static-content-qas.vnforapps.com/v2/js/checkout.js';
        script.onload = resolve;
        script.onerror = () => reject(new Error('No se pudo cargar el checkout de Niubiz.'));
        document.body.appendChild(script);
    });
}

// ——— ESTILOS ———
const styles = {
    wrapper: { display: 'flex', justifyContent: 'center', padding: '8px 0' },
    card: { width: '100%', maxWidth: '380px', borderRadius: '16px', overflow: 'hidden', boxShadow: '0 4px 24px rgba(3,4,94,0.15)', border: '1px solid #e9ecef', fontFamily: 'Inter, system-ui, sans-serif' },
    cardHeader: { background: 'linear-gradient(135deg, #03045e 0%, #0077b6 100%)', padding: '16px 20px' },
    logoRow: { display: 'flex', alignItems: 'center', gap: '12px' },
    montoBadge: { background: '#f8f9fa', padding: '16px 20px', display: 'flex', flexDirection: 'column', alignItems: 'center', borderBottom: '1px solid #e9ecef' },
    montoLabel: { fontSize: '0.78rem', color: '#6c757d', textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: '4px' },
    montoValor: { fontSize: '2rem', fontWeight: 800, color: '#03045e', lineHeight: 1.1 },
    montoSub: { fontSize: '0.8rem', color: '#6c757d', marginTop: '2px' },
    metodosRow: { display: 'flex', justifyContent: 'center', gap: '8px', padding: '12px 16px', flexWrap: 'wrap', borderBottom: '1px solid #f0f2f5' },
    metodoBadge: { background: '#e9ecef', borderRadius: '20px', padding: '3px 10px', fontSize: '0.75rem', color: '#495057', fontWeight: 500 },
    errorBox: { margin: '12px 20px 0', padding: '10px 14px', background: '#fff5f5', border: '1px solid #fca5a5', borderRadius: '8px', color: '#c0392b', fontSize: '0.83rem' },
    btn: { margin: '16px 20px', width: 'calc(100% - 40px)', padding: '13px', background: '#03045e', color: '#fff', border: 'none', borderRadius: '10px', fontWeight: 700, fontSize: '0.97rem', cursor: 'pointer', transition: 'background 0.2s, transform 0.1s', display: 'flex', alignItems: 'center', justifyContent: 'center' },
    btnDisabled: { background: '#6c757d', cursor: 'not-allowed' },
    seguridadTxt: { textAlign: 'center', fontSize: '0.72rem', color: '#adb5bd', padding: '0 20px 16px', margin: 0 },
};

export default BotonPagoNiubiz;