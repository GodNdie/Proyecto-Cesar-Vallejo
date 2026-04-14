import { useSearchParams, Link } from 'react-router-dom';

function PagoExitosoPage() {
    const [searchParams] = useSearchParams();
    const solicitud = searchParams.get('solicitud');
    const transaccion = searchParams.get('transaccion');
    const fecha = searchParams.get('fecha');

    return (
        <div style={styles.container}>
            <div style={styles.voucher}>
                {/* Cabecera Niubiz */}
                <div style={styles.header}>
                    <img src="https://logotyp.us/file/niubiz.svg" alt="Niubiz" style={styles.logo} />
                    <div style={styles.headerTitle}>COMPROBANTE DE PAGO</div>
                </div>

                <div style={styles.body}>
                    <div style={styles.checkBadge}>✓</div>
                    <h3 style={styles.status}>PAGO AUTORIZADO</h3>
                    <p style={styles.thankYou}>Gracias por confiar en la I.E. César Vallejo</p>

                    <div style={styles.infoGrid}>
                        <div style={styles.row}><span>ID Transacción:</span> <strong>{transaccion}</strong></div>
                        <div style={styles.row}><span>Fecha:</span> <strong>{fecha}</strong></div>
                        <div style={styles.row}><span>Número de Pedido:</span> <strong>MAT-{solicitud}</strong></div>
                        <div style={styles.row}><span>Tarjeta:</span> <strong>VISA **** 1111</strong></div>
                        <div style={styles.row}><span>Establecimiento:</span> <strong>I.E. César Vallejo</strong></div>
                        <div style={styles.totalRow}>
                            <span>TOTAL PAGADO:</span>
                            <span style={styles.totalAmount}>S/ 150.00</span>
                        </div>
                    </div>

                    <div style={styles.footerNote}>
                        Este es un comprobante de pago electrónico emitido por Niubiz para el comercio I.E. César Vallejo.
                    </div>
                </div>

                <div style={styles.actions}>
                    <button onClick={() => window.print()} style={styles.btnPrint}>🖨️ Imprimir Voucher</button>
                    <Link to="/gestion-pagos" style={styles.btnBack}>Finalizar</Link>
                </div>
            </div>
        </div>
    );
}

const styles = {
    container: { display: 'flex', justifyContent: 'center', padding: '50px 20px', background: '#f0f2f5', minHeight: '100vh' },
    voucher: { width: '100%', maxWidth: '420px', background: '#fff', borderRadius: '12px', overflow: 'hidden', boxShadow: '0 10px 30px rgba(0,0,0,0.15)', border: '1px solid #d1d1d1' },
    header: { background: '#004a99', color: '#fff', padding: '20px', textAlign: 'center', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '8px' },
    logo: { width: '100px', filter: 'brightness(0) invert(1)' },
    headerTitle: { fontSize: '0.75rem', fontWeight: 'bold', letterSpacing: '1.5px' },
    body: { padding: '30px 25px' },
    checkBadge: { background: '#27ae60', color: '#fff', width: '60px', height: '60px', borderRadius: '50%', display: 'flex', justifyContent: 'center', alignItems: 'center', fontSize: '2rem', margin: '0 auto 15px' },
    status: { color: '#004a99', fontWeight: '800', textAlign: 'center', margin: '0' },
    thankYou: { textAlign: 'center', fontSize: '0.85rem', color: '#7f8c8d', marginBottom: '25px' },
    infoGrid: { borderTop: '1px dashed #ccc', paddingTop: '20px' },
    row: { display: 'flex', justifyContent: 'space-between', marginBottom: '10px', fontSize: '0.88rem' },
    totalRow: { display: 'flex', justifyContent: 'space-between', marginTop: '20px', paddingTop: '15px', borderTop: '2px solid #eee' },
    totalAmount: { color: '#004a99', fontWeight: '800', fontSize: '1.2rem' },
    footerNote: { marginTop: '30px', background: '#f9f9f9', padding: '10px', fontSize: '0.7rem', color: '#95a5a6', textAlign: 'center', borderRadius: '5px' },
    actions: { padding: '0 25px 30px', display: 'flex', flexDirection: 'column', gap: '10px' },
    btnPrint: { padding: '12px', background: '#f1f1f1', border: '1px solid #ccc', borderRadius: '8px', cursor: 'pointer', fontWeight: '700' },
    btnBack: { padding: '14px', background: '#004a99', color: '#fff', textDecoration: 'none', textAlign: 'center', borderRadius: '8px', fontWeight: '800' }
};

export default PagoExitosoPage;