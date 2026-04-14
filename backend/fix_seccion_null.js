const mysql = require('mysql2');
const db = mysql.createConnection({
    host: 'localhost',
    user: 'root',
    password: '123456', // CORRECTED CREDENTIALS
    database: 'matriculas' // CORRECTED DB NAME
});

db.connect(err => {
    if (err) { console.error('Error DB:', err); process.exit(1); }
    console.log('Conectado. Reparando alumnos con id_seccion NULL...');

    // Busca alumnos activos sin sección
    const sqlAlumnosSinSeccion = `
        SELECT a.id_alumno, s.nivel_postula, s.grado_postula 
        FROM alumnos a
        JOIN solicitudes_matricula s ON a.id_solicitud = s.id_solicitud
        WHERE a.id_seccion IS NULL AND a.estado_alumno = 'Activo'
    `;

    db.query(sqlAlumnosSinSeccion, (err, alumnos) => {
        if (err) { console.error(err); process.exit(1); }

        if (alumnos.length === 0) {
            console.log('✅ No hay alumnos con id_seccion NULL.');
            process.exit(0);
        }

        console.log(`Encontrados ${alumnos.length} alumnos sin sección.`);

        let procesados = 0;
        alumnos.forEach(alum => {
            const sqlBuscarSeccion = `SELECT id_seccion FROM grados_secciones WHERE nivel = ? AND grado = ? AND seccion = 'A'`;
            db.query(sqlBuscarSeccion, [alum.nivel_postula, alum.grado_postula], (err2, result) => {
                if (result.length > 0) {
                    const idSeccion = result[0].id_seccion;
                    db.query('UPDATE alumnos SET id_seccion = ? WHERE id_alumno = ?', [idSeccion, alum.id_alumno], () => {
                        console.log(`✅ Alumno ${alum.id_alumno} (${alum.grado_postula} ${alum.nivel_postula}) -> Sección ${idSeccion}`);
                        procesados++;
                        if (procesados === alumnos.length) {
                            console.log('Reparación completada.');
                            process.exit(0);
                        }
                    });
                } else {
                    console.log(`⚠️ No se encontró sección A para alumno ${alum.id_alumno}`);
                    procesados++;
                    if (procesados === alumnos.length) process.exit(0);
                }
            });
        });
    });
});
