import { useEffect, useState } from 'react'
import { FaSuitcase, FaExternalLinkAlt } from 'react-icons/fa'
import { vestuarioService } from '../../services/vestuarioService'

interface Props {
  viajeId: number
  nombreViaje: string
}

export default function BotonMaleta({ viajeId, nombreViaje }: Props) {
  const [disponible, setDisponible] = useState<boolean | null>(null)

  useEffect(() => {
    const comprobar = async () => {
      const ok = await vestuarioService.comprobarDisponibilidad()
      setDisponible(ok)
    }
    comprobar()
  }, [])

  if (disponible === null) return (
    <button className="btn btn-outline-secondary btn-sm" disabled>
      <span className="spinner-border spinner-border-sm me-2" />
      Comprobando vestuario...
    </button>
  )

  if (!disponible) return (
    <button
      className="btn btn-outline-secondary btn-sm"
      disabled
      title="El Inventario de Vestuario no está disponible (puerto 8082)"
    >
      <FaSuitcase className="me-2" />
      Preparar maleta
      <span className="badge bg-secondary ms-2" style={{ fontSize: 9 }}>No disponible</span>
    </button>
  )

  return (
    <a
      href={vestuarioService.getUrlMaleta(viajeId, nombreViaje)}
      target="_blank"
      rel="noopener noreferrer"
      className="btn btn-outline-success btn-sm d-flex align-items-center gap-2"
    >
      <FaSuitcase /> Preparar maleta
      <FaExternalLinkAlt size={10} />
    </a>
  )
}