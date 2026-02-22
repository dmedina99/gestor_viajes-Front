// src/services/gastoService.ts
import api from './api'
import type{ GastoViaje, GastoRequest, CategoriaGasto } from '../types'

export const gastoService = {
  listar: (viajeId: number) =>
    api.get<GastoViaje[]>(`/viajes/${viajeId}/gastos`).then(r => r.data),
  crear: (viajeId: number, data: GastoRequest) =>
    api.post<GastoViaje>(`/viajes/${viajeId}/gastos`, data).then(r => r.data),
  eliminar: (viajeId: number, gastoId: number) =>
    api.delete(`/viajes/${viajeId}/gastos/${gastoId}`),
  listarCategorias: () =>
    api.get<CategoriaGasto[]>('/categorias-gasto').then(r => r.data)
}