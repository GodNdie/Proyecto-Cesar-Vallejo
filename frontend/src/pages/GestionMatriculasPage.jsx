import { useEffect, useState } from 'react';
import axios from 'axios';
import DataTable from 'react-data-table-component';

function GestionMatriculasPage() {
    const [solicitudes, setSolicitudes] = useState([]);
    const [docs, setDocs] = useState([]); // Para guardar docs del modal
    const [solicitudSeleccionada, setSolicitudSeleccionada] = useState(null);
    const [modalAbierto, setModalAbierto] = useState(false);

    // 👇 1. FUNCIÓN PARA OBTENER EL TOKEN (EL CARNET)
    const getAuthHeaders = () => {
        const token = localStorage.getItem('token');
        return { headers: { Authorization: `Bearer ${token}` } };
    };

    // Cargar lista al iniciar
    const fetchSolicitudes = async () => {
        try {
            // 👇 Enviamos el token al pedir la lista
            const res = await axios.get('http://localhost:3000/api/solicitudes', getAuthHeaders());
            setSolicitudes(res.data);
        } catch (error) {
            console.error(error);
            if (error.response?.status === 401 || error.response?.status === 403) {
                alert("⛔ Sesión expirada. Por favor, vuelve a iniciar sesión.");
            }
        }
    };

    useEffect(() => { fetchSolicitudes(); }, []);

    // Función para cambiar estado (Aprobar/Rechazar)
    const cambiarEstado = async (id, nuevoEstado) => {
        if (!confirm(`¿Estás seguro de marcar como ${nuevoEstado}?`)) return;

        try {
            // 👇 Enviamos el token al actualizar (PUT)
            const response = await axios.put(
                `http://localhost:3000/api/solicitudes/${id}/estado`,
                { nuevo_estado: nuevoEstado },
                getAuthHeaders() // <--- ¡AQUÍ ESTÁ LA SOLUCIÓN!
            );

            fetchSolicitudes(); // Recargar tabla

            alert(response.data.mensaje); // "✅ Matrícula Aprobada..."

            // Si el backend devolvió credenciales (caso alumno nuevo), las mostramos
            if (response.data.credenciales) {
                alert(`🎓 CUENTA DE ALUMNO CREADA:\n\n📧 Usuario: ${response.data.credenciales.usuario}\n🔑 Clave: ${response.data.credenciales.pass}\n\n(Anota esto o toma captura)`);
            }

        } catch (error) {
            console.error(error);
            alert("Error al actualizar: " + (error.response?.data?.error || "Error desconocido"));
        }
    };

    // Función para cargar documentos y abrir modal
    const verDocumentos = async (row) => {
        setSolicitudSeleccionada(row);
        console.log("Solicitando documentos para ID:", row.id_solicitud);

        try {
            const res = await axios.get(`http://localhost:3000/api/solicitudes/${row.id_solicitud}/documentos`);
            console.log("Respuesta del servidor:", res.data);
            setDocs(res.data);
            setModalAbierto(true);
        } catch (error) {
            console.error("EL ERROR REAL ES:", error);
            alert("Error cargando documentos. Revisa la consola (F12) para más detalles.");
        }
    };

    const cerrarModal = () => {
        setModalAbierto(false);
        setSolicitudSeleccionada(null);
        setDocs([]);
    };

    // Configuración de columnas
    const columns = [
        { name: 'N° Trámite', selector: row => row.numero_tramite, sortable: true, width: '150px' },
        { name: 'Alumno', selector: row => `${row.nombre_alumno} ${row.apellido_alumno}`, sortable: true },
        { name: 'Grado', selector: row => `${row.grado_postula} (${row.nivel_postula})`, sortable: true },
        { name: 'Apoderado', selector: row => `${row.nom_padre} ${row.ape_padre}` },
        {
            name: 'Estado',
            selector: row => row.estado_tramite,
            cell: row => (
                <span className={`badge ${
                    row.estado_tramite === 'Aprobado' ? 'bg-success' :
                    row.estado_tramite === 'Apto para Pago' ? 'bg-primary' :
                    row.estado_tramite === 'Rechazado' ? 'bg-danger' : 'bg-warning text-dark'
                }`}>
                    {row.estado_tramite}
                </span>
            )
        },
        {
            name: 'Acciones',
            width: '280px',
            cell: row => (
                <div className="d-flex gap-2 flex-wrap">
                    <button onClick={() => verDocumentos(row)} className="btn btn-info btn-sm text-white">📂 Docs</button>
                    {row.estado_tramite === 'Pendiente' && (
                        <>
                            <button
                                onClick={() => cambiarEstado(row.id_solicitud, 'Apto para Pago')}
                                className="btn btn-primary btn-sm"
                                title="Aprobar documentos y habilitar pago al padre"
                            >
                                ✔ Aprobar Docs
                            </button>
                            <button onClick={() => cambiarEstado(row.id_solicitud, 'Rechazado')} className="btn btn-danger btn-sm">✖</button>
                        </>
                    )}
                    {row.estado_tramite === 'Apto para Pago' && (
                        <span className="badge bg-primary">💳 Esperando Pago</span>
                    )}
                    {row.estado_tramite === 'Aprobado' && (
                        <span className="badge bg-success">✅ Pagado y Matriculado</span>
                    )}
                </div>
            )
        }
    ];

    return (
        <div className="container mt-4">
            <h2 className="mb-4 text-primary">Gestión de Matrículas</h2>
            <div className="card shadow border-0">
                <DataTable
                    columns={columns}
                    data={solicitudes}
                    pagination
                    highlightOnHover
                    noDataComponent="No hay solicitudes pendientes"
                />
            </div>

            {/* MODAL DE DOCUMENTOS — React puro (sin Bootstrap JS) */}
            {modalAbierto && (
                <>
                    {/* Backdrop */}
                    <div
                        onClick={cerrarModal}
                        style={{
                            position: 'fixed', top: 0, left: 0, right: 0, bottom: 0,
                            backgroundColor: 'rgba(0,0,0,0.5)',
                            zIndex: 9998
                        }}
                    />
                    {/* Modal */}
                    <div style={{
                        position: 'fixed',
                        top: '50%', left: '50%',
                        transform: 'translate(-50%, -50%)',
                        zIndex: 9999,
                        width: '90%', maxWidth: '700px',
                        maxHeight: '80vh',
                        borderRadius: '12px',
                        overflow: 'hidden',
                        boxShadow: '0 10px 40px rgba(0,0,0,0.3)',
                        backgroundColor: '#fff'
                    }}>
                        {/* Header */}
                        <div style={{
                            background: 'linear-gradient(135deg, #023e8a, #0077b6)',
                            padding: '16px 24px',
                            display: 'flex', justifyContent: 'space-between', alignItems: 'center'
                        }}>
                            <h5 style={{ margin: 0, color: '#fff', fontWeight: 'bold' }}>
                                📂 Documentos de: {solicitudSeleccionada?.nombre_alumno} {solicitudSeleccionada?.apellido_alumno}
                            </h5>
                            <button
                                onClick={cerrarModal}
                                style={{
                                    background: 'rgba(255,255,255,0.2)', border: 'none',
                                    color: '#fff', fontSize: '1.2rem', borderRadius: '50%',
                                    width: '36px', height: '36px', cursor: 'pointer',
                                    display: 'flex', alignItems: 'center', justifyContent: 'center'
                                }}
                            >
                                ✕
                            </button>
                        </div>

                        {/* Body */}
                        <div style={{ padding: '20px 24px', overflowY: 'auto', maxHeight: 'calc(80vh - 130px)' }}>
                            {docs.length === 0 ? (
                                <p className="text-muted text-center">No hay archivos adjuntos.</p>
                            ) : (
                                <ul className="list-group">
                                    {docs.map(doc => (
                                        <li key={doc.id_documento} className="list-group-item d-flex justify-content-between align-items-center">
                                            <span>📄 {doc.nombre_archivo}</span>
                                            <a
                                                href={`http://localhost:3000/${doc.ruta_archivo}`}
                                                target="_blank"
                                                rel="noreferrer"
                                                className="btn btn-sm btn-outline-primary"
                                            >
                                                👁️ Ver / Descargar
                                            </a>
                                        </li>
                                    ))}
                                </ul>
                            )}
                        </div>

                        {/* Footer */}
                        <div style={{
                            padding: '12px 24px',
                            borderTop: '1px solid #e9ecef',
                            textAlign: 'right'
                        }}>
                            <button className="btn btn-secondary" onClick={cerrarModal}>
                                Cerrar
                            </button>
                        </div>
                    </div>
                </>
            )}
        </div>
    );
}

export default GestionMatriculasPage;