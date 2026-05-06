// =============================================================================
// Container — dependency wiring
// One place to compose repositories → services.
// Use in API routes: const { orderService } = container()
// =============================================================================

import { createServerClient }  from '@/lib/supabase/client'
import { ClientRepository }    from '@/repositories/client.repository'
import { CarRepository }       from '@/repositories/car.repository'
import { OrderRepository }     from '@/repositories/order.repository'
import { EmployeeRepository }  from '@/repositories/employee.repository'
import { ServiceRepository, PartRepository } from '@/repositories/catalog.repository'
import { ClientService }       from '@/services/client.service'
import { CarService }          from '@/services/car.service'
import { OrderService }        from '@/services/order.service'
import { EmployeeService }     from '@/services/employee.service'

export function container() {
  const db = createServerClient()

  const clientRepo  = new ClientRepository(db)
  const carRepo     = new CarRepository(db)
  const orderRepo   = new OrderRepository(db)
  const employeeRepo = new EmployeeRepository(db)
  const serviceRepo = new ServiceRepository(db)
  const partRepo    = new PartRepository(db)

  return {
    clientService: new ClientService(clientRepo),
    carService:    new CarService(carRepo, clientRepo),
    orderService:  new OrderService(orderRepo, carRepo, serviceRepo, partRepo),
    employeeService: new EmployeeService(employeeRepo),
  }
}
