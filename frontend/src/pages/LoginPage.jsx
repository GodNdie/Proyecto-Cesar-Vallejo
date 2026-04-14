import { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { useNavigate, Link } from 'react-router-dom';
import axios from 'axios';

function LoginPage() {
    // Estado para controlar si estamos en Login o Recuperar
    const [modoRecuperar, setModoRecuperar] = useState(false);

    // Formulario de Login
    const [formLogin, setFormLogin] = useState({ correo: '', password: '' });

    // Formulario de Recuperación
    const [formRecuperar, setFormRecuperar] = useState({ dni: '', celular: '', nuevaPass: '' });

    const [error, setError] = useState(null);
    const [mensajeExito, setMensajeExito] = useState(null);

    const { login } = useAuth();
    const navigate = useNavigate();

    // --- MANEJO DEL LOGIN ---
    const handleLoginSubmit = async (e) => {
        e.preventDefault();
        setError(null);
        try {
            const response = await axios.post('http://localhost:3000/api/login', formLogin);
            if (response.data.success) {
                localStorage.setItem('token', response.data.token); // Redundante pero seguro
                login(response.data.usuario, response.data.token);
                alert(`¡Bienvenido ${response.data.usuario.correo}!`);
                navigate('/dashboard');
            }
        } catch (err) {
            setError(err.response?.data?.mensaje || 'Error de conexión');
        }
    };

    // --- MANEJO DE LA RECUPERACIÓN ---
    const handleRecuperarSubmit = async (e) => {
        e.preventDefault();
        setError(null);
        setMensajeExito(null);

        try {
            const response = await axios.post('http://localhost:3000/api/recuperar-password', {
                dni: formRecuperar.dni,
                celular: formRecuperar.celular,
                nueva_password: formRecuperar.nuevaPass
            });

            if (response.data.success) {
                setMensajeExito(response.data.mensaje);
                // Limpiamos formulario y volvemos al login después de 2 seg
                setTimeout(() => {
                    setModoRecuperar(false);
                    setMensajeExito(null);
                }, 3000);
            }
        } catch (err) {
            console.error("Error real:", err); // Para verlo con F12        
            // Ahora buscará 'mensaje' O 'error'. Si no hay ninguno, dirá Error de Conexión.
            const textoError = err.response?.data?.mensaje || err.response?.data?.error || 'Error de conexión';
            setError(textoError);
        }
    };

    return (
        <div className="d-flex justify-content-center align-items-center vh-100" style={{ backgroundColor: '#ade8f4' }}>
            <div className="card shadow-lg p-4" style={{ width: '400px', borderRadius: '15px' }}>

                {/* --- MODO LOGIN --- */}
                {!modoRecuperar && (
                    <>
                        <div className="text-center mt-3">
                            <Link to="/registro" className="text-decoration-none fw-bold">
                                ¿Eres nuevo? Regístrate aquí
                            </Link>
                        </div>

                        <div className="text-center mb-4">
                            <div style={{ fontSize: '3rem' }}>🏫</div>
                            <h3 className="fw-bold" style={{ color: '#03045e' }}>Intranet</h3>
                            <p className="text-muted">I.E.P. César Vallejo</p>
                        </div>

                        {error && <div className="alert alert-danger text-center animate__animated animate__shakeX">{error}</div>}

                        <form onSubmit={handleLoginSubmit}>
                            <div className="mb-3">
                                <label className="form-label fw-bold">Correo Institucional</label>
                                <input type="email" className="form-control" placeholder="usuario@vallejo.edu.pe"
                                    value={formLogin.correo}
                                    onChange={e => setFormLogin({ ...formLogin, correo: e.target.value })} required />
                            </div>
                            <div className="mb-3">
                                <label className="form-label fw-bold">Contraseña</label>
                                <input type="password" className="form-control" placeholder="••••••"
                                    value={formLogin.password}
                                    onChange={e => setFormLogin({ ...formLogin, password: e.target.value })} required />
                            </div>
                            <button type="submit" className="btn w-100 text-white fw-bold py-2" style={{ backgroundColor: '#023e8a' }}>
                                INGRESAR
                            </button>
                        </form>

                        <div className="text-center mt-4">
                            <button
                                className="btn btn-link text-decoration-none fw-bold"
                                style={{ color: '#0077b6' }}
                                onClick={() => { setModoRecuperar(true); setError(null); }}
                            >
                                ¿OLVIDASTE TU CONTRASEÑA?
                            </button>
                        </div>
                    </>
                )}

                {/* --- MODO RECUPERAR CUENTA --- */}
                {modoRecuperar && (
                    <div className="animate__animated animate__fadeIn">
                        <div className="text-center mb-4">
                            <div style={{ fontSize: '3rem' }}>🔐</div>
                            <h4 className="fw-bold text-primary">Recuperar Acceso</h4>
                            <p className="text-muted small">Valida tu identidad para cambiar tu clave.</p>
                        </div>

                        {error && <div className="alert alert-danger text-center">{error}</div>}
                        {mensajeExito && <div className="alert alert-success text-center">{mensajeExito}</div>}

                        <form onSubmit={handleRecuperarSubmit}>
                            <div className="mb-3">
                                <label className="form-label fw-bold">DNI del Titular</label>
                                <input className="form-control" maxLength="8" placeholder="Ingresa tu DNI"
                                    value={formRecuperar.dni}
                                    onChange={e => setFormRecuperar({ ...formRecuperar, dni: e.target.value })} required />
                            </div>
                            <div className="mb-3">
                                <label className="form-label fw-bold">Celular Registrado</label>
                                <input className="form-control" maxLength="9" placeholder="Ingresa tu celular"
                                    value={formRecuperar.celular}
                                    onChange={e => setFormRecuperar({ ...formRecuperar, celular: e.target.value })} required />
                            </div>
                            <div className="mb-3">
                                <label className="form-label fw-bold text-success">Nueva Contraseña</label>
                                <input type="password" className="form-control" placeholder="Nueva clave"
                                    value={formRecuperar.nuevaPass}
                                    onChange={e => setFormRecuperar({ ...formRecuperar, nuevaPass: e.target.value })} required />
                            </div>

                            <button type="submit" className="btn btn-success w-100 fw-bold py-2 mb-2">
                                CAMBIAR CONTRASEÑA
                            </button>
                            <button type="button" className="btn btn-secondary w-100 fw-bold py-2" onClick={() => setModoRecuperar(false)}>
                                CANCELAR
                            </button>
                        </form>
                    </div>
                )}
            </div>
        </div>
    );
}

export default LoginPage;