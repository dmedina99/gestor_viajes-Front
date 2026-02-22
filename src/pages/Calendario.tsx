import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Calendar, dateFnsLocalizer, type View } from 'react-big-calendar'
import { format, parse, startOfWeek, getDay } from 'date-fns'
import { es } from 'date-fns/locale'
import 'react-big-calendar/lib/css/react-big-calendar.css'
import { viajeService } from '../services/viajeService'
import type{ EstadoViaje } from '../types'

const localizer = dateFnsLocalizer({
  format,
  parse,
  startOfWeek: () => startOfWeek(new Date(), { weekStartsOn: 1 }),
  getDay,
  locales: { es },
})

const ESTADO_COLORS: Record<EstadoViaje, string> = {
  planificando: '#6c757d',
  reservado:    '#0d6efd',
  en_curso:     '#198754',
  completado:   '#6f42c1',
  cancelado:    '#dc3545',
}

interface CalendarioEvento {
  id: number
  title: string
  start: Date
  end: Date
  estado: EstadoViaje
  destinoPrincipal: string
  codigoPais?: string
}

const MENSAJES = {
  allDay:       'Todo el día',
  previous:     '←',
  next:         '→',
  today:        'Hoy',
  month:        'Mes',
  week:         'Semana',
  day:          'Día',
  agenda:       'Agenda',
  date:         'Fecha',
  time:         'Hora',
  event:        'Viaje',
  noEventsInRange: 'No hay viajes en este período',
  showMore:     (total: number) => `+ ${total} más`,
}

export default function Calendario() {
  const navigate = useNavigate()
  const [eventos, setEventos] = useState<CalendarioEvento[]>([])
  const [loading, setLoading] = useState(true)
  const [vista, setVista] = useState<View>('month')
  const [fecha, setFecha] = useState(new Date())

  useEffect(() => {
    const cargar = async () => {
      try {
        const viajes = await viajeService.listar()
        const evs: CalendarioEvento[] = viajes
          .filter(v => v.estado !== 'cancelado')
          .map(v => ({
            id:               v.id,
            title:            v.nombre,
            start:            new Date(v.fechaInicio + 'T00:00:00'),
            end:              new Date(v.fechaFin + 'T23:59:59'),
            estado:           v.estado,
            destinoPrincipal: v.destinoPrincipal,
            codigoPais:       v.codigoPais,
          }))
        setEventos(evs)
      } finally {
        setLoading(false)
      }
    }
    cargar()
  }, [])

  const eventStyleGetter = (evento: CalendarioEvento) => ({
    style: {
      backgroundColor: ESTADO_COLORS[evento.estado],
      borderRadius:    '6px',
      border:          'none',
      color:           'white',
      fontSize:        '12px',
      padding:         '2px 6px',
    }
  })

  if (loading) return (
    <div className="d-flex justify-content-center align-items-center" style={{ minHeight: '60vh' }}>
      <div className="text-center">
        <div className="spinner-border text-primary mb-3" style={{ width: 48, height: 48 }} />
        <p className="text-muted">Cargando calendario...</p>
      </div>
    </div>
  )

  return (
    <div className="container-fluid px-4 py-4">

      {/* Cabecera */}
      <div className="d-flex justify-content-between align-items-center mb-4">
        <div>
          <h2 className="fw-bold mb-1">Calendario</h2>
          <p className="text-muted mb-0">Visualiza todos tus viajes en el tiempo</p>
        </div>
      </div>

      {/* Leyenda */}
      <div className="d-flex flex-wrap gap-3 mb-4">
        {(Object.entries(ESTADO_COLORS) as [EstadoViaje, string][])
          .filter(([estado]) => estado !== 'cancelado')
          .map(([estado, color]) => (
            <div key={estado} className="d-flex align-items-center gap-2">
              <div className="rounded" style={{ width: 14, height: 14, backgroundColor: color }} />
              <span className="small text-muted text-capitalize">{estado.replace('_', ' ')}</span>
            </div>
          ))
        }
      </div>

      {/* Calendario */}
      <div className="card border-0 shadow-sm p-3">
        <Calendar
          localizer={localizer}
          events={eventos}
          startAccessor="start"
          endAccessor="end"
          style={{ height: 600 }}
          view={vista}
          onView={v => setVista(v)}
          date={fecha}
          onNavigate={d => setFecha(d)}
          eventPropGetter={eventStyleGetter}
          messages={MENSAJES}
          culture="es"
          onSelectEvent={evento => navigate(`/viajes/${evento.id}`)}
          popup
          tooltipAccessor={evento =>
            `${evento.title}\n${evento.destinoPrincipal}${evento.codigoPais ? ` (${evento.codigoPais})` : ''}`
          }
        />
      </div>

    </div>
  )
}