// src/services/checklistService.ts
import api from './api'
import type{ ChecklistItem, ChecklistRequest } from '../types'

export const checklistService = {
  listar: (viajeId: number) =>
    api.get<ChecklistItem[]>(`/viajes/${viajeId}/checklist`).then(r => r.data),
  crear: (viajeId: number, data: ChecklistRequest) =>
    api.post<ChecklistItem>(`/viajes/${viajeId}/checklist`, data).then(r => r.data),
  toggle: (viajeId: number, itemId: number) =>
    api.patch<ChecklistItem>(`/viajes/${viajeId}/checklist/${itemId}/toggle`).then(r => r.data),
  eliminar: (viajeId: number, itemId: number) =>
    api.delete(`/viajes/${viajeId}/checklist/${itemId}`)
}
