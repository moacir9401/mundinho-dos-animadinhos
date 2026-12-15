import { Star } from 'lucide-react'
import { Link } from 'react-router-dom'

export default function StarCounter({ stars = 0, to = '/recompensas', label = 'Minhas estrelinhas' }) {
  const content = (
    <>
      <Star className="star-counter__icon" size={26} strokeWidth={2.4} fill="#ffd23f" aria-hidden="true" />
      <span key={stars} className="star-counter__value">
        {stars}
      </span>
    </>
  )

  if (!to) {
    return (
      <div className="star-counter" aria-label={`${stars} estrelinhas`}>
        {content}
      </div>
    )
  }

  return (
    <Link to={to} className="star-counter" aria-label={`${label}: ${stars} estrelinhas`}>
      {content}
    </Link>
  )
}
