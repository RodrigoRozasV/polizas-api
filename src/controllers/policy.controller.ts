import { Request, Response, NextFunction } from 'express';
import { PolicyRepository } from '../repositories/PolicyRepository';
import { CreatePolicyDTO, PolicyFilters, PolicyStatus } from '../interfaces/Policy';

const policyRepository = new PolicyRepository();

export class PolicyController {
  createPolicy = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const policyData: CreatePolicyDTO = {
        rutTitular: req.body.rutTitular,
        fechaEmision: req.body.fechaEmision,
        planSalud: req.body.planSalud.toUpperCase(),
        prima: parseFloat(req.body.prima),
        estado: req.body.estado || 'emitida'
      };
      
      const newPolicy = policyRepository.create(policyData);
      
      res.status(201).json({
        success: true,
        message: 'Póliza creada exitosamente',
        data: newPolicy
      });
    } catch (error) {
      next(error);
    }
  };
  getAllPolicies = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const filters: PolicyFilters = {};
      
      if (req.query.estado) {
        filters.estado = req.query.estado as PolicyStatus;
      }
      
      if (req.query.fechaEmision) {
        filters.fechaEmision = req.query.fechaEmision as string;
      }
      
      if (req.query.fechaDesde) {
        filters.fechaDesde = req.query.fechaDesde as string;
      }
      
      if (req.query.fechaHasta) {
        filters.fechaHasta = req.query.fechaHasta as string;
      }
      
      const policies = policyRepository.findAll(filters);
      
      res.status(200).json({
        success: true,
        count: policies.length,
        data: policies
      });
    } catch (error) {
      next(error);
    }
  };
  getPolicyById = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const { id } = req.params;
      const policy = policyRepository.findById(id);
      
      if (!policy) {
        res.status(404).json({
          success: false,
          error: 'Póliza no encontrada',
          message: `No existe una póliza con el ID: ${id}`
        });
        return;
      }
      
      res.status(200).json({
        success: true,
        data: policy
      });
    } catch (error) {
      next(error);
    }
  };
  updatePolicyStatus = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const { id } = req.params;
      const { estado } = req.body;
      
      const updatedPolicy = policyRepository.updateStatus(id, estado as PolicyStatus);
      
      if (!updatedPolicy) {
        res.status(404).json({
          success: false,
          error: 'Póliza no encontrada',
          message: `No existe una póliza con el ID: ${id}`
        });
        return;
      }
      
      res.status(200).json({
        success: true,
        message: 'Estado de la póliza actualizado exitosamente',
        data: updatedPolicy
      });
    } catch (error) {
      next(error);
    }
  };
}