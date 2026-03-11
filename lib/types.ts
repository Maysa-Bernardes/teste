export interface User {
  id: number
  name: string
  email: string
  avatar_url: string | null
  telefone: string | null
  cpf: string | null
  google_id: string | null
}

export interface Vehicle {
  id: number
  user_id: number
  nickname: string
  plate: string
  brand: string
  model: string
  color: string | null
  year: number | null
  vehicle_type: 'car' | 'motorcycle'
  hardware_id: string
  alarm_status: 'armed' | 'disarmed'
  is_online: boolean
  created_at: string
}

export interface Telemetry {
  id: number
  vehicle_id: number
  latitude: number
  longitude: number
  speed: number
  ignition: boolean
  recorded_at: string
}

export interface Alert {
  id: number
  vehicle_id: number
  alert_type: 'vibration' | 'intrusion' | 'speeding' | 'geofence'
  message: string
  latitude: number | null
  longitude: number | null
  is_read: boolean
  created_at: string
  vehicle_nickname?: string
  vehicle_plate?: string
}

export interface RouteHistory {
  id: number
  vehicle_id: number
  start_time: string
  end_time: string | null
  total_distance_km: number
  max_speed: number
}

export interface RoutePoint {
  id: number
  route_id: number
  latitude: number
  longitude: number
  speed: number
  recorded_at: string
}
