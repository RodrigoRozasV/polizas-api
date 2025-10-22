import {
  validateRut,
  validateDate,
  validatePlanSalud,
  validatePrima,
  validateEstado
} from '../../src/utils/validation';

describe('Validaciones - Utils', () => {
  
  describe('validateRut', () => {
    test('debe validar RUT válido con formato XX.XXX.XXX-X', () => {
      expect(validateRut('11.111.111-1')).toBe(true);
    });

    test('debe validar RUT válido con formato XXXXXXXX-X', () => {
      expect(validateRut('11111111-1')).toBe(true);
    });

    test('debe validar RUT válido sin puntos ni guión', () => {
      expect(validateRut('111111111')).toBe(true);
    });

    test('debe rechazar RUT con dígito verificador incorrecto', () => {
      expect(validateRut('11.111.111-0')).toBe(false);
    });

    test('debe rechazar RUT con formato inválido', () => {
      expect(validateRut('abc-def')).toBe(false);
    });

    test('debe validar RUT con dígito verificador K', () => {
      expect(validateRut('1.000.005-K')).toBe(true);
    });

    test('debe rechazar RUT vacío', () => {
      expect(validateRut('')).toBe(false);
    });

    test('debe validar RUT con k minúscula', () => {
      expect(validateRut('1.000.005-k')).toBe(true);
    });
  });

  describe('validateDate', () => {
    test('debe validar fecha en formato ISO válida', () => {
      expect(validateDate('2025-10-22')).toBe(true);
    });

    test('debe validar fecha válida', () => {
      expect(validateDate('2024-12-31')).toBe(true);
    });

    test('debe rechazar fecha inválida', () => {
      expect(validateDate('2025-13-45')).toBe(false);
    });

    test('debe rechazar fecha con formato incorrecto', () => {
      expect(validateDate('22/10/2025')).toBe(false);
    });

    test('debe rechazar fecha no existente', () => {
      expect(validateDate('2025-02-30')).toBe(false);
    });

    test('debe rechazar string vacío', () => {
      expect(validateDate('')).toBe(false);
    });

    test('debe validar fecha de año bisiesto', () => {
      expect(validateDate('2024-02-29')).toBe(true);
    });

    test('debe rechazar 29 de febrero en año no bisiesto', () => {
      expect(validateDate('2025-02-29')).toBe(false);
    });
  });

  describe('validatePlanSalud', () => {
    test('debe validar plan ISAPRE', () => {
      expect(validatePlanSalud('ISAPRE')).toBe(true);
    });

    test('debe validar plan FONASA', () => {
      expect(validatePlanSalud('FONASA')).toBe(true);
    });

    test('debe validar plan PARTICULAR', () => {
      expect(validatePlanSalud('PARTICULAR')).toBe(true);
    });

    test('debe validar plan COMPLEMENTARIO', () => {
      expect(validatePlanSalud('COMPLEMENTARIO')).toBe(true);
    });

    test('debe validar planes en minúsculas', () => {
      expect(validatePlanSalud('fonasa')).toBe(true);
    });

    test('debe validar planes en mixto', () => {
      expect(validatePlanSalud('Fonasa')).toBe(true);
    });

    test('debe rechazar plan inválido', () => {
      expect(validatePlanSalud('INVALIDO')).toBe(false);
    });

    test('debe rechazar plan vacío', () => {
      expect(validatePlanSalud('')).toBe(false);
    });
  });

  describe('validatePrima', () => {
    test('debe validar prima positiva válida', () => {
      expect(validatePrima(50000)).toBe(true);
    });

    test('debe validar prima de 1 peso', () => {
      expect(validatePrima(1)).toBe(true);
    });

    test('debe validar prima máxima permitida', () => {
      expect(validatePrima(9999999)).toBe(true);
    });

    test('debe rechazar prima cero', () => {
      expect(validatePrima(0)).toBe(false);
    });

    test('debe rechazar prima negativa', () => {
      expect(validatePrima(-1000)).toBe(false);
    });

    test('debe rechazar prima mayor al máximo', () => {
      expect(validatePrima(10000000)).toBe(false);
    });

    test('debe rechazar valor no numérico como string', () => {
      expect(validatePrima('50000' as any)).toBe(false);
    });
  });

  describe('validateEstado', () => {
    test('debe validar estado "emitida"', () => {
      expect(validateEstado('emitida')).toBe(true);
    });

    test('debe validar estado "activa"', () => {
      expect(validateEstado('activa')).toBe(true);
    });

    test('debe validar estado "anulada"', () => {
      expect(validateEstado('anulada')).toBe(true);
    });

    test('debe rechazar estado inválido', () => {
      expect(validateEstado('pendiente')).toBe(false);
    });

    test('debe rechazar estado en mayúsculas', () => {
      expect(validateEstado('EMITIDA')).toBe(false);
    });

    test('debe rechazar estado vacío', () => {
      expect(validateEstado('')).toBe(false);
    });
  });
});
