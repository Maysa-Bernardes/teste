"use client"

import { useEffect, useRef, useState } from "react"
import type { Vehicle, Telemetry } from "@/lib/types"

interface MapViewProps {
  vehicles: (Vehicle & { last_telemetry?: Telemetry | null })[]
  selectedVehicleId: number | null
  onMarkerClick?: (vehicleId: number) => void
  routePoints?: [number, number][]
  onRouteClick?: (lat: number, lng: number) => void
  className?: string
}

export function MapView({ vehicles, selectedVehicleId, onMarkerClick, routePoints, onRouteClick, className }: MapViewProps) {
  const mapRef = useRef<HTMLDivElement>(null)
  const mapInstanceRef = useRef<L.Map | null>(null)
  const markersRef = useRef<L.Marker[]>([])
  const polylineRef = useRef<L.Polyline | null>(null)
  const popupMarkerRef = useRef<L.Marker | null>(null)
  const [leafletLoaded, setLeafletLoaded] = useState(false)

  useEffect(() => {
    if (typeof window === "undefined") return

    const link = document.createElement("link")
    link.rel = "stylesheet"
    link.href = "https://unpkg.com/leaflet@1.9.4/dist/leaflet.css"
    document.head.appendChild(link)

    import("leaflet").then((L) => {
      if (!mapRef.current || mapInstanceRef.current) return

      const map = L.map(mapRef.current, {
        zoomControl: false,
        attributionControl: false,
      }).setView([-15.77, -47.92], 4)

      L.tileLayer("https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png", {
        maxZoom: 19,
      }).addTo(map)

      L.control.zoom({ position: "topright" }).addTo(map)

      mapInstanceRef.current = map
      setLeafletLoaded(true)
    })

    return () => {
      if (mapInstanceRef.current) {
        mapInstanceRef.current.remove()
        mapInstanceRef.current = null
      }
    }
  }, [])

  useEffect(() => {
    if (!leafletLoaded || !mapInstanceRef.current) return

    import("leaflet").then((L) => {
      const map = mapInstanceRef.current!

      markersRef.current.forEach((m) => m.remove())
      markersRef.current = []

      vehicles.forEach((v) => {
        const telem = v.last_telemetry
        if (!telem) return

        const parsed = typeof telem === "string" ? JSON.parse(telem) : telem
        if (!parsed?.latitude || !parsed?.longitude) return

        const isSelected = v.id === selectedVehicleId
        const isOnline = v.is_online

        const iconHtml = `
          <div style="
            width: 36px;
            height: 36px;
            display: flex;
            align-items: center;
            justify-content: center;
            border-radius: 50%;
            background: ${isSelected ? "#00F5FF" : isOnline ? "#1C1F26" : "#1C1F26"};
            border: 2px solid ${isOnline ? "#00F5FF" : "#555"};
            ${isSelected ? "box-shadow: 0 0 16px rgba(0,245,255,0.6);" : ""}
          ">
            <svg width="20" height="20" viewBox="0 0 256 256" fill="${isOnline ? "#00F5FF" : "#888"}">
              <path d="M240,112H229.2A101.2,101.2,0,0,0,144,26.8V16a8,8,0,0,0-16,0v8H112V16a8,8,0,0,0-16,0V26.8A101.2,101.2,0,0,0,26.8,112H16a8,8,0,0,0,0,16H26.8A101.2,101.2,0,0,0,96,213.2V224a8,8,0,0,0,16,0v-8h16v8a8,8,0,0,0,16,0V213.2A101.2,101.2,0,0,0,229.2,128H240a8,8,0,0,0,0-16ZM128,200a72,72,0,1,1,72-72A72.1,72.1,0,0,1,128,200Z"/>
            </svg>
          </div>
        `

        const icon = L.divIcon({
          html: iconHtml,
          className: "",
          iconSize: [36, 36],
          iconAnchor: [18, 18],
        })

        const marker = L.marker([parsed.latitude, parsed.longitude], { icon }).addTo(map)
        marker.bindTooltip(v.nickname, {
          permanent: isSelected,
          direction: "top",
          offset: [0, -20],
          className: "leaflet-tooltip-custom",
        })

        if (onMarkerClick) {
          marker.on("click", () => onMarkerClick(v.id))
        }

        markersRef.current.push(marker)

        if (isSelected) {
          map.setView([parsed.latitude, parsed.longitude], 15, { animate: true })
        }
      })
    })
  }, [leafletLoaded, vehicles, selectedVehicleId, onMarkerClick])

  useEffect(() => {
    if (!leafletLoaded || !mapInstanceRef.current) return

    import("leaflet").then((L) => {
      const map = mapInstanceRef.current!

      if (polylineRef.current) {
        polylineRef.current.remove()
        polylineRef.current = null
      }

      if (routePoints && routePoints.length > 1) {
        const line = L.polyline(routePoints, {
          color: "#00F5FF",
          weight: 4,
          opacity: 0.8,
        }).addTo(map)
        polylineRef.current = line
        map.fitBounds(line.getBounds(), { padding: [40, 40] })

        // Click on route to get address
        line.on("click", async (e: L.LeafletMouseEvent) => {
          const { lat, lng } = e.latlng

          if (popupMarkerRef.current) {
            popupMarkerRef.current.remove()
          }

          const pulseIcon = L.divIcon({
            html: `<div style="width:14px;height:14px;background:#00F5FF;border-radius:50%;border:2px solid #fff;box-shadow:0 0 10px rgba(0,245,255,0.7);"></div>`,
            className: "",
            iconSize: [14, 14],
            iconAnchor: [7, 7],
          })

          const marker = L.marker([lat, lng], { icon: pulseIcon }).addTo(map)
          marker.bindPopup(`<div style="color:#0B0E14;font-size:12px;min-width:180px;text-align:center;padding:4px;">Buscando endereco...</div>`).openPopup()
          popupMarkerRef.current = marker

          if (onRouteClick) onRouteClick(lat, lng)

          try {
            const res = await fetch(
              `https://nominatim.openstreetmap.org/reverse?format=json&lat=${lat}&lon=${lng}&addressdetails=1&accept-language=pt-BR`,
              { headers: { "User-Agent": "GuardiaoVeicular/1.0" } }
            )
            const data = await res.json()
            const a = data.address || {}
            const road = a.road || a.pedestrian || a.footway || ""
            const number = a.house_number || ""
            const suburb = a.suburb || a.neighbourhood || ""
            const city = a.city || a.town || a.village || ""
            const postcode = a.postcode || ""

            const parts = [
              road && number ? `${road}, ${number}` : road,
              suburb,
              city,
              postcode ? `CEP ${postcode}` : "",
            ].filter(Boolean)

            const address = parts.join(" - ") || data.display_name || "Endereco nao encontrado"

            marker.setPopupContent(
              `<div style="color:#0B0E14;font-size:12px;min-width:200px;padding:4px;">
                <strong style="display:block;margin-bottom:4px;">${address}</strong>
                <span style="font-size:10px;opacity:0.7;">${lat.toFixed(5)}, ${lng.toFixed(5)}</span>
              </div>`
            )
          } catch {
            marker.setPopupContent(
              `<div style="color:#0B0E14;font-size:12px;padding:4px;">${lat.toFixed(5)}, ${lng.toFixed(5)}</div>`
            )
          }
        })
      }
    })
  }, [leafletLoaded, routePoints, onRouteClick])

  return (
    <div
      ref={mapRef}
      className={className}
      style={{ background: "#0B0E14", zIndex: 0, position: "relative" }}
    />
  )
}
