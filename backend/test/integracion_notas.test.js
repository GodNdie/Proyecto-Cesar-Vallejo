const request = require('supertest');
const { fakerES: faker } = require('@faker-js/faker');
const app = require('../index');
const db = require('../db');

jest.mock('../db', () => ({
    query: jest.fn()
}));

// Mockeamos la sesión asumiendo que quien dispara el test es un Docente verificado
const jwt = require('jsonwebtoken');
jest.mock('jsonwebtoken', () => ({
    verify: jest.fn((token, secret, cb) => cb(null, { id: 10, rol: 'Docente' }))
}));

// Explicación: Se pone a prueba el núcleo académico, que los profesores logren asentar calificaciones sobre el alumnado.
describe('Pruebas E2E: Flujo de Carga de Calificaciones Bimestrales', () => {

    afterAll(() => {
        jest.clearAllMocks();
    });

    test('POST /api/notas -> El docente registra notas generadas dinámicamente exitosamente (200 OK)', async () => {
        
        // Fase de Faker: Generar 4 notas flotantes aleatorias estrictamente entre 0 y 20
        const nota1 = parseFloat(faker.number.float({ min: 0, max: 20, fractionDigits: 1 }).toFixed(1));
        const nota2 = parseFloat(faker.number.float({ min: 0, max: 20, fractionDigits: 1 }).toFixed(1));
        const nota3 = parseFloat(faker.number.float({ min: 0, max: 20, fractionDigits: 1 }).toFixed(1));
        const nota4 = parseFloat(faker.number.float({ min: 0, max: 20, fractionDigits: 1 }).toFixed(1));
        const promedioAcumulado = parseFloat(((nota1 + nota2 + nota3 + nota4) / 4).toFixed(1));

        // Setup DB: Verificación de si la nota ya existe
        db.query.mockImplementationOnce((sql, params, cb) => cb(null, []));
        // Setup DB: Guardado efectivo en la tabla
        db.query.mockImplementationOnce((sql, params, cb) => cb(null, { insertId: faker.number.int({ min: 100, max: 900 }) }));

        // Ejecutar solicitud E2E
        const respuesta = await request(app)
            .post('/api/notas')
            .set('Authorization', 'Bearer fake_docente_token')
            .send({
                id_alumno: faker.number.int({ min: 1, max: 500 }),
                id_curso: faker.number.int({ min: 1, max: 10 }),
                n1: nota1,
                n2: nota2,
                n3: nota3,
                n4: nota4,
                promedio: promedioAcumulado
            });

        // Verificando API de Express
        expect(respuesta.status).toBe(200);
        expect(respuesta.body).toHaveProperty('success', true);
        expect(respuesta.body.mensaje).toBe('Notas registradas');
    });
});
