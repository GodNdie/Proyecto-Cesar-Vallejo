const request = require('supertest');
const { fakerES: faker } = require('@faker-js/faker');
const app = require('../index');
const db = require('../db');

jest.mock('../db', () => ({
    query: jest.fn()
}));

// Mockeamos la validación del Token para simular que somos un Padre logueado
const jwt = require('jsonwebtoken');
jest.mock('jsonwebtoken', () => ({
    verify: jest.fn((token, secret, cb) => cb(null, { id: 1, rol: 'Padre' }))
}));

// Explicación: Evaluando que el apoderado logre presentar solicitudes de Matrícula (I.E. César Vallejo)
describe('Pruebas E2E: Flujo Integral de Inscripción y Matrículas', () => {

    afterAll(() => {
        jest.clearAllMocks();
    });

    test('POST /api/matricula -> El Padre envía documentos y DNI correcto, devolviendo estado 200', async () => {
        // Datos Falsos: DNI exacto de 8 cifras, Monto Random
        const dniAlumnoGenerado = faker.string.numeric(8);
        const montoPago = faker.finance.amount({ min: 100, max: 300, dec: 2 });
        const nroVoucher = faker.finance.routingNumber();

        // 1. DNI check
        db.query.mockImplementationOnce((sql, params, cb) => cb(null, []));
        // 2. Insert en solicitudes_matricula
        db.query.mockImplementationOnce((sql, params, cb) => cb(null, { insertId: faker.number.int({ min: 1, max: 999 }) }));
        // 3. Insert de documentos matricula (DNI/Voucher)
        db.query.mockImplementationOnce((sql, params, cb) => cb(null, {}));
        // 4. Inserción de notificación hacia la Secretaria
        db.query.mockImplementationOnce((sql, cb) => {
            if (typeof cb === 'function') cb(null, [{ id_usuario: 5 }]);
        });

        // Disparamos POST adjuntando todos los campos y archivos ficticios vía multipart/form-data
        const respuesta = await request(app)
            .post('/api/matricula')
            .set('Authorization', 'Bearer token_del_padre')
            .field('id_padre', faker.number.int({ min: 1, max: 100 }))
            .field('dni_alumno', dniAlumnoGenerado)
            .field('nombres', faker.person.firstName())
            .field('apellidos', faker.person.lastName())
            .field('nivel', faker.helpers.arrayElement(['Primaria', 'Secundaria']))
            .field('grado', faker.helpers.arrayElement(['1ro', '2do', '3ro']))
            .field('monto_matricula', montoPago)
            .field('voucher_numero', nroVoucher)
            // Simulamos el envío físico de documentos cargados (Buffer)
            .attach('documentos', Buffer.from('PDF simulado de DNI'), 'dni_padre.pdf')
            .attach('documentos', Buffer.from('Foto JPG del Voucher'), 'voucher.jpg');

        // Evaluamos si Multer y la API lo procesaron correctamente
        expect(respuesta.status).toBe(200);
        expect(respuesta.body).toHaveProperty('success', true);
        expect(respuesta.body).toHaveProperty('nro_tramite');
        expect(respuesta.body.nro_tramite).toContain('TRM-');
    });

    test('POST /api/matricula -> DNI incorrecto bloquea el flujo y debe devolver 400', async () => {
        // Comprobaremos que el middleware detenga DNI menor a 8 cifras
        const respuesta = await request(app)
            .post('/api/matricula')
            .set('Authorization', 'Bearer token_del_padre')
            .field('dni_alumno', '123') // 3 cifras intencional
            .attach('documentos', Buffer.from('PDF falso'), 'archivo.pdf');

        expect(respuesta.status).toBe(400);
        expect(respuesta.body.mensaje).toContain('DNI alumno debe tener 8 números');
    });
});
