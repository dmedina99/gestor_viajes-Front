// src/services/documentoService.ts
import api from './api'
import type{ DocumentoViaje, DocumentoRequest } from '../types'

export const documentoService = {
  listar: (viajeId: number) =>
    api.get<DocumentoViaje[]>(`/viajes/${viajeId}/documentos`).then(r => r.data),
  crear: (viajeId: number, data: DocumentoRequest) =>
    api.post<DocumentoViaje>(`/viajes/${viajeId}/documentos`, data).then(r => r.data),
  eliminar: (viajeId: number, documentoId: number) =>
    api.delete(`/viajes/${viajeId}/documentos/${documentoId}`),
  actualizar: (viajeId: number, documentoId: number, data: DocumentoRequest) =>
  api.put<DocumentoViaje>(`/viajes/${viajeId}/documentos/${documentoId}`, data).then(r => r.data),
}