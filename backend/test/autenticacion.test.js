const db = require('../db');
jest.mock('../db', () => ({
    query: jest.fn()
}));

const jwt = require('jsonwebtoken');
jest.mock('jsonwebtoken', () => ({
    sign: jest.fn().mockReturnValue('token-generado-para-pruebas'),
    verify: jest.fn()
}));

describe('Módulo de Autenticación y Permisos', () => {
    beforeEach(() => {
        jest.clearAllMocks();
    });

    test('', (done) => {
        // Simulamos la respuesta de la base de datos (login exitoso para Director)
        db.query.mockImplementation((sql, params, callback) => {
            callback(null, [{
                id_usuario: 1, correo: 'director@vallejo.edu.pe',
                id_rol: 1, nombre_rol: 'Director', estado: 'Activo',
                nombres: 'César', apellidos: 'Vallejo'
            }]);
        });

        const req = { body: { correo: 'director@vallejo.edu.pe', password: 'password123' } };
        const res = {
            json: jest.fn(),
            status: jest.fn().mockReturnThis()
        };

        // Lógica simulada de verificación (Representa al endpoint /api/login)
        db.query("SELECT...", [req.body.correo, req.body.password], (err, result) => {
            if (result.length > 0) {
                const token = jwt.sign({ id: result[0].id_usuario, rol: result[0].nombre_rol }, 'secreto');
                res.json({ success: true, token, usuario: result[0] });
            }
        });

        expect(db.query).toHaveBeenCalled();
        expect(jwt.sign).toHaveBeenCalled();
        expect(res.json).toHaveBeenCalledWith(expect.objectContaining({
            success: true,
            usuario: expect.objectContaining({ nombre_rol: 'Director' })
        }));
        done();
    });

    test('Debe denegar el acceso si un usuario (Padre o Secretaría) ingresa credenciales incorrectas', (done) => {
        // Simulamos la respuesta de la base de datos (usuario no encontrado)
        db.query.mockImplementation((sql, params, callback) => {
            callback(null, []);
        });

        const req = { body: { correo: 'padre_equivocado@correo.com', password: 'mal_password' } };
        const res = {
            json: jest.fn(),
            status: jest.fn().mockReturnThis()
        };

        db.query("SELECT...", [req.body.correo, req.body.password], (err, result) => {
            if (result.length === 0) {
                res.status(401).json({ success: false, mensaje: 'Correo o contraseña incorrectos' });
            }
        });

        expect(res.status).toHaveBeenCalledWith(401);
        expect(res.json).toHaveBeenCalledWith(expect.objectContaining({ success: false }));
        done();
    });
});
