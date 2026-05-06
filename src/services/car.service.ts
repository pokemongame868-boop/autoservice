// =============================================================================
// CarService — service layer
// =============================================================================

import { CarRepository, CreateCarInput, UpdateCarInput } from '@/repositories/car.repository'
import { ClientRepository } from '@/repositories/client.repository'
import { Car, DomainError } from '@/lib/types/domain'

const VIN_REGEX = /^[A-HJ-NPR-Z0-9]{17}$/

export class CarService {
  constructor(
    private readonly cars:    CarRepository,
    private readonly clients: ClientRepository,
  ) {}

  async getAll(): Promise<Car[]> {
    return this.cars.findAll()
  }

  async getById(id: string): Promise<Car> {
    const car = await this.cars.findById(id)
    if (!car) {
      throw new DomainError('NOT_FOUND', `Car ${id} not found`)
    }
    return car
  }

  async create(input: CreateCarInput): Promise<Car> {
    // --- validation ---
    if (!input.vin?.trim()) {
      throw new DomainError('VALIDATION_ERROR', 'vin is required')
    }
    if (!VIN_REGEX.test(input.vin.toUpperCase())) {
      throw new DomainError(
        'VALIDATION_ERROR',
        'vin must be 17 chars [A-HJ-NPR-Z0-9] (no I, O, Q)',
        { vin: input.vin },
      )
    }
    if (!input.make?.trim() || !input.model?.trim()) {
      throw new DomainError('VALIDATION_ERROR', 'make and model are required')
    }
    if (input.year < 1900 || input.year > new Date().getFullYear() + 1) {
      throw new DomainError('VALIDATION_ERROR', `year ${input.year} is out of range`)
    }

    // --- domain guard: client must exist ---
    const client = await this.clients.findById(input.client_id)
    if (!client) {
      throw new DomainError('NOT_FOUND', `Client ${input.client_id} not found`)
    }

    return this.cars.create({ ...input, vin: input.vin.toUpperCase() })
  }

  async update(id: string, input: UpdateCarInput): Promise<Car> {
    await this.getById(id)
    this._validate(input)

    if (input.client_id) {
      const client = await this.clients.findById(input.client_id)
      if (!client) {
        throw new DomainError('NOT_FOUND', `Client ${input.client_id} not found`)
      }
    }

    return this.cars.update(id, {
      ...input,
      vin: input.vin ? input.vin.toUpperCase() : undefined,
    })
  }

  async delete(id: string): Promise<void> {
    await this.getById(id)
    await this.cars.delete(id)
  }

  private _validate(input: Partial<CreateCarInput>): void {
    if ('vin' in input && !input.vin?.trim()) {
      throw new DomainError('VALIDATION_ERROR', 'vin is required')
    }
    if (input.vin && !VIN_REGEX.test(input.vin.toUpperCase())) {
      throw new DomainError(
        'VALIDATION_ERROR',
        'vin must be 17 chars [A-HJ-NPR-Z0-9] (no I, O, Q)',
        { vin: input.vin },
      )
    }
    if ('make' in input && !input.make?.trim()) {
      throw new DomainError('VALIDATION_ERROR', 'make is required')
    }
    if ('model' in input && !input.model?.trim()) {
      throw new DomainError('VALIDATION_ERROR', 'model is required')
    }
    if (input.year != null && (input.year < 1900 || input.year > new Date().getFullYear() + 1)) {
      throw new DomainError('VALIDATION_ERROR', `year ${input.year} is out of range`)
    }
  }
}
