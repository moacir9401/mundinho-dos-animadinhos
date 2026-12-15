import { Star } from 'lucide-react'
import { useApp } from '../../app/AppProvider.jsx'

export default function StarBurstToast() {
  const { starBurst } = useApp()
  if (!starBurst) return null
  return (
    <div key={starBurst.id} className="star-burst" role="status" aria-live="polite">
      <span className="star-burst__plus">+{starBurst.amount}</span>
      <Star size={22} fill="#ffd23f" strokeWidth={2.4} aria-hidden="true" />
      <span className="sr-only">Você ganhou {starBurst.amount} estrelinhas</span>
    </div>
  )
}
