'use client'
import { Card } from '@/components/ui'

const roles = [
  {
    title: 'Механик',
    body: 'Выполняет диагностику, ремонт, замену деталей и техническое обслуживание автомобиля. В заказе механик отвечает за фактическое выполнение работ.',
  },
  {
    title: 'Приемщик',
    body: 'Встречает клиента, фиксирует жалобы, принимает автомобиль, создает заказ и согласовывает первичные работы. Это основная связь между клиентом и сервисом.',
  },
  {
    title: 'Менеджер',
    body: 'Контролирует ход заказов, согласует стоимость, следит за сроками, наличием запчастей и коммуникацией с клиентом.',
  },
  {
    title: 'Администратор',
    body: 'Управляет справочниками, сотрудниками, данными клиентов, настройками и общим доступом к системе.',
  },
]

const workflow = [
  'Клиент обращается в автосервис и сообщает проблему.',
  'Приемщик создает заказ, выбирает клиента и автомобиль.',
  'К заказу добавляются услуги и нужные запчасти.',
  'Назначается мастер, после чего заказ можно перевести в статус “В работе”.',
  'После выполнения работ заказ переводится в статус “Завершен”.',
]

const questions = [
  {
    q: 'Почему заказ нельзя перевести в работу?',
    a: 'Нужно назначить мастера и добавить хотя бы одну услугу или запчасть. Так система не позволит начать пустой заказ.',
  },
  {
    q: 'Почему нельзя удалить клиента или машину?',
    a: 'Если запись уже используется в заказах, Supabase защищает связанные данные. Сначала нужно удалить или изменить связанные заказы.',
  },
  {
    q: 'Для чего нужны остатки запчастей?',
    a: 'Они помогают видеть склад. На главной панели отдельно показываются позиции, где остаток меньше или равен минимальному уровню.',
  },
  {
    q: 'Что означает сумма заказа?',
    a: 'Итог считается на сервере из добавленных услуг и запчастей. Цены сохраняются в заказе как снимок на момент добавления.',
  },
]

export function FaqPage() {
  return (
    <>
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-[var(--text-1)] tracking-tight">FAQ и роли</h1>
        <p className="text-sm text-[var(--text-3)] mt-1">Краткое описание работы системы автосервиса</p>
      </div>

      <section className="mb-8">
        <h2 className="font-semibold text-[var(--text-1)] mb-3">Роли сотрудников</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {roles.map(role => (
            <Card key={role.title}>
              <h3 className="font-semibold text-[var(--accent)]">{role.title}</h3>
              <p className="text-sm text-[var(--text-2)] mt-2">{role.body}</p>
            </Card>
          ))}
        </div>
      </section>

      <section className="mb-8">
        <h2 className="font-semibold text-[var(--text-1)] mb-3">Как проходит заказ</h2>
        <Card>
          <ol className="flex flex-col gap-3">
            {workflow.map((item, index) => (
              <li key={item} className="flex gap-3 text-sm text-[var(--text-2)]">
                <span className="w-6 h-6 rounded-md bg-[var(--surface-2)] text-[var(--accent)] flex items-center justify-center shrink-0 font-semibold">
                  {index + 1}
                </span>
                <span>{item}</span>
              </li>
            ))}
          </ol>
        </Card>
      </section>

      <section>
        <h2 className="font-semibold text-[var(--text-1)] mb-3">Частые вопросы</h2>
        <div className="flex flex-col gap-3">
          {questions.map(item => (
            <Card key={item.q}>
              <h3 className="font-medium text-[var(--text-1)]">{item.q}</h3>
              <p className="text-sm text-[var(--text-2)] mt-2">{item.a}</p>
            </Card>
          ))}
        </div>
      </section>
    </>
  )
}
