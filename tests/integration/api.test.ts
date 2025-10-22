import request from 'supertest';
import express from 'express';
import { initDatabase, closeDatabase, getDatabase } from '../../src/database/db';
import policyRoutes from '../../src/routes/policy.routes';
import { errorHandler, notFoundHandler } from '../../src/middlewares/error.middleware';

const app = express();
app.use(express.json());
app.use('/api/policies', policyRoutes);
app.use(notFoundHandler);
app.use(errorHandler);

describe('API Endpoints - Integration Tests', () => {
  let createdPolicyId: string;

  beforeAll(async () => {
    await initDatabase();
  });

  afterAll(() => {
    closeDatabase();
  });

  beforeEach(() => {
    // Limpiar base de datos antes de cada test
    const db = getDatabase();
    db.exec('DELETE FROM policies');
  });

  describe('POST /api/policies', () => {
    test('debe crear una póliza válida', async () => {
      const response = await request(app)
        .post('/api/policies')
        .send({
          rutTitular: '11111111-1',
          fechaEmision: '2025-10-22',
          planSalud: 'FONASA',
          prima: 50000
        })
        .expect(201);

      expect(response.body.success).toBe(true);
      expect(response.body.data).toHaveProperty('id');
      expect(response.body.data.rutTitular).toBe('11111111-1');
      expect(response.body.data.estado).toBe('emitida');

      createdPolicyId = response.body.data.id;
    });

    test('debe rechazar póliza con RUT inválido', async () => {
      const response = await request(app)
        .post('/api/policies')
        .send({
          rutTitular: '12345678-0',
          fechaEmision: '2025-10-22',
          planSalud: 'FONASA',
          prima: 50000
        })
        .expect(400);

      expect(response.body.error).toBe('Error de validación');
      expect(response.body.details).toContain('El RUT del titular no es válido');
    });

    test('debe rechazar póliza sin campos requeridos', async () => {
      const response = await request(app)
        .post('/api/policies')
        .send({
          rutTitular: '11111111-1'
        })
        .expect(400);

      expect(response.body.error).toBe('Error de validación');
    });

    test('debe rechazar fecha en formato inválido', async () => {
      const response = await request(app)
        .post('/api/policies')
        .send({
          rutTitular: '11111111-1',
          fechaEmision: '22/10/2025',
          planSalud: 'FONASA',
          prima: 50000
        })
        .expect(400);

      expect(response.body.details).toContain('La fecha de emisión debe estar en formato ISO (YYYY-MM-DD)');
    });

    test('debe rechazar plan de salud inválido', async () => {
      const response = await request(app)
        .post('/api/policies')
        .send({
          rutTitular: '11111111-1',
          fechaEmision: '2025-10-22',
          planSalud: 'INVALIDO',
          prima: 50000
        })
        .expect(400);

      expect(response.body.details).toContain('El plan de salud debe ser: ISAPRE, FONASA, PARTICULAR o COMPLEMENTARIO');
    });

    test('debe rechazar prima negativa', async () => {
      const response = await request(app)
        .post('/api/policies')
        .send({
          rutTitular: '11111111-1',
          fechaEmision: '2025-10-22',
          planSalud: 'FONASA',
          prima: -1000
        })
        .expect(400);

      expect(response.body.details).toContain('La prima debe ser un número positivo menor a 10.000.000');
    });

    test('debe aceptar estado inicial personalizado', async () => {
      const response = await request(app)
        .post('/api/policies')
        .send({
          rutTitular: '11111111-1',
          fechaEmision: '2025-10-22',
          planSalud: 'ISAPRE',
          prima: 120000,
          estado: 'activa'
        })
        .expect(201);

      expect(response.body.data.estado).toBe('activa');
    });
  });

  describe('GET /api/policies', () => {
    beforeEach(async () => {
      // Crear pólizas de prueba
      await request(app).post('/api/policies').send({
        rutTitular: '11111111-1',
        fechaEmision: '2025-10-22',
        planSalud: 'FONASA',
        prima: 50000,
        estado: 'emitida'
      });

      await request(app).post('/api/policies').send({
        rutTitular: '22222222-2',
        fechaEmision: '2025-10-20',
        planSalud: 'ISAPRE',
        prima: 120000,
        estado: 'activa'
      });

      await request(app).post('/api/policies').send({
        rutTitular: '33333333-3',
        fechaEmision: '2025-10-21',
        planSalud: 'PARTICULAR',
        prima: 80000,
        estado: 'anulada'
      });
    });

    test('debe listar todas las pólizas', async () => {
      const response = await request(app)
        .get('/api/policies')
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(response.body.count).toBe(3);
      expect(response.body.data).toHaveLength(3);
    });

    test('debe filtrar por estado', async () => {
      const response = await request(app)
        .get('/api/policies?estado=activa')
        .expect(200);

      expect(response.body.count).toBe(1);
      expect(response.body.data[0].estado).toBe('activa');
    });

    test('debe filtrar por fecha exacta', async () => {
      const response = await request(app)
        .get('/api/policies?fechaEmision=2025-10-22')
        .expect(200);

      expect(response.body.count).toBe(1);
      expect(response.body.data[0].fechaEmision).toBe('2025-10-22');
    });

    test('debe filtrar por rango de fechas', async () => {
      const response = await request(app)
        .get('/api/policies?fechaDesde=2025-10-20&fechaHasta=2025-10-21')
        .expect(200);

      expect(response.body.count).toBe(2);
    });

    test('debe rechazar estado inválido en query', async () => {
      const response = await request(app)
        .get('/api/policies?estado=invalido')
        .expect(400);

      expect(response.body.error).toBe('Error de validación');
    });

    test('debe retornar array vacío si no hay resultados', async () => {
      const response = await request(app)
        .get('/api/policies?estado=activa&fechaEmision=2025-01-01')
        .expect(200);

      expect(response.body.count).toBe(0);
      expect(response.body.data).toHaveLength(0);
    });
  });

  describe('GET /api/policies/:id', () => {
    let policyId: string;

    beforeEach(async () => {
      const response = await request(app).post('/api/policies').send({
        rutTitular: '11111111-1',
        fechaEmision: '2025-10-22',
        planSalud: 'FONASA',
        prima: 50000
      });
      policyId = response.body.data.id;
    });

    test('debe obtener una póliza por ID', async () => {
      const response = await request(app)
        .get(`/api/policies/${policyId}`)
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(response.body.data.id).toBe(policyId);
      expect(response.body.data.rutTitular).toBe('11111111-1');
    });

    test('debe retornar 404 si la póliza no existe', async () => {
      const response = await request(app)
        .get('/api/policies/00000000-0000-0000-0000-000000000000')
        .expect(404);

      expect(response.body.success).toBe(false);
      expect(response.body.error).toBe('Póliza no encontrada');
    });
  });

  describe('PUT /api/policies/:id/status', () => {
    let emitidaId: string;
    let activaId: string;
    let anuladaId: string;

    beforeEach(async () => {
      const res1 = await request(app).post('/api/policies').send({
        rutTitular: '11111111-1',
        fechaEmision: '2025-10-22',
        planSalud: 'FONASA',
        prima: 50000,
        estado: 'emitida'
      });
      emitidaId = res1.body.data.id;

      const res2 = await request(app).post('/api/policies').send({
        rutTitular: '22222222-2',
        fechaEmision: '2025-10-22',
        planSalud: 'ISAPRE',
        prima: 120000,
        estado: 'activa'
      });
      activaId = res2.body.data.id;

      const res3 = await request(app).post('/api/policies').send({
        rutTitular: '33333333-3',
        fechaEmision: '2025-10-22',
        planSalud: 'PARTICULAR',
        prima: 80000,
        estado: 'anulada'
      });
      anuladaId = res3.body.data.id;
    });

    test('debe actualizar de emitida a activa', async () => {
      const response = await request(app)
        .put(`/api/policies/${emitidaId}/status`)
        .send({ estado: 'activa' })
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(response.body.data.estado).toBe('activa');
    });

    test('debe actualizar de emitida a anulada', async () => {
      const response = await request(app)
        .put(`/api/policies/${emitidaId}/status`)
        .send({ estado: 'anulada' })
        .expect(200);

      expect(response.body.data.estado).toBe('anulada');
    });

    test('debe actualizar de activa a anulada', async () => {
      const response = await request(app)
        .put(`/api/policies/${activaId}/status`)
        .send({ estado: 'anulada' })
        .expect(200);

      expect(response.body.data.estado).toBe('anulada');
    });

    test('debe rechazar transición inválida', async () => {
      const response = await request(app)
        .put(`/api/policies/${anuladaId}/status`)
        .send({ estado: 'activa' })
        .expect(400);

      expect(response.body.success).toBe(false);
      expect(response.body.error).toBe('Transición de estado inválida');
    });

    test('debe rechazar estado inválido', async () => {
      const response = await request(app)
        .put(`/api/policies/${emitidaId}/status`)
        .send({ estado: 'invalido' })
        .expect(400);

      expect(response.body.error).toBe('Error de validación');
    });

    test('debe rechazar request sin estado', async () => {
      const response = await request(app)
        .put(`/api/policies/${emitidaId}/status`)
        .send({})
        .expect(400);

      expect(response.body.details).toContain('El campo estado es requerido');
    });

    test('debe retornar 404 si la póliza no existe', async () => {
      const response = await request(app)
        .put('/api/policies/00000000-0000-0000-0000-000000000000/status')
        .send({ estado: 'activa' })
        .expect(404);

      expect(response.body.error).toBe('Póliza no encontrada');
    });
  });

  describe('Rutas no existentes', () => {
    test('debe retornar 404 para ruta no existente', async () => {
      const response = await request(app)
        .get('/api/policies/inexistente/ruta')
        .expect(404);

      expect(response.body.error).toBe('Recurso no encontrado');
    });
  });
});
