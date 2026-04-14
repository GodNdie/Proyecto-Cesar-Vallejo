import { useEffect, useState } from 'react';
import { useAuth } from '../context/AuthContext';
import axios from 'axios';
import { Link } from 'react-router-dom';

function MisCursosPage() {
    const { user } = useAuth();
    const [cursos, setCursos] = useState([]);

    useEffect(() => {
        // 🔍 DIAGNÓSTICO: Ver qué ID estamos enviando
        console.log("ID del Usuario Logueado:", user?.id_usuario); 

        if (user?.id_usuario) {
            axios.get(`http://localhost:3000/api/docente/${user.id_usuario}/cursos`)
                .then(res => {
                    console.log("Respuesta del Servidor (Cursos):", res.data); // 🔍 Ver qué cursos llegaron
                    setCursos(res.data);
                })
                .catch(err => console.error("Error pidiendo cursos:", err));
        }
    }, [user]);

    return (
        <div className="container mt-4">
            <h2 className="mb-4 text-primary">📚 Mis Cursos Asignados</h2>
            
            <div className="row">
                {cursos.length === 0 ? (
                    <div className="col-12">
                        <div className="alert alert-warning">
                            No tienes cursos asignados todavía. <br/>
                            <small>(Si eres profesor nuevo, pide al Director que te asigne carga académica)</small>
                        </div>
                    </div>
                ) : (
                    cursos.map((curso) => (
                        <div key={curso.id_carga} className="col-md-4 mb-4">
                            <div className="card shadow border-0 h-100 hover-shadow">
                                <div className="card-body text-center">
                                    <div className="display-4 mb-3">📐</div>
                                    <h5 className="card-title fw-bold text-dark">{curso.nombre_curso}</h5>
                                    <p className="card-text text-muted">
                                        {curso.grado} "{curso.seccion}" - {curso.nivel}
                                    </p>
                                    <hr />
                                    {/* Botón para ir a ingresar notas */}
                                    <Link to={`/notas/${curso.id_carga}`} className="btn btn-outline-primary w-100">
                                        Ingresar Notas 📝
                                    </Link>
                                </div>
                            </div>
                        </div>
                    ))
                )}
            </div>
        </div>
    );
}

export default MisCursosPage;