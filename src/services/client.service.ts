// =============================================================================
// ClientService — service layer
// Rules: ALL business logic here. Calls repository only. No HTTP concerns.
// =============================================================================

import { ClientRepository, CreateClientInput, UpdateClientInput } from '@/repositories/client.repository'
import { Client, DomainError } from '@/lib/types/domain'

const PHONE_REGEX = /^\+?[\d\s\-().]{7,20}$/

export class ClientService {
  constructor(private readonly clients: ClientRepository) {}

  async getAll(): Promise<Client[]> {
    return this.clients.findAll()
  }

  async getById(id: string): Promise<Client> {
    const client = await this.clients.findById(id)
    if (!client) {
      throw new DomainError('NOT_FOUND', `Client ${id} not found`)
    }
    return client
  }

  async create(input: CreateClientInput): Promise<Client> {
    // --- validation ---
    if (!input.full_name?.trim()) {
      throw new DomainError('VALIDATION_ERROR', 'full_name is required')
    }
    if (!input.phone?.trim()) {
      throw new DomainError('VALIDATION_ERROR', 'phone is required')
    }
    if (!PHONE_REGEX.test(input.phone)) {
      throw new DomainError('VALIDATION_ERROR', 'phone format is invalid')
    }

    // --- domain guard: phone uniqueness (DB constraint will also catch it) ---
    const existing = await this.clients.findByPhone(input.phone)
    if (existing) {
      throw new DomainError(
        'VALIDATION_ERROR',
        `Phone ${input.phone} is already registered`,
        { existing_client_id: existing.id },
      )
    }

    return this.clients.create(input)
  }

  async update(id: string, input: UpdateClientInput): Promise<Client> {
    await this.getById(id)
    this._validate(input)

    if (input.phone) {
      const existing = await this.clients.findByPhone(input.phone)
      if (existing && existing.id !== id) {
        throw new DomainError(
          'VALIDATION_ERROR',
          `Phone ${input.phone} is already registered`,
          { existing_client_id: existing.id },
        )
      }
    }

    return this.clients.update(id, input)
  }

  async delete(id: string): Promise<void> {
    await this.getById(id)
    await this.clients.delete(id)
  }

  private _validate(input: Partial<CreateClientInput>): void {
    if ('full_name' in input && !input.full_name?.trim()) {
      throw new DomainError('VALIDATION_ERROR', 'full_name is required')
    }
    if ('phone' in input && !input.phone?.trim()) {
      throw new DomainError('VALIDATION_ERROR', 'phone is required')
    }
    if (input.phone && !PHONE_REGEX.test(input.phone)) {
      throw new DomainError('VALIDATION_ERROR', 'phone format is invalid')
    }
  }
}
