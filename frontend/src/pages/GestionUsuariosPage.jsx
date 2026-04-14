import { useState, useEffect } from 'react';
import axios from 'axios';

function GestionUsuariosPage() {
    const [usuarios, setUsuarios] = useState([]);

    const [form, setForm] = useState({
        nombres: '', apellidos: '', dni: '',
        correo: '', password: '',
        id_rol: '3',
        estado: 'Activo'
    });

    // 👇 FUNCIÓN AUXILIAR PARA OBTENER EL TOKEN
    const getAuthHeaders = () => {
        const token = localStorage.getItem('token');
        return { headers: { Authorization: `Bearer ${token}` } };
    };

    useEffect(() => { cargarUsuarios(); }, []);

    const cargarUsuarios = () => {
        // 👇 AHORA ENVIAMOS EL TOKEN AL LISTAR
        axios.get('http://localhost:3000/api/usuarios', getAuthHeaders())
            .then(res => setUsuarios(res.data))
            .catch(err => {
                console.error(err);
                if (err.response?.status === 401 || err.response?.status === 403) {
                    alert("⚠️ Tu sesión ha expirado. Por favor, inicia sesión de nuevo.");
                }
            });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();

        // 👇 1. VALIDACIÓN DE SEGURIDAD (Esto es lo nuevo)
        // Si el largo no es 8, mostramos alerta y CANCELAMOS todo (return).
        if (form.dni.length !== 8) {
            alert("⚠️ El DNI debe tener exactamente 8 números.");
            return;
        }

        // 👇 2. Lógica de Roles (Esto ya lo tenías bien)
        let cargoAutomatico = "Personal";
        if (form.id_rol === '3') cargoAutomatico = "Docente Académico";
        if (form.id_rol === '6') cargoAutomatico = "Coordinador Académico";
        if (form.id_rol === '2') cargoAutomatico = "Secretaria";

        const datosParaEnviar = { ...form, cargo: cargoAutomatico };

        try {
            // 👇 3. Enviar al Backend con el Token
            await axios.post(
                'http://localhost:3000/api/usuarios/crear',
                datosParaEnviar,
                getAuthHeaders() // <--- ¡AQUÍ VA EL CARNET!
            );

            alert("✅ Usuario creado correctamente");
            // Limpiamos el formulario
            setForm({ ...form, nombres: '', apellidos: '', dni: '', correo: '', password: '' });
            // Recargamos la lista
            cargarUsuarios();

        } catch (err) {
            // Si el backend dice "DNI duplicado", saldrá aquí
            alert("Error: " + (err.response?.data?.error || "Error al crear"));
        }
    };

    const toggleEstado = async (id, estadoActual, nombre) => {
        const nuevoEstado = estadoActual === 'Activo' ? 'Inactivo' : 'Activo';
        const accion = nuevoEstado === 'Activo' ? 'ACTIVAR' : 'DESACTIVAR';

        if (!window.confirm(`¿Estás seguro de ${accion} a ${nombre}?`)) {
            cargarUsuarios();
            return;
        }

        try {
            // 👇 AHORA ENVIAMOS EL TOKEN AL CAMBIAR ESTADO
            await axios.put(
                `http://localhost:3000/api/usuarios/${id}/estado`,
                { nuevo_estado: nuevoEstado },
                getAuthHeaders() // <--- ¡AQUÍ TAMBIÉN!
            );
            cargarUsuarios();
        } catch (error) {
            alert("Error al cambiar estado");
            cargarUsuarios();
        }
    };

    return (
        <div className="container mt-4">
            <h2 className="text-primary mb-4">👥 Gestión de Usuarios</h2>

            <div className="row">
                {/* --- FORMULARIO IZQUIERDA --- */}
                <div className="col-md-4">
                    <div className="card shadow mb-4">
                        <div className="card-header bg-success text-white">
                            <h5 className="mb-0">➕ Registrar Trabajador</h5>
                        </div>
                        <div className="card-body">
                            <form onSubmit={handleSubmit}>
                                <div className="mb-3">
                                    <label className="fw-bold">Rol:</label>
                                    <select className="form-select" value={form.id_rol} onChange={e => setForm({ ...form, id_rol: e.target.value })}>
                                        <option value="3">Docente (Sin límite)</option>
                                        <option value="6">Coordinador (Max 2)</option>
                                        <option value="2">Secretaria (Max 2)</option>
                                    </select>
                                </div>
                                <div className="mb-3">
                                    <label className="fw-bold">Estado Inicial:</label>
                                    <select className="form-select" value={form.estado} onChange={e => setForm({ ...form, estado: e.target.value })}>
                                        <option value="Activo">🟢 Activo</option>
                                        <option value="Inactivo">🔴 Inactivo</option>
                                    </select>
                                </div>

                                <input className="form-control mb-2" placeholder="Nombres" required value={form.nombres} onChange={e => setForm({ ...form, nombres: e.target.value })} />
                                <input className="form-control mb-2" placeholder="Apellidos" required value={form.apellidos} onChange={e => setForm({ ...form, apellidos: e.target.value })} />
                                <input className="form-control mb-2" placeholder="DNI" value={form.dni} onChange={(e) => { const soloNumeros = e.target.value.replace(/[^0-9]/g, ''); if (soloNumeros.length <= 8) { setForm({ ...form, dni: soloNumeros }); } }} required />
                                <hr />
                                <input type="email" className="form-control mb-2" placeholder="Correo" required value={form.correo} onChange={e => setForm({ ...form, correo: e.target.value })} />
                                <input type="password" className="form-control mb-3" placeholder="Contraseña" required value={form.password} onChange={e => setForm({ ...form, password: e.target.value })} />

                                <button className="btn btn-success w-100">Registrar</button>
                            </form>
                        </div>
                    </div>
                </div>

                {/* --- LISTA DERECHA --- */}
                <div className="col-md-8">
                    <div className="card shadow">
                        <div className="card-header bg-primary text-white">
                            <h5 className="mb-0">📋 Lista de Personal</h5>
                        </div>
                        <div className="table-responsive">
                            <table className="table table-hover mb-0 align-middle">
                                <thead className="table-light">
                                    <tr>
                                        <th>Nombre</th>
                                        <th>Rol</th>
                                        <th className="text-center">Estado</th>
                                        <th className="text-center">Acción</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {usuarios.map(u => (
                                        <tr key={u.id_usuario} className={u.estado === 'Inactivo' ? 'table-secondary' : ''}>
                                            <td>
                                                <div className="fw-bold">{u.apellidos}, {u.nombres}</div>
                                                <small className="text-muted">{u.correo}</small>
                                            </td>
                                            <td>
                                                <span className={`badge ${u.nombre_rol === 'Director' ? 'bg-dark' : u.nombre_rol === 'Docente' ? 'bg-info text-dark' : 'bg-secondary'}`}>
                                                    {u.nombre_rol}
                                                </span>
                                            </td>

                                            <td className="text-center">
                                                {u.estado === 'Activo'
                                                    ? <span className="badge bg-success rounded-pill">Activo</span>
                                                    : <span className="badge bg-danger rounded-pill">Inactivo</span>
                                                }
                                            </td>

                                            <td className="text-center">
                                                {u.id_usuario !== 1 && (
                                                    <label className="switch">
                                                        <input
                                                            type="checkbox"
                                                            checked={u.estado === 'Activo'}
                                                            onChange={() => toggleEstado(u.id_usuario, u.estado, u.nombres)}
                                                        />
                                                        <span className="slider round"></span>
                                                    </label>
                                                )}
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}

export default GestionUsuariosPage;