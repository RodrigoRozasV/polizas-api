import { PolicyRepository } from '../../src/repositories/PolicyRepository';
import { initDatabase, closeDatabase, getDatabase } from '../../src/database/db';
import { PolicyStatus } from '../../src/interfaces/Policy';

describe('PolicyRepository', () => {
  let repository: PolicyRepository;

  beforeAll(async () => {
    await initDatabase();
    repository = new PolicyRepository();
  });

  afterAll(() => {
    closeDatabase();
  });

  beforeEach(() => {
    // Limpiar la base de datos antes de cada test
    const db = getDatabase();
    db.exec('DELETE FROM policies');
  });

  describe('create', () => {
    test('debe crear una póliza con todos los campos', () => {
      const policyData = {
        rutTitular: '11111111-1',
        fechaEmision: '2025-10-22',
        planSalud: 'FONASA',
        prima: 50000,
        estado: 'emitida' as PolicyStatus
      };

      const result = repository.create(policyData);

      expect(result).toMatchObject({
        rutTitular: '11111111-1',
        fechaEmision: '2025-10-22',
        planSalud: 'FONASA',
        prima: 50000,
        estado: 'emitida'
      });
      expect(result.id).toBeDefined();
      expect(result.createdAt).toBeDefined();
      expect(result.updatedAt).toBeDefined();
    });

    test('debe asignar estado "emitida" por defecto si no se especifica', () => {
      const policyData = {
        rutTitular: '11111111-1',
        fechaEmision: '2025-10-22',
        planSalud: 'ISAPRE',
        prima: 120000
      };

      const result = repository.create(policyData);

      expect(result.estado).toBe('emitida');
    });

    test('debe generar un UUID único para cada póliza', () => {
      const policyData = {
        rutTitular: '11111111-1',
        fechaEmision: '2025-10-22',
        planSalud: 'FONASA',
        prima: 50000
      };

      const policy1 = repository.create(policyData);
      const policy2 = repository.create(policyData);

      expect(policy1.id).not.toBe(policy2.id);
      expect(policy1.id).toMatch(/^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i);
    });
  });

  describe('findAll', () => {
    beforeEach(() => {
      // Crear pólizas de prueba
      repository.create({
        rutTitular: '11111111-1',
        fechaEmision: '2025-10-22',
        planSalud: 'FONASA',
        prima: 50000,
        estado: 'emitida'
      });

      repository.create({
        rutTitular: '22222222-2',
        fechaEmision: '2025-10-20',
        planSalud: 'ISAPRE',
        prima: 120000,
        estado: 'activa'
      });

      repository.create({
        rutTitular: '33333333-3',
        fechaEmision: '2025-10-21',
        planSalud: 'PARTICULAR',
        prima: 80000,
        estado: 'anulada'
      });
    });

    test('debe retornar todas las pólizas sin filtros', () => {
      const result = repository.findAll();

      expect(result).toHaveLength(3);
    });

    test('debe filtrar por estado', () => {
      const result = repository.findAll({ estado: 'activa' });

      expect(result).toHaveLength(1);
      expect(result[0].estado).toBe('activa');
    });

    test('debe filtrar por fecha exacta', () => {
      const result = repository.findAll({ fechaEmision: '2025-10-22' });

      expect(result).toHaveLength(1);
      expect(result[0].fechaEmision).toBe('2025-10-22');
    });

    test('debe filtrar por rango de fechas', () => {
      const result = repository.findAll({
        fechaDesde: '2025-10-20',
        fechaHasta: '2025-10-21'
      });

      expect(result).toHaveLength(2);
    });

    test('debe combinar múltiples filtros', () => {
      const result = repository.findAll({
        estado: 'emitida',
        fechaDesde: '2025-10-22'
      });

      expect(result).toHaveLength(1);
      expect(result[0].estado).toBe('emitida');
    });

    test('debe retornar array vacío si no hay coincidencias', () => {
      const result = repository.findAll({ estado: 'activa', fechaEmision: '2025-01-01' });

      expect(result).toHaveLength(0);
    });

    test('debe ordenar por fecha de emisión descendente', () => {
      const result = repository.findAll();

      expect(result[0].fechaEmision).toBe('2025-10-22');
      expect(result[1].fechaEmision).toBe('2025-10-21');
      expect(result[2].fechaEmision).toBe('2025-10-20');
    });
  });

  describe('findById', () => {
    test('debe encontrar una póliza por ID', () => {
      const created = repository.create({
        rutTitular: '11111111-1',
        fechaEmision: '2025-10-22',
        planSalud: 'FONASA',
        prima: 50000
      });

      const result = repository.findById(created.id);

      expect(result).not.toBeNull();
      expect(result?.id).toBe(created.id);
      expect(result?.rutTitular).toBe('11111111-1');
    });

    test('debe retornar null si no existe la póliza', () => {
      const result = repository.findById('00000000-0000-0000-0000-000000000000');

      expect(result).toBeNull();
    });

    test('debe retornar póliza completa con todos los campos', () => {
      const created = repository.create({
        rutTitular: '11111111-1',
        fechaEmision: '2025-10-22',
        planSalud: 'FONASA',
        prima: 50000
      });

      const result = repository.findById(created.id);

      expect(result).toHaveProperty('id');
      expect(result).toHaveProperty('rutTitular');
      expect(result).toHaveProperty('fechaEmision');
      expect(result).toHaveProperty('planSalud');
      expect(result).toHaveProperty('prima');
      expect(result).toHaveProperty('estado');
      expect(result).toHaveProperty('createdAt');
      expect(result).toHaveProperty('updatedAt');
    });
  });

  describe('updateStatus', () => {
    test('debe actualizar estado de emitida a activa', () => {
      const created = repository.create({
        rutTitular: '11111111-1',
        fechaEmision: '2025-10-22',
        planSalud: 'FONASA',
        prima: 50000,
        estado: 'emitida'
      });

      const result = repository.updateStatus(created.id, 'activa');

      expect(result).not.toBeNull();
      expect(result?.estado).toBe('activa');
    });

    test('debe actualizar estado de emitida a anulada', () => {
      const created = repository.create({
        rutTitular: '11111111-1',
        fechaEmision: '2025-10-22',
        planSalud: 'FONASA',
        prima: 50000,
        estado: 'emitida'
      });

      const result = repository.updateStatus(created.id, 'anulada');

      expect(result?.estado).toBe('anulada');
    });

    test('debe actualizar estado de activa a anulada', () => {
      const created = repository.create({
        rutTitular: '11111111-1',
        fechaEmision: '2025-10-22',
        planSalud: 'FONASA',
        prima: 50000,
        estado: 'activa'
      });

      const result = repository.updateStatus(created.id, 'anulada');

      expect(result?.estado).toBe('anulada');
    });

    test('debe rechazar transición de activa a emitida', () => {
      const created = repository.create({
        rutTitular: '11111111-1',
        fechaEmision: '2025-10-22',
        planSalud: 'FONASA',
        prima: 50000,
        estado: 'activa'
      });

      expect(() => {
        repository.updateStatus(created.id, 'emitida');
      }).toThrow('Transición de estado inválida');
    });

    test('debe rechazar cualquier transición desde anulada', () => {
      const created = repository.create({
        rutTitular: '11111111-1',
        fechaEmision: '2025-10-22',
        planSalud: 'FONASA',
        prima: 50000,
        estado: 'anulada'
      });

      expect(() => {
        repository.updateStatus(created.id, 'activa');
      }).toThrow('Transición de estado inválida');
    });

    test('debe retornar null si la póliza no existe', () => {
      const result = repository.updateStatus('00000000-0000-0000-0000-000000000000', 'activa');

      expect(result).toBeNull();
    });

    test('debe actualizar el timestamp updatedAt', () => {
      const created = repository.create({
        rutTitular: '11111111-1',
        fechaEmision: '2025-10-22',
        planSalud: 'FONASA',
        prima: 50000,
        estado: 'emitida'
      });

      const originalUpdatedAt = created.updatedAt;

      // Esperar un momento para asegurar que el timestamp cambie
      setTimeout(() => {
        const updated = repository.updateStatus(created.id, 'activa');
        expect(updated?.updatedAt).not.toBe(originalUpdatedAt);
      }, 10);
    });
  });

  describe('delete', () => {
    test('debe eliminar una póliza existente', () => {
      const created = repository.create({
        rutTitular: '11111111-1',
        fechaEmision: '2025-10-22',
        planSalud: 'FONASA',
        prima: 50000
      });

      const result = repository.delete(created.id);

      expect(result).toBe(true);
      expect(repository.findById(created.id)).toBeNull();
    });

    test('debe retornar true aunque la póliza no exista', () => {
      const result = repository.delete('00000000-0000-0000-0000-000000000000');

      expect(result).toBe(true);
    });
  });
});
