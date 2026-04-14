import { useState, useEffect } from 'react';
import axios from 'axios';

// Estilos simples para el modal
const modalOverlayStyle = {
    position: 'fixed', top: 0, left: 0, right: 0, bottom: 0,
    backgroundColor: 'rgba(0,0,0,0.5)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000
};
const modalContentStyle = {
    backgroundColor: 'white', padding: '20px', borderRadius: '8px', width: '400px',
    boxShadow: '0 4px 6px rgba(0,0,0,0.1)'
};

function HorariosPage() {
    // --- ESTADOS ---
    const [nivel, setNivel] = useState('Secundaria');
    const [grado, setGrado] = useState('1ro');
    const seccion = 'A';

    const [horarioData, setHorarioData] = useState([]);
    const [profesores, setProfesores] = useState([]);
    const [cursos, setCursos] = useState([]);
    const [disponibilidades, setDisponibilidades] = useState([]);

    // Estado para el MODAL
    const [modalVisible, setModalVisible] = useState(false);
    const [celdaSeleccionada, setCeldaSeleccionada] = useState(null);

    // Datos temporales del formulario modal
    const [tempDocente, setTempDocente] = useState('');
    const [tempCurso, setTempCurso] = useState('');

    const bloques = [
        { inicio: '08:00', fin: '10:30', tipo: 'clase' },
        { inicio: '10:30', fin: '12:00', tipo: 'clase' },
        { inicio: '12:00', fin: '12:35', tipo: 'recreo' },
        { inicio: '12:35', fin: '13:55', tipo: 'clase' }
    ];
    const dias = ['Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes'];
    const gradosDisponibles = nivel === 'Primaria'
        ? ['1ro', '2do', '3ro', '4to', '5to', '6to']
        : ['1ro', '2do', '3ro', '4to', '5to'];

    // 👇 FUNCIÓN CLAVE: OBTENER EL TOKEN (EL CARNET)
    const getAuthHeaders = () => {
        const token = localStorage.getItem('token');
        return { headers: { Authorization: `Bearer ${token}` } };
    };

    // --- CARGA DE DATOS ---
    useEffect(() => {
        cargarDatos();
    }, [nivel, grado]);

    const cargarDatos = async () => {
        try {
            const gradoNivel = `${grado}-${nivel}`;

            // 1. Horario (Petición con Token)
            const resHorario = await axios.get(`http://localhost:3000/api/horarios/${gradoNivel}/${seccion}`, getAuthHeaders());
            setHorarioData(resHorario.data);

            // 2. Profesores (Petición con Token)
            // IMPORTANTE: Ahora el backend permitirá descargar esto si eres Director o Coordinador
            const resUsuarios = await axios.get('http://localhost:3000/api/usuarios', getAuthHeaders());

            // Filtramos solo los que son Docentes activos
            setProfesores(resUsuarios.data.filter(u =>
                (u.nombre_rol === 'Docente' || u.nombre_rol === 'Profesor') && u.estado === 'Activo'
            ));

            // 3. Cursos (Petición con Token)
            const resCursos = await axios.get('http://localhost:3000/api/cursos', getAuthHeaders());
            setCursos(resCursos.data.filter(c => c.nivel === nivel));

            // 4. Disponibilidades de Docentes
            const resDisp = await axios.get('http://localhost:3000/api/disponibilidades', getAuthHeaders());
            setDisponibilidades(resDisp.data);

        } catch (error) {
            console.error("Error cargando datos", error);
            if (error.response?.status === 403 || error.response?.status === 401) {
                alert("⛔ No tienes permiso o tu sesión expiró.");
            }
        }
    };

    // --- ABRIR MODAL ---
    const abrirModal = (dia, bloque, ocupado) => {
        setCeldaSeleccionada({ dia, bloque });
        setTempDocente('');
        setTempCurso('');
        setModalVisible(true);
    };

    // --- GUARDAR ASIGNACIÓN ---
    const guardarCambios = async () => {
        if (!tempDocente || !tempCurso) return alert("Debes seleccionar Docente y Curso");

        const docenteObj = profesores.find(p => p.id_usuario == tempDocente);
        const cursoObj = cursos.find(c => c.id_curso == tempCurso);

        const textoVisual = `${cursoObj.nombre_curso} \n(${docenteObj.apellidos})`;

        try {
            const gradoNivel = `${grado}-${nivel}`;
            // Petición POST con Token (getAuthHeaders como 3er parámetro)
            await axios.post('http://localhost:3000/api/horarios', {
                grado: gradoNivel,
                grado_solo: grado,
                nivel: nivel,
                seccion: seccion,
                dia: celdaSeleccionada.dia,
                hora_inicio: celdaSeleccionada.bloque.inicio,
                hora_fin: celdaSeleccionada.bloque.fin,
                curso_docente: textoVisual,
                id_usuario_docente: tempDocente,
                id_curso: tempCurso
            }, getAuthHeaders()); // <--- ¡AQUÍ VA EL TOKEN!

            cargarDatos();
            setModalVisible(false);
        } catch (error) { alert("Error al guardar"); }
    };

    // --- ELIMINAR ASIGNACIÓN ---
    const limpiarCelda = async () => {
        if (!window.confirm("¿Borrar esta clase?")) return;
        try {
            const gradoNivel = `${grado}-${nivel}`;
            await axios.post('http://localhost:3000/api/horarios', {
                grado: gradoNivel,
                grado_solo: grado,
                nivel: nivel,
                seccion: seccion,
                dia: celdaSeleccionada.dia,
                hora_inicio: celdaSeleccionada.bloque.inicio,
                hora_fin: celdaSeleccionada.bloque.fin,
                curso_docente: null,
                id_usuario_docente: null,
                id_curso: null
            }, getAuthHeaders()); // <--- ¡AQUÍ TAMBIÉN!

            cargarDatos();
            setModalVisible(false);
        } catch (error) { alert("Error al limpiar"); }
    };

    const getCelda = (dia, horaInicio) => {
        return horarioData.find(h => h.dia === dia && h.hora_inicio === horaInicio);
    };

    return (
        <div className="container mt-4">
            <div className="d-flex justify-content-between align-items-center mb-4">
                <h2 className="text-primary">📅 Gestión de Horarios</h2>
                <button
                    className="btn btn-success btn-lg shadow"
                    onClick={() => alert(`✅ ¡Horario de ${grado} ${nivel} CONFIRMADO!\n\nLos docentes ya pueden ver sus cursos asignados.`)}
                >
                    ✅ Horario Listo
                </button>
            </div>

            {/* FILTROS */}
            <div className="card p-3 mb-4 shadow-sm bg-light">
                <div className="row g-3">
                    <div className="col-md-3">
                        <label className="fw-bold">Nivel:</label>
                        <select className="form-select" value={nivel} onChange={e => { setNivel(e.target.value); setGrado('1ro'); }}>
                            <option value="Secundaria">Secundaria</option>
                            <option value="Primaria">Primaria</option>
                        </select>
                    </div>
                    <div className="col-md-3">
                        <label className="fw-bold">Grado:</label>
                        <select className="form-select" value={grado} onChange={e => setGrado(e.target.value)}>
                            {gradosDisponibles.map(g => <option key={g} value={g}>{g}</option>)}
                        </select>
                    </div>
                </div>
            </div>

            {/* TABLA */}
            <div className="table-responsive card shadow border-0">
                <table className="table table-bordered text-center mb-0 align-middle">
                    <thead className="bg-dark text-white">
                        <tr>
                            <th className="py-3" style={{ width: '100px' }}>HORA</th>
                            {dias.map(d => <th key={d} className="py-3">{d.toUpperCase()}</th>)}
                        </tr>
                    </thead>
                    <tbody>
                        {bloques.map((bloque, index) => (
                            <tr key={index} className={bloque.tipo === 'recreo' ? 'table-secondary' : ''}>
                                <td className="fw-bold bg-light small">{bloque.inicio} - {bloque.fin}</td>

                                {bloque.tipo === 'recreo' ? (
                                    <td colSpan={5} className="fw-bold text-secondary fst-italic py-2" style={{ letterSpacing: '2px' }}>
                                        ☕ RECREO
                                    </td>
                                ) : (
                                    dias.map(dia => {
                                        const ocupado = getCelda(dia, bloque.inicio);
                                        return (
                                            <td
                                                key={dia}
                                                className={`p-1 ${ocupado ? 'bg-primary bg-opacity-10' : ''}`}
                                                style={{ cursor: 'pointer', height: '80px', verticalAlign: 'middle' }}
                                                onClick={() => abrirModal(dia, bloque, ocupado)}
                                                title="Clic para editar"
                                            >
                                                {ocupado ? (
                                                    <div>
                                                        <div className="fw-bold text-primary">{ocupado.curso_docente.split('\n')[0]}</div>
                                                        <div className="small text-muted fst-italic">{ocupado.curso_docente.split('\n')[1]}</div>
                                                    </div>
                                                ) : (
                                                    <span className="text-muted small opacity-50">+ Asignar</span>
                                                )}
                                            </td>
                                        )
                                    })
                                )}
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>

            {/* MODAL */}
            {modalVisible && (
                <div style={modalOverlayStyle}>
                    <div style={modalContentStyle}>
                        <h4 className="mb-3 text-center text-primary">Editar Horario</h4>
                        <div className="text-center mb-3">
                            <span className="badge bg-secondary">{celdaSeleccionada.dia}</span>
                            <span className="badge bg-secondary ms-2">{celdaSeleccionada.bloque.inicio} - {celdaSeleccionada.bloque.fin}</span>
                        </div>

                        <div className="mb-3">
                            <label className="form-label fw-bold">1. Seleccionar Docente:</label>
                            <select
                                className="form-select"
                                value={tempDocente}
                                onChange={e => setTempDocente(e.target.value)}
                            >
                                <option value="">-- Elige un Profesor --</option>
                                {profesores.map(p => {
                                    const ocupado = disponibilidades.some(d => d.id_usuario_docente === p.id_usuario && d.dia === celdaSeleccionada?.dia && d.hora_inicio === celdaSeleccionada?.bloque.inicio && d.estado_disponibilidad === 'Ocupado');
                                    const libre = disponibilidades.some(d => d.id_usuario_docente === p.id_usuario && d.dia === celdaSeleccionada?.dia && d.hora_inicio === celdaSeleccionada?.bloque.inicio && d.estado_disponibilidad === 'Libre');
                                    
                                    let extraText = '';
                                    if (ocupado) extraText = '❌ (Ocupado)';
                                    else if (libre) extraText = '✅ (Libre)';

                                    return (
                                        <option key={p.id_usuario} value={p.id_usuario} disabled={ocupado}>
                                            {p.apellidos}, {p.nombres} {extraText}
                                        </option>
                                    );
                                })}
                            </select>
                        </div>

                        <div className="mb-4">
                            <label className="form-label fw-bold">2. Seleccionar Curso:</label>
                            <select
                                className="form-select"
                                value={tempCurso}
                                onChange={e => setTempCurso(e.target.value)}
                                disabled={!tempDocente}
                            >
                                <option value="">-- Elige un Curso --</option>
                                {cursos.map(c => (
                                    <option key={c.id_curso} value={c.id_curso}>
                                        {c.nombre_curso}
                                    </option>
                                ))}
                            </select>
                        </div>

                        <div className="d-flex justify-content-between gap-2">
                            <button className="btn btn-outline-danger w-50" onClick={limpiarCelda}>
                                Limpiar
                            </button>
                            <button className="btn btn-primary w-50" onClick={guardarCambios}>
                                Guardar
                            </button>
                        </div>
                        <button className="btn btn-link w-100 mt-2 text-muted" onClick={() => setModalVisible(false)}>
                            Cancelar
                        </button>
                    </div>
                </div>
            )}
        </div>
    );
}

export default HorariosPage;