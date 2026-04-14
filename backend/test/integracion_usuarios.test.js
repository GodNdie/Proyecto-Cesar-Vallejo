const request = require('supertest');
const { fakerES: faker } = require('@faker-js/faker');
const app = require('../index'); 
const db = require('../db');

// Mockeamos la BD para aislar la prueba
jest.mock('../db', () => ({
    query: jest.fn()
}));

// Explicación: Validando el flujo de Autenticación de la I.E. César Vallejo
describe('Pruebas E2E: Flujo de Gestión de Usuarios y Roles', () => {
    
    // Cerramos cualquier proceso abierto después de los test
    afterAll(() => {
        jest.clearAllMocks();
    });

    test('POST /api/login -> Debe autenticar un usuario usando datos dinámicos y retornar código 200', async () => {
        // Generamos Data dinámica con FakerJS
        const correoDinamico = faker.internet.email();
        const passwordDinamica = faker.internet.password();
        const nombreGenerado = faker.person.firstName();
        const apellidoGenerado = faker.person.lastName();

        // Simulamos la respuesta de la base de datos MySQL de la I.E.
        db.query.mockImplementationOnce((sql, params, cb) => {
            cb(null, [{
                id_usuario: faker.number.int({ min: 1, max: 1000 }),
                correo: correoDinamico,
                id_rol: 1, 
                nombre_rol: 'Director', 
                estado: 'Activo',
                nombres: nombreGenerado,
                apellidos: apellidoGenerado
            }]);
        });

        // Disparamos la petición HTTP directamente a Express (Supertest)
        const respuesta = await request(app)
            .post('/api/login')
            .send({
                correo: correoDinamico,
                password: passwordDinamica
            });

        // Verificamos el HTTP Status
        expect(respuesta.status).toBe(200);
        // Analizamos la estructura del Payload JSON
        expect(respuesta.body).toHaveProperty('success', true);
        expect(respuesta.body).toHaveProperty('token');
        expect(respuesta.body.usuario.nombres).toBe(nombreGenerado);
        expect(respuesta.body.usuario.correo).toBe(correoDinamico);
    });

    test('POST /api/login -> Error 401 si se envían credenciales bloqueadas o incorrectas', async () => {
        // Simulamos un array vacío de la DB (usuario incorrecto)
        db.query.mockImplementationOnce((sql, params, cb) => {
            cb(null, []);
        });

        const respuesta = await request(app)
            .post('/api/login')
            .send({
                correo: faker.internet.email(),
                password: faker.internet.password()
            });

        // La API debe proteger devolviendo 401 Unauthorized
        expect(respuesta.status).toBe(401);
        expect(respuesta.body).toHaveProperty('success', false);
    });
});
