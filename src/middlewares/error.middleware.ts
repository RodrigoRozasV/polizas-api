import { Request, Response, NextFunction } from 'express';

export const errorHandler = (
  err: Error,
  req: Request,
  res: Response,
  next: NextFunction
): void => {
  console.error('Error:', err);
  
  if (err.name === 'ValidationError') {
    res.status(400).json({
      error: 'Error de validación',
      message: err.message
    });
    return;
  }

  if (err.message.includes('Transición de estado inválida')) {
    res.status(400).json({
      error: 'Error de transición de estado',
      message: err.message
    });
    return;
  }

  res.status(500).json({
    error: 'Error interno del servidor',
    message: process.env.NODE_ENV === 'development' ? err.message : 'Ha ocurrido un error'
  });
};

export const notFoundHandler = (
  req: Request,
  res: Response
): void => {
  res.status(404).json({
    error: 'Recurso no encontrado',
    message: `La ruta ${req.method} ${req.path} no existe`
  });
};