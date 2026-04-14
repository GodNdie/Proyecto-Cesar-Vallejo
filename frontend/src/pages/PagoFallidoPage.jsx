import { useSearchParams, Link } from 'react-router-dom';

function PagoFallidoPage() {
    const [searchParams] = useSearchParams();
    const error = searchParams.get('error');

    return (
        <div className="container text-center py-5">
            <div style={{ fontSize: '5rem' }}>❌</div>
            <h2 className="fw-bold text-danger">Pago no procesado</h2>
            <p className="text-muted text-uppercase">{error?.replace(/_/g, ' ')}</p>
            <p>Lo sentimos, tu tarjeta no pudo ser procesada por Niubiz en este momento.</p>
            <Link to="/gestion-pagos" className="btn btn-outline-danger">Intentar con otra tarjeta</Link>
        </div>
    );
}
export default PagoFallidoPage;