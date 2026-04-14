import { useState } from 'react';
import axios from 'axios';
import { Link, useNavigate } from 'react-router-dom'; // 👈 1. IMPORTANTE

function RegisterPage() {
    const [form, setForm] = useState({
        nombres: '', apellidos: '', dni: '', telefono: '', correo: '', password: ''
    });

    const navigate = useNavigate(); // 👈 2. IMPORTANTE: Activar el navegador

    const handleSubmit = async (e) => {
        e.preventDefault();

        // VALIDACIÓN DNI (8 dígitos)
        if (form.dni.length !== 8) {
            alert("⚠️ El DNI debe tener 8 dígitos exactos.");
            return;
        }

        // VALIDACIÓN CELULAR (9 dígitos)
        if (form.telefono.length !== 9) {
            alert("⚠️ El celular debe tener 9 dígitos exactos.");
            return;
        }

        try {
            const res = await axios.post('http://localhost:3000/api/register', form);

            // Si llega aquí, es que se guardó bien
            alert("✅ " + res.data.mensaje); // Mostramos mensaje de éxito

            navigate('/'); // 👈 3. IMPORTANTE: ¡Esto te manda al Login!

        } catch (error) {
            // Si hay error (DNI duplicado, etc), mostramos la alerta roja
            alert(error.response?.data?.mensaje || "Error al registrar");
        }
    };

    return (
        <div className="d-flex justify-content-center align-items-center vh-100" style={{ backgroundColor: '#6c757d' }}>
            <div className="card p-4 shadow-lg" style={{ width: '400px' }}>
                <h3 className="text-center text-primary fw-bold mb-4">Crear Cuenta - Padre</h3>

                <form onSubmit={handleSubmit}>
                    <div className="row mb-2">
                        <div className="col">
                            <input className="form-control" placeholder="Nombres" required
                                value={form.nombres} onChange={e => setForm({ ...form, nombres: e.target.value })} />
                        </div>
                        <div className="col">
                            <input className="form-control" placeholder="Apellidos" required
                                value={form.apellidos} onChange={e => setForm({ ...form, apellidos: e.target.value })} />
                        </div>
                    </div>

                    <input
                        className="form-control mb-3"
                        placeholder="DNI (8 dígitos)"
                        value={form.dni}
                        onChange={(e) => {
                            const soloNumeros = e.target.value.replace(/[^0-9]/g, '');
                            if (soloNumeros.length <= 8) setForm({ ...form, dni: soloNumeros });
                        }}
                        required
                    />

                    <input
                        className="form-control mb-3"
                        placeholder="Celular (9 dígitos)"
                        value={form.telefono}
                        onChange={(e) => {
                            const soloNumeros = e.target.value.replace(/[^0-9]/g, '');
                            if (soloNumeros.length <= 9) setForm({ ...form, telefono: soloNumeros });
                        }}
                        required
                    />

                    <input className="form-control mb-3" placeholder="Correo Electrónico" type="email" required
                        value={form.correo} onChange={e => setForm({ ...form, correo: e.target.value })} />

                    <input className="form-control mb-3" placeholder="Contraseña" type="password" required
                        value={form.password} onChange={e => setForm({ ...form, password: e.target.value })} />

                    <button className="btn btn-primary w-100 fw-bold">REGISTRARME</button>
                </form>

                <div className="text-center mt-3">
                    <Link to="/login" className="text-decoration-none">¿Ya tienes cuenta? Inicia Sesión</Link>
                </div>
            </div>
        </div>
    );
}

export default RegisterPage;