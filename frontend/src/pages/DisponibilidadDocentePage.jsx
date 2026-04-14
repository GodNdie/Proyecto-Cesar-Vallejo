import { useState, useEffect } from 'react';
import axios from 'axios';

function DisponibilidadDocentePage() {
    const [disponibilidad, setDisponibilidad] = useState([]);
    const [cargando, setCargando] = useState(true);

    const bloques = [
        { inicio: '08:00', fin: '10:30', tipo: 'clase' },
        { inicio: '10:30', fin: '12:00', tipo: 'clase' },
        { inicio: '12:00', fin: '12:35', tipo: 'recreo' },
        { inicio: '12:35', fin: '13:55', tipo: 'clase' }
    ];
    const dias = ['Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes'];

    const getAuthHeaders = () => {
        const token = localStorage.getItem('token');
        return { headers: { Authorization: `Bearer ${token}` } };
    };

    useEffect(() => {
        cargarDisponibilidad();
    }, []);

    const cargarDisponibilidad = async () => {
        try {
            const res = await axios.get('http://localhost:3000/api/docente/disponibilidad', getAuthHeaders());
            setDisponibilidad(res.data);
        } catch (error) {
            console.error(error);
        } finally {
            setCargando(false);
        }
    };

    const getCeldaEstado = (dia, horaInicio) => {
        const celda = disponibilidad.find(d => d.dia === dia && d.hora_inicio === horaInicio);
        return celda ? celda.estado_disponibilidad : 'Sin Registrar';
    };

    const toggleEstado = async (dia, bloque) => {
        const estadoActual = getCeldaEstado(dia, bloque.inicio);
        let nuevoEstado = 'Libre';
        
        if (estadoActual === 'Libre') nuevoEstado = 'Ocupado';
        else if (estadoActual === 'Ocupado') nuevoEstado = 'Sin Registrar';

        // Actualización optimista local
        const nuevaDisp = [...disponibilidad.filter(d => !(d.dia === dia && d.hora_inicio === bloque.inicio))];
        if (nuevoEstado !== 'Sin Registrar') {
            nuevaDisp.push({ dia, hora_inicio: bloque.inicio, hora_fin: bloque.fin, estado_disponibilidad: nuevoEstado });
        }
        setDisponibilidad(nuevaDisp);

        try {
            await axios.post('http://localhost:3000/api/docente/disponibilidad', {
                dia: dia,
                hora_inicio: bloque.inicio,
                hora_fin: bloque.fin,
                estado_disponibilidad: nuevoEstado
            }, getAuthHeaders());
        } catch (error) {
            console.error("Error guardando disponibilidad", error);
            cargarDisponibilidad(); // Revertir en caso de fallo
        }
    };

    const renderCeldaColor = (estado) => {
        if (estado === 'Libre') return { bg: '#d4edda', text: '#155724', icon: '✅' }; // Verde
        if (estado === 'Ocupado') return { bg: '#f8d7da', text: '#721c24', icon: '❌' }; // Rojo
        return { bg: '#f8f9fa', text: '#6c757d', icon: '➖' }; // Gris
    };

    if (cargando) return <div className="text-center mt-5"><div className="spinner-border text-primary" /></div>;

    return (
        <div className="container mt-4">
            <h2 className="text-primary mb-2">🗓️ Mi Horario Disponible</h2>
            <p className="text-muted mb-4">
                Haz clic en cada bloque para declarar tu disponibilidad en la semana. 
                El coordinador respetará estos bloques al 100% durante la asignación.
            </p>

            <div className="d-flex gap-3 mb-4">
                <span className="badge p-2" style={{ backgroundColor: '#f8f9fa', color: '#6c757d', border: '1px solid #dee2e6' }}>➖ Sin Registrar (Gris)</span>
                <span className="badge p-2" style={{ backgroundColor: '#d4edda', color: '#155724' }}>✅ Libre (Verde)</span>
                <span className="badge p-2" style={{ backgroundColor: '#f8d7da', color: '#721c24' }}>❌ Ocupado (Rojo)</span>
            </div>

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
                                        const estado = getCeldaEstado(dia, bloque.inicio);
                                        const colores = renderCeldaColor(estado);
                                        return (
                                            <td
                                                key={dia}
                                                style={{ 
                                                    cursor: 'pointer', height: '80px', verticalAlign: 'middle',
                                                    backgroundColor: colores.bg, color: colores.text,
                                                    transition: 'background-color 0.2s ease', userSelect: 'none'
                                                }}
                                                onClick={() => toggleEstado(dia, bloque)}
                                                title="Clic para cambiar estado"
                                            >
                                                <div style={{ fontSize: '1.2rem' }}>{colores.icon}</div>
                                                <div className="fw-bold">{estado}</div>
                                            </td>
                                        )
                                    })
                                )}
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
            
            <div className="mt-4 alert alert-info">
                💡 <b>Nota:</b> Haz clic repetidas veces en un bloque para alternar entre "Libre", "Ocupado" y "Sin Registrar".
            </div>
        </div>
    );
}

export default DisponibilidadDocentePage;
