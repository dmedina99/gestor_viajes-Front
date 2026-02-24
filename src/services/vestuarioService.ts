export const vestuarioService = {
  comprobarDisponibilidad: async (): Promise<boolean> => {
    try {
      const response = await fetch('http://localhost:8082/api/prendas', {
        signal: AbortSignal.timeout(3000)
      })
      return response.ok
    } catch {
      return false
    }
  },

  getUrlMaleta: (viajeId: number, nombreViaje: string): string => {
    const params = new URLSearchParams({
      viajeId: viajeId.toString(),
      nombreViaje: nombreViaje,
      origen: 'gestor-viajes'
    })
    return `http://localhost:8082?${params.toString()}`
  }
}