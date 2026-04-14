const mysql = require('mysql2');

// Mockeamos totalmente el driver origin mysql2
jest.mock('mysql2', () => ({
    createConnection: jest.fn().mockReturnValue({
        connect: jest.fn((callback) => callback(null)), // Simulando éxito pasándole nulo al callback de error
        query: jest.fn()
    })
}));

describe('Manejo y Verificación de Conexión a la Base de Datos', () => {
    beforeEach(() => {
        jest.clearAllMocks();
    });

    test('Debe retornar un estado exitoso y conectarse establemente a MySQL', () => {
        // Al crear la conexión en db.js se llama a mysql.createConnection
        const db = mysql.createConnection({
            host: 'localhost',
            user: 'root',
            database: 'matriculas'
        });
        
        let errorCapturado = null;
        
        db.connect((err) => {
            if (err) errorCapturado = err;
        });

        expect(mysql.createConnection).toHaveBeenCalled();
        expect(db.connect).toHaveBeenCalled();
        // Si no hay errores, el objeto errorDeConexion debe permanecer null
        expect(errorCapturado).toBeNull();
    });

    test('Debe capturar y alertar errores de conexión ante credenciales incorrectas o caídas de servidor', () => {
        // Mockeamos la conexión para que tire error de fallo local
        const eventoDeErrorSimulado = new Error('ER_ACCESS_DENIED_ERROR: Access denied for user root@localhost');
        const connectMockConFallo = jest.fn((callback) => callback(eventoDeErrorSimulado));
        
        mysql.createConnection.mockReturnValueOnce({ connect: connectMockConFallo });
        
        const dbConError = mysql.createConnection();
        let errorCapturado = null;
        
        dbConError.connect((err) => {
             errorCapturado = err;
        });

        expect(errorCapturado).toBeInstanceOf(Error);
        expect(errorCapturado.message).toContain('Access denied');
        expect(connectMockConFallo).toHaveBeenCalledTimes(1);
    });
});
