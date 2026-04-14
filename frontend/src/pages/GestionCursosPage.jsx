import { useState, useEffect } from 'react';
import axios from 'axios';

function GestionCursosPage() {
    const [cursos, setCursos] = useState([]);

    // Datos del formulario
    const [nombre, setNombre] = useState('');
    const [nivel, setNivel] = useState('Secundaria'); // Por defecto

    // Cargar cursos al iniciar
    useEffect(() => {
        cargarCursos();
    }, []);

    const cargarCursos = async () => {
        try {
            const res = await axios.get('http://localhost:3000/api/cursos');
            setCursos(res.data);
        } catch (error) { console.error("Error cargando cursos", error); }
    };

    const handleGuardar = async (e) => {
        e.preventDefault();
        if (!nombre.trim()) return alert("El nombre es obligatorio");

        try {
            await axios.post('http://localhost:3000/api/cursos', {
                nombre_curso: nombre,
                nivel: nivel
            });
            // Limpiamos y recargamos
            setNombre('');
            cargarCursos();
            alert("✅ Curso creado correctamente");
        } catch (error) {
            alert("Error al guardar curso");
        }
    };

    const handleEliminar = async (id) => {
        if (!window.confirm("¿Estás seguro de eliminar este curso?")) return;
        try {
            await axios.delete(`http://localhost:3000/api/cursos/${id}`);
            cargarCursos();
        } catch (error) { alert("No se puede eliminar (quizás ya tiene horarios asignados)"); }
    };

    return (
        <div className="container mt-4">
            <h2 className="text-primary mb-4">📚 Gestión de Cursos (Coordinador)</h2>

            <div className="row">
                {/* FORMULARIO DE REGISTRO */}
                <div className="col-md-4">
                    <div className="card shadow-sm p-4 mb-4 bg-white">
                        <h5 className="text-success mb-3">➕ Crear Nuevo Curso</h5>
                        <form onSubmit={handleGuardar}>
                            <div className="mb-3">
                                <label className="form-label fw-bold">Nombre del Curso:</label>
                                <input
                                    type="text"
                                    className="form-control"
                                    placeholder="Ej: Matemática"
                                    value={nombre}
                                    onChange={e => setNombre(e.target.value)}
                                    autoFocus
                                />
                            </div>

                            <div className="mb-3">
                                <label className="form-label fw-bold">Nivel:</label>
                                <select
                                    className="form-select"
                                    value={nivel}
                                    onChange={e => setNivel(e.target.value)}
                                >
                                    <option value="Secundaria">Secundaria</option>
                                    <option value="Primaria">Primaria</option>
                                </select>
                            </div>

                            <button className="btn btn-success w-100">
                                Guardar Curso
                            </button>
                        </form>
                    </div>
                </div>

                {/* LISTA DE CURSOS EXISTENTES */}
                <div className="col-md-8">
                    <div className="card shadow border-0">
                        <div className="card-header bg-dark text-white">
                            <h5 className="mb-0">Lista de Cursos Registrados</h5>
                        </div>
                        <div className="table-responsive">
                            <table className="table table-hover mb-0 text-center align-middle">
                                <thead className="table-light">
                                    <tr>
                                        <th>Nivel</th>
                                        <th>Nombre del Curso</th>
                                        <th>Acción</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {cursos.map(c => (
                                        <tr key={c.id_curso}>
                                            <td>
                                                <span className={`badge ${c.nivel === 'Primaria' ? 'bg-warning text-dark' : 'bg-info text-dark'}`}>
                                                    {c.nivel}
                                                </span>
                                            </td>
                                            <td className="fw-bold">{c.nombre_curso}</td>
                                            <td>
                                                <button
                                                    onClick={() => handleEliminar(c.id_curso)}
                                                    className="btn btn-sm btn-outline-danger"
                                                >
                                                    🗑️ Eliminar
                                                </button>
                                            </td>
                                        </tr>
                                    ))}
                                    {cursos.length === 0 && (
                                        <tr><td colSpan="3" className="text-muted">No hay cursos creados aún.</td></tr>
                                    )}
                                </tbody>
                            </table>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}

export default GestionCursosPage;