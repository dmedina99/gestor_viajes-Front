
import api from './api'
import type{ ViajeResumen, ViajeDetalle, ViajeRequest } from '../types'

export const viajeService = {
  listar: () => api.get<ViajeResumen[]>('/viajes').then(r => r.data),
  obtener: (id: number) => api.get<ViajeDetalle>(`/viajes/${id}`).then(r => r.data),
  crear: (data: ViajeRequest) => api.post<ViajeDetalle>('/viajes', data).then(r => r.data),
  actualizar: (id: number, data: ViajeRequest) => api.put<ViajeDetalle>(`/viajes/${id}`, data).then(r => r.data),
  eliminar: (id: number) => api.delete(`/viajes/${id}`)
}