export class ValidationError extends Error {
  constructor(public errors: string[]) {
    super('Error de validación');
    this.name = 'ValidationError';
  }
}

export const validateRut = (rut: string): boolean => {
  const rutPattern = /^(\d{1,2}\.?\d{3}\.?\d{3}[-]?[\dkK])$/;
  
  if (!rutPattern.test(rut)) {
    return false;
  }
  
  const cleanRut = rut.replace(/\./g, '').replace(/-/g, '');
  const body = cleanRut.slice(0, -1);
  const dv = cleanRut.slice(-1).toUpperCase();
  
  let sum = 0;
  let multiplier = 2;
  
  for (let i = body.length - 1; i >= 0; i--) {
    sum += parseInt(body[i]) * multiplier;
    multiplier = multiplier === 7 ? 2 : multiplier + 1;
  }
  
  const calculatedDv = 11 - (sum % 11);
  let expectedDv: string;
  
  if (calculatedDv === 11) {
    expectedDv = '0';
  } else if (calculatedDv === 10) {
    expectedDv = 'K';
  } else {
    expectedDv = calculatedDv.toString();
  }
  
  return dv === expectedDv;
};

export const validateDate = (dateString: string): boolean => {
  const date = new Date(dateString);
  return !isNaN(date.getTime()) && dateString === date.toISOString().split('T')[0];
};

export const validatePlanSalud = (plan: string): boolean => {
  const planesValidos = [
    'ISAPRE',
    'FONASA',
    'PARTICULAR',
    'COMPLEMENTARIO'
  ];
  
  return planesValidos.includes(plan.toUpperCase());
};

export const validatePrima = (prima: number): boolean => {
  return typeof prima === 'number' && prima > 0 && prima < 10000000;
};

export const validateEstado = (estado: string): boolean => {
  const estadosValidos = ['emitida', 'activa', 'anulada'];
  return estadosValidos.includes(estado);
};