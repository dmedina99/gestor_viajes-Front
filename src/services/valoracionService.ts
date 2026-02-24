import api from './api'

export interface ValoracionRequest {
  puntuacion: number
  titulo?: string
  resena?: string
  loMejor?: string
  loPeor?: string
  volveria?: boolean
}

export interface ValoracionResponse {
  id: number
  viajeId: number
  puntuacion: number
  titulo?: string
  resena?: string
  loMejor?: string
  loPeor?: string
  volveria?: boolean
  fechaValoracion: string
}

export const valoracionService = {
  obtener: (viajeId: number) =>
    api.get<ValoracionResponse>(`/viajes/${viajeId}/valoracion`).then(r => r.data),
  crearOActualizar: (viajeId: number, data: ValoracionRequest) =>
    api.post<ValoracionResponse>(`/viajes/${viajeId}/valoracion`, data).then(r => r.data),
}