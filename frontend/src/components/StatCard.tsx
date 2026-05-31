import { type LucideIcon } from 'lucide-react'
import clsx from 'clsx'

interface Props {
  label: string
  value: number | string
  icon: LucideIcon
  color: 'indigo' | 'green' | 'yellow' | 'red' | 'blue'
}

const COLOR_MAP: Record<Props['color'], string> = {
  indigo: 'bg-indigo-50 text-indigo-600',
  green:  'bg-green-50  text-green-600',
  yellow: 'bg-yellow-50 text-yellow-600',
  red:    'bg-red-50    text-red-600',
  blue:   'bg-blue-50   text-blue-600',
}

export default function StatCard({ label, value, icon: Icon, color }: Props) {
  return (
    <div className="card p-5 flex items-center gap-4">
      <div className={clsx('p-3 rounded-xl', COLOR_MAP[color])}>
        <Icon size={22} />
      </div>
      <div>
        <p className="text-2xl font-bold text-gray-900">{value}</p>
        <p className="text-sm text-gray-500 mt-0.5">{label}</p>
      </div>
    </div>
  )
}
