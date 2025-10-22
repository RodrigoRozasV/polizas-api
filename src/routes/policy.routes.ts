import { Router } from 'express';
import { PolicyController } from '../controllers/policy.controller';
import { 
  validateCreatePolicy, 
  validateUpdateStatus,
  validateQueryFilters 
} from '../middlewares/validation.middleware';

const router = Router();
const policyController = new PolicyController();

/**
 * @route   POST /api/policies
 * @desc    Crear una nueva póliza
 * @access  Public
 */
router.post(
  '/',
  validateCreatePolicy,
  policyController.createPolicy
);

/**
 * @route   GET /api/policies
 * @desc    Listar todas las pólizas (con filtros opcionales)
 * @query   estado - Filtrar por estado (emitida, activa, anulada)
 * @query   fechaEmision - Filtrar por fecha exacta de emisión (YYYY-MM-DD)
 * @query   fechaDesde - Filtrar desde fecha (YYYY-MM-DD)
 * @query   fechaHasta - Filtrar hasta fecha (YYYY-MM-DD)
 * @access  Public
 */
router.get(
  '/',
  validateQueryFilters,
  policyController.getAllPolicies
);

/**
 * @route   GET /api/policies/:id
 * @desc    Consultar una póliza específica por ID
 * @access  Public
 */
router.get(
  '/:id',
  policyController.getPolicyById
);

/**
 * @route   PUT /api/policies/:id/status
 * @desc    Actualizar el estado de una póliza
 * @body    estado - Nuevo estado (emitida, activa, anulada)
 * @access  Public
 */
router.put(
  '/:id/status',
  validateUpdateStatus,
  policyController.updatePolicyStatus
);

export default router;