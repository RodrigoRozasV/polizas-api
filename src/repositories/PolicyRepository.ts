import { v4 as uuidv4 } from 'uuid';
import { getDatabase, saveDatabase } from '../database/db';
import { Policy, CreatePolicyDTO, PolicyFilters, PolicyStatus } from '../interfaces/Policy';

export class PolicyRepository {
  
  create(policyData: CreatePolicyDTO): Policy {
    const db = getDatabase();
    const id = uuidv4();
    const now = new Date().toISOString();
    
    const policy: Policy = {
      id,
      rutTitular: policyData.rutTitular,
      fechaEmision: policyData.fechaEmision,
      planSalud: policyData.planSalud,
      prima: policyData.prima,
      estado: policyData.estado || 'emitida',
      createdAt: now,
      updatedAt: now
    };
    
    const stmt = db.prepare(`
      INSERT INTO policies (id, rutTitular, fechaEmision, planSalud, prima, estado, createdAt, updatedAt)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?)
    `);
    
    stmt.bind([
      policy.id,
      policy.rutTitular,
      policy.fechaEmision,
      policy.planSalud,
      policy.prima,
      policy.estado,
      policy.createdAt || now,
      policy.updatedAt || now
    ]);
    
    stmt.step();
    stmt.free();
    
    saveDatabase();
    
    return policy;
  }
  
  findAll(filters?: PolicyFilters): Policy[] {
    const db = getDatabase();
    let query = 'SELECT * FROM policies WHERE 1=1';
    const params: any[] = [];
    
    if (filters?.estado) {
      query += ' AND estado = ?';
      params.push(filters.estado);
    }
    
    if (filters?.fechaEmision) {
      query += ' AND fechaEmision = ?';
      params.push(filters.fechaEmision);
    }
    
    if (filters?.fechaDesde) {
      query += ' AND fechaEmision >= ?';
      params.push(filters.fechaDesde);
    }
    
    if (filters?.fechaHasta) {
      query += ' AND fechaEmision <= ?';
      params.push(filters.fechaHasta);
    }
    
    query += ' ORDER BY fechaEmision DESC';
    
    const stmt = db.prepare(query);
    stmt.bind(params);
    
    const policies: Policy[] = [];
    
    while (stmt.step()) {
      const row = stmt.getAsObject();
      policies.push({
        id: row.id as string,
        rutTitular: row.rutTitular as string,
        fechaEmision: row.fechaEmision as string,
        planSalud: row.planSalud as string,
        prima: row.prima as number,
        estado: row.estado as PolicyStatus,
        createdAt: row.createdAt as string,
        updatedAt: row.updatedAt as string
      });
    }
    
    stmt.free();
    
    return policies;
  }
  
  findById(id: string): Policy | null {
    const db = getDatabase();
    const stmt = db.prepare('SELECT * FROM policies WHERE id = ?');
    stmt.bind([id]);
    
    if (stmt.step()) {
      const row = stmt.getAsObject();
      stmt.free();
      
      return {
        id: row.id as string,
        rutTitular: row.rutTitular as string,
        fechaEmision: row.fechaEmision as string,
        planSalud: row.planSalud as string,
        prima: row.prima as number,
        estado: row.estado as PolicyStatus,
        createdAt: row.createdAt as string,
        updatedAt: row.updatedAt as string
      };
    }
    
    stmt.free();
    return null;
  }
  
  updateStatus(id: string, newStatus: PolicyStatus): Policy | null {
    const db = getDatabase();
    const policy = this.findById(id);
    if (!policy) {
      return null;
    }

    if (!this.isValidStatusTransition(policy.estado, newStatus)) {
      throw new Error(
        `Transición de estado inválida: ${policy.estado} → ${newStatus}`
      );
    }
    
    const now = new Date().toISOString();
    const stmt = db.prepare(`
      UPDATE policies 
      SET estado = ?, updatedAt = ?
      WHERE id = ?
    `);
    
    stmt.bind([newStatus, now, id]);
    stmt.step();
    stmt.free();
    
    saveDatabase();
    
    return this.findById(id);
  }
  
  private isValidStatusTransition(currentStatus: PolicyStatus, newStatus: PolicyStatus): boolean {
    const validTransitions: Record<PolicyStatus, PolicyStatus[]> = {
      'emitida': ['activa', 'anulada'],
      'activa': ['anulada'],
      'anulada': []
    };
    
    return validTransitions[currentStatus].includes(newStatus);
  }
  
  delete(id: string): boolean {
    const db = getDatabase();
    const stmt = db.prepare('DELETE FROM policies WHERE id = ?');
    stmt.bind([id]);
    stmt.step();
    stmt.free();
    
    saveDatabase();
    
    return true;
  }
}