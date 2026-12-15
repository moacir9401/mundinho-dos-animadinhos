import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import HoldToOpen from './HoldToOpen.jsx'
import ParentGateModal from './ParentGateModal.jsx'
import { grantParentAccess } from './parentAccess.js'

export default function ParentsEntry({ className = '' }) {
  const navigate = useNavigate()
  const [open, setOpen] = useState(false)

  return (
    <div className={`parents-entry ${className}`.trim()}>
      <HoldToOpen onComplete={() => setOpen(true)} />
      <ParentGateModal
        open={open}
        onClose={() => setOpen(false)}
        onSuccess={() => {
          grantParentAccess()
          setOpen(false)
          navigate('/pais')
        }}
      />
    </div>
  )
}
