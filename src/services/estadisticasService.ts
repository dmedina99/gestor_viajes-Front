import api from './api'
import type{ ViajeResumen } from '../types'

export interface DashboardStats {
  totalViajes: number
  viajesCompletados: number
  viajesEnCurso: number
  viajesPlanificando: number
  totalPaisesVisitados: number
  gastoTotalAcumulado: number
  proximoViaje: ViajeResumen | null
  ultimoViaje: ViajeResumen | null
  viajeEnCurso: ViajeResumen | null
}

export const estadisticasService = {
  getDashboard: async (): Promise<DashboardStats> => {
    const viajes = await api.get<ViajeResumen[]>('/viajes').then(r => r.data)

    const hoy = new Date().toISOString().split('T')[0]

    const completados = viajes.filter(v => v.estado === 'completado')
    const enCurso = viajes.filter(v => v.estado === 'en_curso')
    const planificando = viajes.filter(v =>
      v.estado === 'planificando' || v.estado === 'reservado'
    )
    const proximos = viajes
      .filter(v => v.fechaInicio > hoy && (v.estado === 'planificando' || v.estado === 'reservado'))
      .sort((a, b) => a.fechaInicio.localeCompare(b.fechaInicio))

    const paises = new Set(
      viajes.filter(v => v.pais && v.estado === 'completado').map(v => v.pais)
    )

    const gastoTotal = viajes.reduce((sum, v) => sum + (v.gastoTotal ?? 0), 0)

    return {
      totalViajes:            viajes.length,
      viajesCompletados:      completados.length,
      viajesEnCurso:          enCurso.length,
      viajesPlanificando:     planificando.length,
      totalPaisesVisitados:   paises.size,
      gastoTotalAcumulado:    gastoTotal,
      proximoViaje:           proximos[0] ?? null,
      ultimoViaje:            completados[completados.length - 1] ?? null,
      viajeEnCurso:           enCurso[0] ?? null,
    }
  }
}