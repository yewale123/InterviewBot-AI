import clsx from 'clsx'

const STATUS_STYLES: Record<string, string> = {
  pending:   'bg-gray-100   text-gray-700',
  scheduled: 'bg-blue-100   text-blue-700',
  confirmed: 'bg-green-100  text-green-700',
  completed: 'bg-purple-100 text-purple-700',
  cancelled: 'bg-red-100    text-red-700',
  no_show:   'bg-orange-100 text-orange-700',
}

export default function StatusBadge({ status }: { status: string }) {
  return (
    <span className={clsx('badge', STATUS_STYLES[status] ?? 'bg-gray-100 text-gray-700')}>
      {status.replace('_', ' ')}
    </span>
  )
}
