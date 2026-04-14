import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import axios from 'axios';

// ─── CALENDARIO ACADÉMICO 2026 ────────────────────────────────────────────────
const BIMESTRES = [
    {
        numero: 1,
        nombre: '1er Bimestre',
        color: '#22c55e',
        inicioClases:     new Date('2026-03-16'),
        finClases:        new Date('2026-05-16'),
        evalInicio:       new Date('2026-05-17'),
        evalFin:          new Date('2026-05-23T23:59:59'),
        modifInicio:      new Date('2026-05-24'),
        modifFin:         new Date('2026-05-30T23:59:59'),
    },
    {
        numero: 2,
        nombre: '2do Bimestre',
        color: '#3b82f6',
        inicioClases:     new Date('2026-05-31'),
        finClases:        new Date('2026-07-31'),
        evalInicio:       new Date('2026-08-01'),
        evalFin:          new Date('2026-08-07T23:59:59'),
        modifInicio:      new Date('2026-08-08'),
        modifFin:         new Date('2026-08-14T23:59:59'),
    },
    {
        numero: 3,
        nombre: '3er Bimestre',
        color: '#eab308',
        inicioClases:     new Date('2026-08-15'),
        finClases:        new Date('2026-10-15'),
        evalInicio:       new Date('2026-10-16'),
        evalFin:          new Date('2026-10-22T23:59:59'),
        modifInicio:      new Date('2026-10-23'),
        modifFin:         new Date('2026-10-29T23:59:59'),
    },
    {
        numero: 4,
        nombre: '4to Bimestre',
        color: '#ef4444',
        inicioClases:     new Date('2026-10-30'),
        finClases:        new Date('2026-12-09'),
        evalInicio:       new Date('2026-12-10'),
        evalFin:          new Date('2026-12-16T23:59:59'),
        modifInicio:      new Date('2026-12-17'),
        modifFin:         new Date('2026-12-23T23:59:59'),
    },
];

// Determina el estado actual respecto al calendario
function calcularEstadoActual() {
    const ahora = new Date();

    for (const b of BIMESTRES) {
        if (ahora >= b.evalInicio && ahora <= b.modifFin) {
            const enEval  = ahora >= b.evalInicio  && ahora <= b.evalFin;
            const enModif = ahora >= b.modifInicio && ahora <= b.modifFin;
            return {
                bimestre: b,
                enEval,
                enModif,
                habilitado: true,
                soloLectura: enModif && !enEval, // en período modificación también puede editar
            };
        }
    }

    // Fuera de toda ventana — encontrar el próximo bimestre con evaluación
    const proximo = BIMESTRES.find(b => new Date() < b.evalInicio);
    return {
        bimestre: proximo || null,
        enEval: false,
        enModif: false,
        habilitado: false,
        soloLectura: false,
    };
}

function formatFecha(fecha) {
    return fecha.toLocaleDateString('es-PE', {
        weekday: 'long', day: '2-digit', month: 'long', year: 'numeric'
    });
}
// ─────────────────────────────────────────────────────────────────────────────

function NotasPage() {
    const { id_carga } = useParams();
    const [alumnos, setAlumnos] = useState([]);
    const [estadoCal, setEstadoCal] = useState(null);
    const [erroresNota, setErroresNota] = useState({});
    const navigate = useNavigate();

    useEffect(() => {
        setEstadoCal(calcularEstadoActual());
        cargarAlumnos();
    }, [id_carga]);

    const cargarAlumnos = async () => {
        try {
            const res = await axios.get(`http://localhost:3000/api/curso/${id_carga}/alumnos`);
            setAlumnos(res.data.map(al => ({
                ...al,
                nota1: al.nota1 ?? '',
                nota2: al.nota2 ?? '',
                nota3: al.nota3 ?? '',
                nota4: al.nota4 ?? '',
                nota_final: al.nota_final ?? ''
            })));
        } catch (error) {
            console.error(error);
        }
    };

    const handleNotaChange = (index, campo, valor) => {
        const errorKey = `${index}-${campo}`;
        const num = parseFloat(valor);

        if (valor !== '' && (isNaN(num) || num < 0 || num > 20)) {
            setErroresNota(prev => ({
                ...prev,
                [errorKey]: num > 20 ? 'Máx. 20' : 'Mín. 0'
            }));
            return;
        }

        setErroresNota(prev => {
            const sig = { ...prev };
            delete sig[errorKey];
            return sig;
        });

        const nuevos = [...alumnos];
        nuevos[index][campo] = valor;
        const n1 = parseFloat(nuevos[index].nota1) || 0;
        const n2 = parseFloat(nuevos[index].nota2) || 0;
        const n3 = parseFloat(nuevos[index].nota3) || 0;
        const n4 = parseFloat(nuevos[index].nota4) || 0;
        nuevos[index].nota_final = ((n1 + n2 + n3 + n4) / 4).toFixed(2);
        setAlumnos(nuevos);
    };

    const guardarNotas = async (alumno) => {
        if (!estadoCal?.habilitado) return;
        try {
            await axios.post('http://localhost:3000/api/notas', {
                id_alumno: alumno.id_alumno,
                id_curso:  alumno.id_curso,
                n1: alumno.nota1 || null,
                n2: alumno.nota2 || null,
                n3: alumno.nota3 || null,
                n4: alumno.nota4 || null,
                promedio: alumno.nota_final
            });
        } catch {
            alert('Error al guardar las notas. Intente nuevamente.');
        }
    };

    const bloqueado = !estadoCal?.habilitado;

    return (
        <div className="container mt-4">
            <button onClick={() => navigate('/mis-cursos')} className="btn btn-secondary mb-3">⬅ Volver</button>

            {/* ── Calendario de bimestres ── */}
            <div className="card shadow-sm border-0 mb-4">
                <div className="card-header fw-bold" style={{ background: '#f8f9fa' }}>
                    📅 Calendario Académico 2026 — Ventanas de Evaluación
                </div>
                <div className="card-body p-0">
                    <div className="table-responsive">
                        <table className="table table-sm mb-0 text-center align-middle" style={{ fontSize: '0.82rem' }}>
                            <thead style={{ background: '#023e8a', color: '#fff' }}>
                                <tr>
                                    <th className="text-start ps-3">Bimestre</th>
                                    <th>Inicio Clases</th>
                                    <th>Fin Clases</th>
                                    <th>Evaluación (Inicio)</th>
                                    <th>Evaluación (Fin)</th>
                                    <th>Modificación (Inicio)</th>
                                    <th>Modificación (Fin)</th>
                                </tr>
                            </thead>
                            <tbody>
                                {BIMESTRES.map(b => {
                                    const activo = estadoCal?.bimestre?.numero === b.numero && estadoCal?.habilitado;
                                    return (
                                        <tr key={b.numero} style={{ background: activo ? '#e0f7e9' : undefined, fontWeight: activo ? 700 : undefined }}>
                                            <td className="text-start ps-3">
                                                <span style={{ display: 'inline-block', width: 10, height: 10, borderRadius: '50%', background: b.color, marginRight: 6 }} />
                                                {b.nombre}
                                                {activo && <span className="badge bg-success ms-2">ACTIVO</span>}
                                            </td>
                                            <td>{b.inicioClases.toLocaleDateString('es-PE', { day: '2-digit', month: 'short' })}</td>
                                            <td>{b.finClases.toLocaleDateString('es-PE', { day: '2-digit', month: 'short' })}</td>
                                            <td style={{ background: '#d1fae5' }}>{b.evalInicio.toLocaleDateString('es-PE', { day: '2-digit', month: 'short' })}</td>
                                            <td style={{ background: '#d1fae5' }}>{b.evalFin.toLocaleDateString('es-PE', { day: '2-digit', month: 'short' })}</td>
                                            <td style={{ background: '#fef9c3' }}>{b.modifInicio.toLocaleDateString('es-PE', { day: '2-digit', month: 'short' })}</td>
                                            <td style={{ background: '#fef9c3' }}>{b.modifFin.toLocaleDateString('es-PE', { day: '2-digit', month: 'short' })}</td>
                                        </tr>
                                    );
                                })}
                            </tbody>
                        </table>
                    </div>
                </div>
            </div>

            {/* ── Alerta de estado ── */}
            {estadoCal && (
                bloqueado ? (
                    <div className="alert alert-danger d-flex gap-3 align-items-start mb-4">
                        <span style={{ fontSize: '2rem' }}>🔒</span>
                        <div>
                            <strong>Ingreso de notas no disponible en este momento.</strong><br />
                            {estadoCal.bimestre ? (
                                <small>
                                    El próximo período de evaluación es el <strong>{estadoCal.bimestre.nombre}</strong>:<br />
                                    📝 Evaluación: del <strong>{formatFecha(estadoCal.bimestre.evalInicio)}</strong> al <strong>{formatFecha(estadoCal.bimestre.evalFin)}</strong><br />
                                    ✏️ Modificación: del <strong>{formatFecha(estadoCal.bimestre.modifInicio)}</strong> al <strong>{formatFecha(estadoCal.bimestre.modifFin)}</strong>
                                </small>
                            ) : (
                                <small>No hay períodos de evaluación próximos programados.</small>
                            )}
                        </div>
                    </div>
                ) : estadoCal.enEval ? (
                    <div className="alert alert-success d-flex gap-2 align-items-center mb-4">
                        <span style={{ fontSize: '1.4rem' }}>✅</span>
                        <div>
                            <strong>Período de evaluación activo — {estadoCal.bimestre.nombre}</strong><br />
                            <small>Puedes ingresar y guardar notas hasta el <strong>{formatFecha(estadoCal.bimestre.evalFin)}</strong>.</small>
                        </div>
                    </div>
                ) : (
                    <div className="alert alert-warning d-flex gap-2 align-items-center mb-4">
                        <span style={{ fontSize: '1.4rem' }}>✏️</span>
                        <div>
                            <strong>Período de modificación — {estadoCal.bimestre.nombre}</strong><br />
                            <small>Solo se permiten modificaciones hasta el <strong>{formatFecha(estadoCal.bimestre.modifFin)}</strong>.</small>
                        </div>
                    </div>
                )
            )}

            {/* ── Tabla de notas ── */}
            <div className="card shadow border-0">
                <div className="card-header bg-primary text-white d-flex justify-content-between align-items-center flex-wrap gap-2">
                    <h4 className="mb-0">📝 Registro de Evaluaciones (4 Notas)</h4>
                    <small style={{ opacity: 0.9 }}>Notas de 0 a 20 — promedio automático</small>
                </div>
                <div className="card-body">
                    <div className="table-responsive">
                        <table className="table table-hover align-middle">
                            <thead className="table-light">
                                <tr className="text-center">
                                    <th className="text-start">Alumno</th>
                                    <th style={{ width: '90px' }}>N1 (25%)</th>
                                    <th style={{ width: '90px' }}>N2 (25%)</th>
                                    <th style={{ width: '90px' }}>N3 (25%)</th>
                                    <th style={{ width: '90px' }}>N4 (25%)</th>
                                    <th style={{ width: '100px' }}>Promedio</th>
                                    <th>Estado</th>
                                </tr>
                            </thead>
                            <tbody>
                                {alumnos.map((alumno, index) => (
                                    <tr key={alumno.id_alumno}>
                                        <td>
                                            <div className="fw-bold">{alumno.apellido_alumno}, {alumno.nombre_alumno}</div>
                                        </td>

                                        {['nota1', 'nota2', 'nota3', 'nota4'].map((campo) => {
                                            const errorKey = `${index}-${campo}`;
                                            const tieneError = !!erroresNota[errorKey];
                                            return (
                                                <td key={campo} className="text-center">
                                                    <input
                                                        type="number"
                                                        className={`form-control text-center p-1 ${tieneError ? 'border-danger' : ''}`}
                                                        min="0" max="20" step="0.01"
                                                        value={alumno[campo]}
                                                        onChange={(e) => handleNotaChange(index, campo, e.target.value)}
                                                        onBlur={() => guardarNotas(alumno)}
                                                        disabled={bloqueado}
                                                        style={{
                                                            backgroundColor: bloqueado ? '#f8f9fa' : undefined,
                                                            cursor: bloqueado ? 'not-allowed' : undefined,
                                                            borderColor: tieneError ? '#dc3545' : undefined,
                                                        }}
                                                        title={bloqueado ? 'No disponible en este período' : 'Nota entre 0 y 20'}
                                                    />
                                                    {tieneError && (
                                                        <div style={{ color: '#dc3545', fontSize: '0.7rem', marginTop: '2px' }}>
                                                            {erroresNota[errorKey]}
                                                        </div>
                                                    )}
                                                </td>
                                            );
                                        })}

                                        <td>
                                            <input
                                                type="text"
                                                className={`form-control text-center fw-bold bg-light ${
                                                    alumno.nota_final >= 12.5 && alumno.nota_final > 0 ? 'text-success' :
                                                    alumno.nota_final > 0 ? 'text-danger' : ''
                                                }`}
                                                value={alumno.nota_final}
                                                readOnly
                                            />
                                        </td>

                                        <td className="text-center">
                                            {alumno.nota_final >= 12.5
                                                ? <span className="badge bg-success">Aprobado</span>
                                                : alumno.nota_final > 0
                                                    ? <span className="badge bg-danger">Desaprobado</span>
                                                    : <span className="badge bg-secondary">—</span>
                                            }
                                        </td>
                                    </tr>
                                ))}
                                {alumnos.length === 0 && (
                                    <tr>
                                        <td colSpan={7} className="text-center text-muted py-4">
                                            No hay alumnos registrados en este curso.
                                        </td>
                                    </tr>
                                )}
                            </tbody>
                        </table>
                    </div>
                </div>
            </div>
        </div>
    );
}

export default NotasPage;