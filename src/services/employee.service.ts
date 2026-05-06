import {
  EmployeeRepository,
  CreateEmployeeInput,
  UpdateEmployeeInput,
} from '@/repositories/employee.repository'
import { DomainError, Employee } from '@/lib/types/domain'

export class EmployeeService {
  constructor(private readonly employees: EmployeeRepository) {}

  async getAll(): Promise<Employee[]> {
    return this.employees.findAll()
  }

  async getById(id: string): Promise<Employee> {
    const employee = await this.employees.findById(id)
    if (!employee) throw new DomainError('NOT_FOUND', `Employee ${id} not found`)
    return employee
  }

  async create(input: CreateEmployeeInput): Promise<Employee> {
    this._validate(input)
    return this.employees.create(input)
  }

  async update(id: string, input: UpdateEmployeeInput): Promise<Employee> {
    await this.getById(id)
    this._validate(input)
    return this.employees.update(id, input)
  }

  async delete(id: string): Promise<void> {
    await this.getById(id)
    await this.employees.delete(id)
  }

  private _validate(input: Partial<CreateEmployeeInput>) {
    if ('full_name' in input && !input.full_name?.trim()) {
      throw new DomainError('VALIDATION_ERROR', 'full_name is required')
    }
    if ('phone' in input && !input.phone?.trim()) {
      throw new DomainError('VALIDATION_ERROR', 'phone is required')
    }
    if ('role' in input && !input.role) {
      throw new DomainError('VALIDATION_ERROR', 'role is required')
    }
  }
}
