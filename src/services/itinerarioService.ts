// src/services/itinerarioService.ts
import api from './api'
import type{ DiaItinerario, Actividad, TipoActividad } from '../types'

export interface ActividadRequest {
  nombre: string
  descripcion?: string
  horaInicio?: string
  horaFin?: string
  ubicacion?: string
  latitud?: number
  longitud?: number
  tipo?: TipoActividad
  costeEstimado?: number
  reservaNecesaria?: boolean
  reservaConfirmada?: boolean
  urlReserva?: string
  notas?: string
  orden?: number
}

export const itinerarioService = {
  obtener: (viajeId: number) =>
    api.get<DiaItinerario[]>(`/viajes/${viajeId}/itinerario`).then(r => r.data),

  actualizarDia: (viajeId: number, diaId: number, data: { titulo?: string; notas?: string; ciudad?: string }) =>
    api.put<DiaItinerario>(`/viajes/${viajeId}/itinerario/dias/${diaId}`, data).then(r => r.data),

  crearActividad: (viajeId: number, diaId: number, data: ActividadRequest) =>
    api.post<Actividad>(`/viajes/${viajeId}/itinerario/dias/${diaId}/actividades`, data).then(r => r.data),

  actualizarActividad: (viajeId: number, actividadId: number, data: ActividadRequest) =>
    api.put<Actividad>(`/viajes/${viajeId}/itinerario/actividades/${actividadId}`, data).then(r => r.data),

  toggleActividad: (viajeId: number, actividadId: number) =>
    api.patch<Actividad>(`/viajes/${viajeId}/itinerario/actividades/${actividadId}/toggle`).then(r => r.data),

  eliminarActividad: (viajeId: number, actividadId: number) =>
    api.delete(`/viajes/${viajeId}/itinerario/actividades/${actividadId}`)
}