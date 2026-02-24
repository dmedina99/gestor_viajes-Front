export async function geocodificar(lugar: string): Promise<{ latitud: number; longitud: number } | null> {
  try {
    const url = `https://nominatim.openstreetmap.org/search?q=${encodeURIComponent(lugar)}&format=json&limit=1`
    const response = await fetch(url, {
      headers: { 'Accept-Language': 'es' }
    })
    const data = await response.json()
    if (data.length > 0) {
      return {
        latitud:  parseFloat(data[0].lat),
        longitud: parseFloat(data[0].lon),
      }
    }
    return null
  } catch {
    return null
  }
}