import api from './api'

export interface Plantilla {
  id: number
  nombre: string
  categoria: string
  orden: number
  activa: boolean
}

export interface PlantillaRequest {
  nombre: string
  categoria: string
  orden?: number
  activa?: boolean
}

export const plantillaService = {
  listar: () =>
    api.get<Plantilla[]>('/plantillas-checklist').then(r => r.data),
  crear: (data: PlantillaRequest) =>
    api.post<Plantilla>('/plantillas-checklist', data).then(r => r.data),
  actualizar: (id: number, data: PlantillaRequest) =>
    api.put<Plantilla>(`/plantillas-checklist/${id}`, data).then(r => r.data),
  eliminar: (id: number) =>
    api.delete(`/plantillas-checklist/${id}`),
}