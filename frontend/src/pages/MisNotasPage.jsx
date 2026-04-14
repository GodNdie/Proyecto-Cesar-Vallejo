import { useEffect, useState } from 'react';
import { useAuth } from '../context/AuthContext';
import axios from 'axios';

function MisNotasPage() {
    const { user } = useAuth();
    const [notas, setNotas] = useState([]);

    useEffect(() => {
        if (user?.id_usuario) {
            axios.get(`http://localhost:3000/api/alumno/${user.id_usuario}/notas`)
                .then(res => setNotas(res.data))
                .catch(err => console.error("Error cargando notas:", err));
        }
    }, [user]);

    const getBadge = (nota) => {
        if (!nota) return <span className="badge bg-secondary">-</span>;
        return nota >= 12.5
            ? <span className="badge bg-success">{nota}</span>
            : <span className="badge bg-danger">{nota}</span>;
    };

    return (
        <div className="container mt-4">
            <h2 className="mb-4 text-primary">📊 Mi Registro de Notas</h2>

            <div className="card shadow border-0">
                <div className="card-body">
                    <div className="table-responsive">
                        <table className="table table-hover align-middle">
                            <thead className="table-dark">
                                <tr className="text-center">
                                    <th className="text-start">Curso</th>
                                    <th>Nivel</th>
                                    <th>Nota 1</th>
                                    <th>Nota 2</th>
                                    <th>Nota 3</th>
                                    <th>Nota 4</th>
                                    <th>Promedio</th>
                                </tr>
                            </thead>
                            <tbody>
                                {notas.length === 0 ? (
                                    <tr><td colSpan="7" className="text-center">No hay notas registradas aún.</td></tr>
                                ) : (
                                    notas.map((n, i) => (
                                        <tr key={i} className="text-center">
                                            <td className="text-start fw-bold">{n.nombre_curso}</td>
                                            <td><span className="badge bg-info text-dark">{n.nivel}</span></td>
                                            <td>{getBadge(n.nota1)}</td>
                                            <td>{getBadge(n.nota2)}</td>
                                            <td>{getBadge(n.nota3)}</td>
                                            <td>{getBadge(n.nota4)}</td>
                                            <td>
                                                {n.nota_final ? (
                                                    <span className={`fw-bold ${n.nota_final >= 12.5 ? 'text-success' : 'text-danger'}`} style={{ fontSize: '1.2em' }}>
                                                        {n.nota_final}
                                                    </span>
                                                ) : '-'}
                                            </td>
                                        </tr>
                                    ))
                                )}
                            </tbody>
                        </table>
                    </div>
                </div>
            </div>
        </div>
    );
}

export default MisNotasPage;
