import { Request, Response, NextFunction } from 'express';
import { 
  ValidationError, 
  validateRut, 
  validateDate, 
  validatePlanSalud, 
  validatePrima,
  validateEstado 
} from '../utils/validation';

export const validateCreatePolicy = (
  req: Request, 
  res: Response, 
  next: NextFunction
): void => {
  const errors: string[] = [];
  const { rutTitular, fechaEmision, planSalud, prima, estado } = req.body;
  
  if (!rutTitular) {
    errors.push('El campo rutTitular es requerido');
  } else if (!validateRut(rutTitular)) {
    errors.push('El RUT del titular no es válido');
  }
  
  if (!fechaEmision) {
    errors.push('El campo fechaEmision es requerido');
  } else if (!validateDate(fechaEmision)) {
    errors.push('La fecha de emisión debe estar en formato ISO (YYYY-MM-DD)');
  }
  
  if (!planSalud) {
    errors.push('El campo planSalud es requerido');
  } else if (!validatePlanSalud(planSalud)) {
    errors.push('El plan de salud debe ser: ISAPRE, FONASA, PARTICULAR o COMPLEMENTARIO');
  }
  
  if (prima === undefined || prima === null) {
    errors.push('El campo prima es requerido');
  } else if (!validatePrima(prima)) {
    errors.push('La prima debe ser un número positivo menor a 10.000.000');
  }
  
  if (estado && !validateEstado(estado)) {
    errors.push('El estado debe ser: emitida, activa o anulada');
  }
  
  if (errors.length > 0) {
    res.status(400).json({
      error: 'Error de validación',
      details: errors
    });
    return;
  }
  
  next();
};

export const validateUpdateStatus = (
  req: Request, 
  res: Response, 
  next: NextFunction
): void => {
  const errors: string[] = [];
  const { estado } = req.body;
  
  if (!estado) {
    errors.push('El campo estado es requerido');
  } else if (!validateEstado(estado)) {
    errors.push('El estado debe ser: emitida, activa o anulada');
  }
  
  if (errors.length > 0) {
    res.status(400).json({
      error: 'Error de validación',
      details: errors
    });
    return;
  }
  
  next();
};

export const validateQueryFilters = (
  req: Request, 
  res: Response, 
  next: NextFunction
): void => {
  const errors: string[] = [];
  const { estado, fechaEmision, fechaDesde, fechaHasta } = req.query;
  
  if (estado && !validateEstado(estado as string)) {
    errors.push('El estado debe ser: emitida, activa o anulada');
  }
  
  if (fechaEmision && !validateDate(fechaEmision as string)) {
    errors.push('fechaEmision debe estar en formato ISO (YYYY-MM-DD)');
  }
  
  if (fechaDesde && !validateDate(fechaDesde as string)) {
    errors.push('fechaDesde debe estar en formato ISO (YYYY-MM-DD)');
  }
  
  if (fechaHasta && !validateDate(fechaHasta as string)) {
    errors.push('fechaHasta debe estar en formato ISO (YYYY-MM-DD)');
  }
  
  if (errors.length > 0) {
    res.status(400).json({
      error: 'Error de validación',
      details: errors
    });
    return;
  }
  
  next();
};