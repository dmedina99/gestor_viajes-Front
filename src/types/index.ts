// src/types/index.ts

export type EstadoViaje = 'planificando' | 'reservado' | 'en_curso' | 'completado' | 'cancelado'
export type TipoViaje = 'vacaciones' | 'trabajo' | 'escapada' | 'aventura' | 'cultural' | 'playa' | 'otro'
export type TipoActividad = 'visita' | 'comida' | 'transporte' | 'alojamiento' | 'compras' | 'ocio' | 'descanso' | 'otro'
export type MetodoPago = 'efectivo' | 'tarjeta' | 'bizum' | 'otro'
export type TipoDocumento = 'vuelo' | 'hotel' | 'alquiler_coche' | 'seguro' | 'actividad' | 'tren' | 'bus' | 'ferry' | 'otro'
export type EstadoDocumento = 'pendiente' | 'confirmado' | 'cancelado'
export type CategoriaChecklist = 'documentos' | 'electronica' | 'higiene' | 'ropa' | 'medicinas' | 'varios'

export interface ViajeResumen {
  id: number
  nombre: string
  destinoPrincipal: string
  pais?: string
  codigoPais?: string
  fechaInicio: string
  fechaFin: string
  estado: EstadoViaje
  tipo: TipoViaje
  presupuestoEstimado?: number
  gastoTotal: number
  moneda: string
  numViajeros: number
  totalDias: number
  imagenUrl?: string
    latitud?: number
  longitud?: number
}

export interface ViajeDetalle extends ViajeResumen {
  descripcion?: string
  destinosSecundarios?: string
  latitud?: number
  longitud?: number
  notas?: string
  fechaCreacion: string
}

export interface ViajeRequest {
  nombre: string
  descripcion?: string
  destinoPrincipal: string
  destinosSecundarios?: string
  pais?: string
  codigoPais?: string
  latitud?: number
  longitud?: number
  fechaInicio: string
  fechaFin: string
  presupuestoEstimado?: number
  moneda?: string
  estado?: EstadoViaje
  tipo?: TipoViaje
  numViajeros?: number
  notas?: string
  imagenUrl?: string
}

export interface Actividad {
  id: number
  diaId: number
  nombre: string
  descripcion?: string
  horaInicio?: string
  horaFin?: string
  ubicacion?: string
  latitud?: number
  longitud?: number
  tipo: TipoActividad
  costeEstimado?: number
  reservaNecesaria: boolean
  reservaConfirmada: boolean
  urlReserva?: string
  notas?: string
  orden: number
  completada: boolean
}

export interface DiaItinerario {
  id: number
  viajeId: number
  numeroDia: number
  fecha: string
  titulo?: string
  notas?: string
  ciudad?: string
  actividades: Actividad[]
}

export interface CategoriaGasto {
  id: number
  nombre: string
  icono?: string
  color?: string
  activa: boolean
}

export interface GastoViaje {
  id: number
  viajeId: number
  categoriaId: number
  categoriaNombre: string
  categoriaIcono?: string
  categoriaColor?: string
  cantidad: number
  moneda: string
  descripcion?: string
  fecha: string
  metodoPago: MetodoPago
  notas?: string
}

export interface GastoRequest {
  categoriaId: number
  cantidad: number
  moneda?: string
  descripcion?: string
  fecha: string
  metodoPago?: MetodoPago
  notas?: string
}

export interface DocumentoViaje {
  id: number
  viajeId: number
  tipo: TipoDocumento
  titulo: string
  numeroConfirmacion?: string
  proveedor?: string
  fechaInicio?: string
  fechaFin?: string
  ubicacion?: string
  coste?: number
  urlReserva?: string
  notas?: string
  estado: EstadoDocumento
}

export interface DocumentoRequest {
  tipo?: TipoDocumento
  titulo: string
  numeroConfirmacion?: string
  proveedor?: string
  fechaInicio?: string
  fechaFin?: string
  ubicacion?: string
  coste?: number
  urlReserva?: string
  notas?: string
  estado?: EstadoDocumento
}

export interface ChecklistItem {
  id: number
  viajeId: number
  nombre: string
  categoria: CategoriaChecklist
  completado: boolean
  orden: number
  notas?: string
}

export interface ChecklistRequest {
  nombre: string
  categoria?: CategoriaChecklist
  orden?: number
  notas?: string
}