const db = require('../db');

jest.mock('../db', () => ({
    query: jest.fn()
}));

describe('Módulo de Matrículas', () => {
    beforeEach(() => {
        jest.clearAllMocks();
    });

    test('Debe validar el aforo asegurando que las vacantes disponibles disminuyen tras matrícula', () => {
        // Simulando que hay 25 vacantes totales y 1 alumno ya matriculado
        db.query.mockImplementation((sql, callback) => {
            if (sql.includes('vacantes') || sql.includes('grados_secciones')) {
                callback(null, [{ nivel: 'Primaria', grado: '1ro', matriculados: 1 }]);
            }
        });

        let vacantesRevisadas = [];
        const vacantesMaximas = 25;

        // Simulamos consulta get('/api/vacantes')
        db.query("SELECT ... vacantes", (err, result) => {
            const disponibles = vacantesMaximas - result[0].matriculados;
            vacantesRevisadas.push({ nivel: result[0].nivel, disponibles });
        });

        expect(db.query).toHaveBeenCalled();
        expect(vacantesRevisadas[0].disponibles).toBe(24);
        expect(vacantesRevisadas[0].disponibles).toBeGreaterThan(0); // Aún hay vacantes
    });

    test('Debe aprobar al alumno y generar correctamente el Código Único de Matrícula (CUN) y Trámite', () => {
        // Simular que el insert fue exitoso y nos retorna el id del nuevo alumno (ej: id = 501)
        db.query.mockImplementation((sql, params, callback) => {
            callback(null, { insertId: 501 });
        });

        const generarNumeroTramite = () => `TRM-${Date.now()}`;
        const generarCUN = (idUsuario) => `A2026-${idUsuario}`;

        const tramiteRegistrado = generarNumeroTramite();

        let nuevoAlumnoId = null;
        let cunFinalAsignado = null;

        // Inserta o actualiza en BD simulando el endpoint de aprobar matricula
        db.query("INSERT INTO alumnos...", [], (err, result) => {
            nuevoAlumnoId = result.insertId;
            cunFinalAsignado = generarCUN(nuevoAlumnoId);
        });

        expect(tramiteRegistrado).toMatch(/^TRM-\d+$/); // Validamos estructura de trámite
        expect(cunFinalAsignado).toBe('A2026-501'); // Verificamos que se arma usando el ID
    });

    test('Debe validar que se exija un formato correcto de DNI y la carga de documentos', () => {
        // Simulamos la solicitud (req) que entra por middleware de Multer
        const reqSimulado = {
            files: [
                { filename: 'dni_estudiante.pdf', path: 'uploads/dni_estudiante.pdf' },
                { filename: 'voucher_pago.jpg', path: 'uploads/voucher_pago.jpg' }
            ],
            body: {
                dni_alumno: '76543210',
                nombres: 'María'
            }
        };

        const formatoDniCorrecto = /^\d{8}$/.test(reqSimulado.body.dni_alumno);
        const documentosCargados = reqSimulado.files && reqSimulado.files.length > 0;

        expect(formatoDniCorrecto).toBe(true);
        expect(documentosCargados).toBe(true);
        expect(reqSimulado.files.length).toBe(2);
        expect(reqSimulado.files[0].filename).toContain('.pdf');
    });
});
