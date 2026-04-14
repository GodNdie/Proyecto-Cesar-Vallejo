import { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';

// Función auxiliar para obtener el token
const getAuthHeaders = () => {
    const token = localStorage.getItem('token');
    return { headers: { Authorization: `Bearer ${token}` } };
};

// Función para permitir solo letras y espacios (Nombres/Apellidos)
const soloLetras = (texto) => {
    return texto.replace(/[^a-zA-ZáéíóúÁÉÍÓÚñÑ\s]/g, '');
};

function MatriculaPage() {
    const { user } = useAuth();
    const navigate = useNavigate();

    // ESTADO PARA CONTROLAR LOS PASOS (1 = Datos, 2 = Pago)
    const [step, setStep] = useState(1);

    // --- NUEVO: ESTADOS PARA VACANTES ---
    const [listaVacantes, setListaVacantes] = useState([]);
    const [gradoLleno, setGradoLleno] = useState(false);
    const [vacantesDisponibles, setVacantesDisponibles] = useState(null);

    const [alumno, setAlumno] = useState({
        dni: '', nombres: '', apellidos: '',
        nivel: 'Primaria',
        grado: '1ro',
        parentezco: 'Madre'
    });

    const [archivos, setArchivos] = useState([]);
    const [cargando, setCargando] = useState(false);
    const [nroTramite, setNroTramite] = useState('');

    const gradosPrimaria = ["1ro", "2do", "3ro", "4to", "5to", "6to"];
    const gradosSecundaria = ["1ro", "2do", "3ro", "4to", "5to"];
    const gradosDisponibles = alumno.nivel === 'Primaria' ? gradosPrimaria : gradosSecundaria;

    // 1. CARGAR VACANTES AL INICIAR (CON TOKEN)
    useEffect(() => {
        axios.get('http://localhost:3000/api/vacantes', getAuthHeaders())
            .then(res => setListaVacantes(res.data))
            .catch(err => console.error("Error cargando vacantes", err));
    }, []);

    // 2. VERIFICAR SI HAY CUPO CADA VEZ QUE CAMBIA EL NIVEL O GRADO
    useEffect(() => {
        // Ajuste automático de grado si cambia nivel
        if (alumno.nivel === 'Secundaria' && alumno.grado === '6to') {
            setAlumno(prev => ({ ...prev, grado: '1ro' }));
        }

        // Lógica de Bloqueo
        if (listaVacantes.length > 0) {
            const encontrado = listaVacantes.find(v => v.nivel === alumno.nivel && v.grado === alumno.grado);

            if (encontrado) {
                setVacantesDisponibles(encontrado.disponibles);
                // Si el estado es LLENO o vacantes <= 0, activamos el bloqueo
                if (encontrado.estado === 'LLENO' || encontrado.disponibles <= 0) {
                    setGradoLleno(true);
                } else {
                    setGradoLleno(false);
                }
            }
        }
    }, [alumno.nivel, alumno.grado, listaVacantes]);

    const handleChange = (e) => setAlumno({ ...alumno, [e.target.name]: e.target.value });
    const handleFileChange = (e) => setArchivos(e.target.files);

    // Validar y guardar solicitud al pasar al Paso 2
    const irAlPago = async (e) => {
        e.preventDefault();

        // --- VALIDACIÓN DE VACANTES ---
        if (gradoLleno) {
            alert("⛔ ALTO: No hay vacantes para este grado. No se puede continuar.");
            return;
        }

        // --- VALIDACIÓN DNI EXACTO (8 dígitos) ---
        if (alumno.dni.length !== 8) {
            alert("⚠️ El DNI del alumno debe tener 8 dígitos exactos.");
            return;
        }

        if (!alumno.nombres || !alumno.apellidos) {
            alert("Por favor completa los nombres y apellidos.");
            return;
        }

        if (archivos.length === 0) {
            alert("Debes adjuntar los documentos del alumno antes de pagar.");
            return;
        }

        if (!user.id_padre) return alert("Error de sesión. Vuelve a ingresar.");

        setCargando(true);
        try {
            const formData = new FormData();
            formData.append('id_padre', user.id_padre);
            formData.append('dni_alumno', alumno.dni);
            formData.append('nombres', alumno.nombres);
            formData.append('apellidos', alumno.apellidos);
            formData.append('nivel', alumno.nivel);
            formData.append('grado', alumno.grado);
            formData.append('parentezco', alumno.parentezco);

            for (let i = 0; i < archivos.length; i++) {
                formData.append('documentos', archivos[i]);
            }

            // Guardamos la solicitud en la BD
            const response = await axios.post('http://localhost:3000/api/matricula', formData, getAuthHeaders());

            if (response.data.success) {
                setNroTramite(response.data.nro_tramite);
                setStep(2);
            }
        } catch (error) {
            console.error(error);
            alert("❌ Error: " + (error.response?.data?.mensaje || "Error al enviar la matrícula."));
        } finally {
            setCargando(false);
        }
    };

    return (
        <div className="container my-4">
            <div className="card shadow border-0">
                <div className="card-header text-white fw-bold d-flex justify-content-between align-items-center" style={{ backgroundColor: '#023e8a' }}>
                    <span>📝 Nueva Solicitud de Matrícula</span>
                    {step === 1 ? <span className="badge bg-light text-dark">Paso 1: Datos y Documentos</span> : <span className="badge bg-info text-dark">✅ Solicitud Enviada</span>}
                </div>

                <div className="card-body p-4">
                    {step === 1 && (
                        <form onSubmit={irAlPago}>
                            <h5 className="text-muted mb-3">1. Datos del Estudiante</h5>

                            {/* --- ALERTA VISUAL DE AFORO --- */}
                            {gradoLleno && (
                                <div className="alert alert-danger text-center animate__animated animate__pulse">
                                    <h4 className="fw-bold">⛔ VACANTES AGOTADAS</h4>
                                    <p>Lo sentimos, el aula de <strong>{alumno.grado} de {alumno.nivel}</strong> ya alcanzó su límite.</p>
                                    <p className="mb-0 fw-bold">Por favor, NO realice ningún pago.</p>
                                </div>
                            )}

                            <div className="row">
                                {/* DNI ALUMNO BLINDADO */}
                                <div className="col-md-4 mb-3">
                                    <label className="fw-bold">DNI</label>
                                    <input
                                        className="form-control"
                                        name="dni"
                                        maxLength="8"
                                        value={alumno.dni}
                                        onChange={(e) => {
                                            const numero = e.target.value.replace(/[^0-9]/g, '');
                                            if (numero.length <= 8) setAlumno({ ...alumno, dni: numero });
                                        }}
                                        required
                                        disabled={gradoLleno}
                                    />
                                </div>
                                {/* NOMBRES BLINDADOS (SOLO LETRAS) */}
                                <div className="col-md-4 mb-3">
                                    <label className="fw-bold">Nombres</label>
                                    <input
                                        className="form-control"
                                        name="nombres"
                                        value={alumno.nombres}
                                        onChange={(e) => setAlumno({ ...alumno, nombres: soloLetras(e.target.value) })}
                                        required
                                        disabled={gradoLleno}
                                    />
                                </div>
                                {/* APELLIDOS BLINDADOS (SOLO LETRAS) */}
                                <div className="col-md-4 mb-3">
                                    <label className="fw-bold">Apellidos</label>
                                    <input
                                        className="form-control"
                                        name="apellidos"
                                        value={alumno.apellidos}
                                        onChange={(e) => setAlumno({ ...alumno, apellidos: soloLetras(e.target.value) })}
                                        required
                                        disabled={gradoLleno}
                                    />
                                </div>
                            </div>

                            <div className="row">
                                <div className="col-md-6 mb-3">
                                    <label className="fw-bold">Nivel</label>
                                    <select name="nivel" className="form-select" value={alumno.nivel} onChange={handleChange}>
                                        <option value="Primaria">Primaria</option>
                                        <option value="Secundaria">Secundaria</option>
                                    </select>
                                </div>

                                <div className="col-md-6 mb-3">
                                    <div className="d-flex justify-content-between align-items-center">
                                        <label className="fw-bold">Grado a Postular</label>
                                        {/* AVISO VISUAL DE VACANTES */}
                                        {vacantesDisponibles !== null && (
                                            vacantesDisponibles > 0 ? (
                                                <span className="badge bg-success">✅ Quedan {vacantesDisponibles} vacantes</span>
                                            ) : (
                                                <span className="badge bg-danger">⛔ AGOTADO</span>
                                            )
                                        )}
                                    </div>
                                    <select name="grado" className="form-select" value={alumno.grado} onChange={handleChange}>
                                        {gradosDisponibles.map((grado) => (
                                            <option key={grado} value={grado}>{grado}</option>
                                        ))}
                                    </select>
                                </div>
                            </div>

                            <div className="row">
                                <div className="col-md-12 mb-3">
                                    <label className="fw-bold">Parentezco</label>
                                    <select name="parentezco" className="form-select" value={alumno.parentezco} onChange={handleChange} disabled={gradoLleno}>
                                        <option value="Madre">Madre</option>
                                        <option value="Padre">Padre</option>
                                        <option value="Tutor">Tutor</option>
                                        <option value="Apoderado">Apoderado</option>
                                    </select>
                                </div>
                            </div>

                            <hr />
                            <h5 className="text-muted">2. Documentos</h5>
                            <div className="alert alert-info">
                                <small>
                                    📌 Por favor, suba los siguientes documentos escaneados (PDF o Imagen):<br />
                                    - DNI del estudiante ambas partes. <br />
                                    - DNI del padre o madre o apoderado o tutor<br />
                                    - Documento que acredite parentesco o tutela<br />
                                    - Dirección del domicilio<br />
                                    - Fotos tamaño carnet<br />
                                </small>
                            </div>
                            <input type="file" className="form-control mb-4" multiple onChange={handleFileChange} accept="image/*,.pdf" required disabled={gradoLleno} />

                            <button type="submit" className={`btn w-100 py-2 fw-bold ${gradoLleno ? 'btn-danger' : 'btn-primary'}`} disabled={gradoLleno || cargando}>
                                {cargando ? 'Enviando solicitud...' : gradoLleno ? '⛔ GRADO SIN VACANTES' : '📤 Enviar Solicitud'}
                            </button>
                        </form>
                    )}

                    {step === 2 && (
                        <div className="text-center py-4">
                            {/* Ícono animado */}
                            <div style={{
                                width: '90px', height: '90px', borderRadius: '50%',
                                background: 'linear-gradient(135deg, #ffc107, #ff9800)',
                                display: 'flex', alignItems: 'center', justifyContent: 'center',
                                margin: '0 auto 24px', fontSize: '2.5rem',
                                boxShadow: '0 4px 20px rgba(255,193,7,0.4)'
                            }}>
                                ⏳
                            </div>

                            <h3 className="fw-bold mb-1" style={{ color: '#023e8a' }}>¡Solicitud Enviada Exitosamente!</h3>
                            <p className="text-muted mb-3">Tu solicitud está en espera de revisión por parte de la secretaría.</p>

                            {/* Número de trámite */}
                            {nroTramite && (
                                <div className="alert alert-secondary d-inline-block px-4 py-2 mb-4">
                                    <small className="text-muted d-block">N° de Trámite</small>
                                    <strong style={{ fontSize: '1.1rem', letterSpacing: '1px' }}>{nroTramite}</strong>
                                </div>
                            )}

                            {/* Resumen */}
                            <div className="alert alert-light border text-start mb-4">
                                <p className="fw-bold mb-2">📋 Resumen de tu solicitud:</p>
                                <p className="mb-1">👤 Alumno: <strong>{alumno.nombres} {alumno.apellidos}</strong></p>
                                <p className="mb-1">🏫 Nivel / Grado: <strong>{alumno.nivel} — {alumno.grado}</strong></p>
                                <p className="mb-0">📁 Documentos adjuntados: <strong>{archivos.length} archivo(s)</strong></p>
                            </div>

                            {/* Pasos del proceso */}
                            <div className="text-start mb-4">
                                <p className="fw-bold text-muted mb-3">📌 ¿Cómo sigue el proceso?</p>
                                <div className="d-flex align-items-start gap-3 mb-3">
                                    <span style={{ fontSize: '1.5rem' }}>📂</span>
                                    <div>
                                        <strong>Paso 1 — Revisión de documentos (actual)</strong>
                                        <p className="mb-0 text-muted small">La secretaría revisará los documentos que adjuntaste.</p>
                                    </div>
                                </div>
                                <div className="d-flex align-items-start gap-3 mb-3">
                                    <span style={{ fontSize: '1.5rem' }}>🔔</span>
                                    <div>
                                        <strong>Paso 2 — Notificación de aprobación</strong>
                                        <p className="mb-0 text-muted small">Recibirás una notificación cuando tus documentos sean aprobados. Revisa el ícono 🔔 en el menú.</p>
                                    </div>
                                </div>
                                <div className="d-flex align-items-start gap-3">
                                    <span style={{ fontSize: '1.5rem' }}>💳</span>
                                    <div>
                                        <strong>Paso 3 — Pago de matrícula</strong>
                                        <p className="mb-0 text-muted small">Una vez aprobado, podrás pagar desde <strong>"Mis Hijos"</strong> usando tarjeta, Yape o Plin a través de nuestra pasarela segura.</p>
                                    </div>
                                </div>
                            </div>

                            <button
                                className="btn btn-primary btn-lg mt-3 px-5"
                                onClick={() => navigate('/dashboard')}
                            >
                                🏠 Volver al Panel Principal
                            </button>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
}

export default MatriculaPage;