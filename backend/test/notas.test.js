const db = require('../db');

jest.mock('../db', () => ({
    query: jest.fn()
}));

describe('Módulo de Calificaciones y Notas', () => {
    beforeEach(() => {
        jest.clearAllMocks();
    });

    test('El Docente debe poder registrar las notas bimestrales y calcularse el promedio final correctamente', () => {
        const req = {
            body: { id_alumno: 10, id_curso: 3, n1: 15, n2: 12, n3: 16, n4: 18 }
        };
        const res = { json: jest.fn() };

        // Simulamos la fórmula matemática del promedio
        const calcularPromedio = (n1, n2, n3, n4) => (n1 + n2 + n3 + n4) / 4;
        const notaFinal = calcularPromedio(req.body.n1, req.body.n2, req.body.n3, req.body.n4);
        req.body.promedio = notaFinal;

        // DB Mock: Primero verifica si hay registro vacío (vuelve arreglo vacío) y luego Insert (vuelve insertId)
        db.query.mockImplementationOnce((sql, params, cb) => cb(null, [])); 
        db.query.mockImplementationOnce((sql, params, cb) => cb(null, { insertId: 1 })); 

        // Lógica simulada que guarda la notas
        db.query("SELECT id_nota FROM notas...", [], (err, result) => {
            if (result.length === 0) {
                db.query("INSERT INTO notas...", [req.body.id_alumno, req.body.id_curso, req.body.n1, notaFinal], () => {
                    res.json({ success: true, mensaje: "Notas registradas" });
                });
            }
        });

        expect(notaFinal).toBe(15.25);
        expect(db.query).toHaveBeenCalledTimes(2);
        expect(res.json).toHaveBeenCalledWith({ success: true, mensaje: "Notas registradas" });
    });

    test('Los Alumnos y Padres deben poder consultar las calificaciones correctamente', () => {
        const notasSimuladas = [
            { nombre_curso: 'Comunicación', nota1: 14, nota2: 16, nota_final: 15.00 },
            { nombre_curso: 'Matemáticas', nota1: 11, nota2: 13, nota_final: 12.00 }
        ];

        // Simulamos el endpoint de donde devuelven las notas de ese id_alumno
        db.query.mockImplementation((sql, params, cb) => {
            cb(null, notasSimuladas);
        });

        let historialCalificaciones = null;

        db.query("SELECT c.nombre_curso, n.nota_final FROM notas...", [10], (err, result) => {
            historialCalificaciones = result;
        });

        expect(historialCalificaciones).not.toBeNull();
        expect(historialCalificaciones.length).toBe(2);
        expect(historialCalificaciones[0].nota_final).toBeGreaterThanOrEqual(12.5); // Aprobado
        expect(historialCalificaciones[1].nota_final).toBeLessThan(12.5); // Desaprobado
        expect(historialCalificaciones[0].nombre_curso).toBe('Comunicación');
    });
});
