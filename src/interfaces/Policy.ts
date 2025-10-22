export type PolicyStatus = 'emitida' | 'activa' | 'anulada';

export interface Policy {
  id: string;
  rutTitular: string;
  fechaEmision: string;
  planSalud: string;
  prima: number;
  estado: PolicyStatus;
  createdAt?: string;
  updatedAt?: string;
}

export interface CreatePolicyDTO {
  rutTitular: string;
  fechaEmision: string;
  planSalud: string;
  prima: number;
  estado?: PolicyStatus;
}

export interface UpdatePolicyStatusDTO {
  estado: PolicyStatus;
}

export interface PolicyFilters {
  estado?: PolicyStatus;
  fechaEmision?: string;
  fechaDesde?: string;
  fechaHasta?: string;
}