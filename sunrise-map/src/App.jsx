import { useState, useEffect, useMemo, useRef, useCallback } from 'react'
import { MapContainer, TileLayer, GeoJSON, Marker, Popup, useMap } from 'react-leaflet'
import L from 'leaflet'
import Fuse from 'fuse.js'
import { amenities, getNearestAmenities } from './data/amenities'
import './index.css'

delete L.Icon.Default.prototype._getIconUrl
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-icon-2x.png',
  iconUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-icon.png',
  shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-shadow.png',
})

const CENTER = [33.3235, -111.5835]

const lotStyle = {
  color: '#c2410c',
  weight: 1,
  fillColor: '#fdba74',
  fillOpacity: 0.35,
}

const highlightStyle = {
  color: '#d97706',
  weight: 3,
  fillColor: '#f59e0b',
  fillOpacity: 0.7,
}

function FlyToBounds({ bounds }) {
  const map = useMap()
  useEffect(() => {
    if (bounds) {
      map.flyToBounds(bounds, { padding: [40, 40], maxZoom: 18, duration: 1.2 })
    }
  }, [bounds, map])
  return null
}

function App() {
  const [lotsData, setLotsData] = useState(null)
  const [loading, setLoading] = useState(true)
  const [searchQuery, setSearchQuery] = useState('')
  const [searchResults, setSearchResults] = useState([])
  const [selectedLot, setSelectedLot] = useState(null)
  const [isSheetOpen, setIsSheetOpen] = useState(false)
  const [highlightedId, setHighlightedId] = useState(null)
  const [geoJsonLayer, setGeoJsonLayer] = useState(null)
  const inputRef = useRef(null)
  const fileRef = useRef(null)

  useEffect(() => {
    fetch('/lots.geojson')
      .then((res) => {
        if (!res.ok) throw new Error('Failed to load lots')
        return res.json()
      })
      .then((data) => {
        setLotsData(data)
        setLoading(false)
      })
      .catch((err) => {
        console.error(err)
        setLoading(false)
      })
  }, [])

  const fuse = useMemo(() => {
    if (!lotsData) return null
    return new Fuse(lotsData.features, {
      keys: [
        { name: 'properties.lotNumber', weight: 0.7 },
        { name: 'properties.street', weight: 0.3 },
      ],
      threshold: 0.35,
      ignoreLocation: true,
    })
  }, [lotsData])

  const handleSearch = useCallback((value) => {
    setSearchQuery(value)
    if (!fuse || value.trim().length === 0) {
      setSearchResults([])
      return
    }
    const results = fuse.search(value.trim()).slice(0, 8)
    setSearchResults(results)
  }, [fuse])

  const selectResult = useCallback((feature) => {
    setSearchQuery(feature.properties.lotNumber + ' ' + feature.properties.street)
    setSearchResults([])
    setSelectedLot(feature)
    setHighlightedId(feature.properties.lotNumber)
    setIsSheetOpen(true)
  }, [])

  const clearSearch = useCallback(() => {
    setSearchQuery('')
    setSearchResults([])
    setSelectedLot(null)
    setHighlightedId(null)
    setIsSheetOpen(false)
    inputRef.current?.focus()
  }, [])

  const onEachLotFeature = useCallback((feature, layer) => {
    const id = feature.properties.lotNumber
    layer.on({
      click: () => {
        setSelectedLot(feature)
        setHighlightedId(id)
        setIsSheetOpen(true)
      },
      mouseover: () => {
        if (highlightedId !== id) {
          layer.setStyle({ weight: 2, fillOpacity: 0.6 })
        }
      },
      mouseout: () => {
        if (highlightedId !== id) {
          layer.setStyle(lotStyle)
          geoJsonLayer?.resetStyle(layer)
        }
      },
    })
  }, [highlightedId, geoJsonLayer])

  const lotStyleFn = useCallback((feature) => {
    if (feature.properties.lotNumber === highlightedId) {
      return highlightStyle
    }
    return lotStyle
  }, [highlightedId])

  const nearestAmenities = useMemo(() => {
    if (!selectedLot) return []
    const coords = selectedLot.geometry.coordinates[0]
    const lng = coords[0][0]
    const lat = coords[0][1]
    return getNearestAmenities(lng, lat)
  }, [selectedLot])

  const directionsUrl = useMemo(() => {
    if (!selectedLot) return '#'
    const coords = selectedLot.geometry.coordinates[0]
    const lng = coords[0][0]
    const lat = coords[0][1]
    const address = encodeURIComponent(selectedLot.properties.address + ', Apache Junction, AZ')
    return `https://www.google.com/maps/dir/?api=1&destination=${lat},${lng}&destination_place_id=${address}`
  }, [selectedLot])

  const handleImportCsv = useCallback((file) => {
    const reader = new FileReader()
    reader.onload = (e) => {
      const text = e.target.result
      const lines = text.split(/\r?\n/).filter((line) => line.trim().length > 0)
      if (lines.length < 2) return

      const header = lines[0].split(',').map((h) => h.trim().toLowerCase())
      const idxLot = header.indexOf('lot_number')
      const idxStreet = header.indexOf('street_name')
      const idxX = header.indexOf('bbox_x')
      const idxY = header.indexOf('bbox_y')
      const idxW = header.indexOf('bbox_w')
      const idxH = header.indexOf('bbox_h')

      if (idxLot < 0) return

      const features = []
      for (let i = 1; i < lines.length; i++) {
        const cols = lines[i].split(',')
        const lotNumber = cols[idxLot]?.trim()
        if (!lotNumber) continue

        const street = idxStreet >= 0 ? cols[idxStreet]?.trim() : ''
        const x = idxX >= 0 ? parseFloat(cols[idxX]) : null
        const y = idxY >= 0 ? parseFloat(cols[idxY]) : null
        const w = idxW >= 0 ? parseFloat(cols[idxW]) : null
        const h = idxH >= 0 ? parseFloat(cols[idxH]) : null

        let geometry = null
        if (x != null && y != null && w != null && h != null) {
          geometry = {
            type: 'Polygon',
            coordinates: [[
              [x, y],
              [x + w, y],
              [x + w, y + h],
              [x, y + h],
              [x, y],
            ]],
          }
        }

        features.push({
          type: 'Feature',
          properties: {
            lotNumber,
            street: street || 'Unknown',
            section: street || 'Unknown',
            address: street ? `${lotNumber} ${street}` : lotNumber,
          },
          geometry,
        })
      }

      if (features.length > 0) {
        const fc = { type: 'FeatureCollection', features }
        setLotsData(fc)
      }
    }
    reader.readAsText(file)
  }, [])

  const onFileChange = useCallback((e) => {
    const file = e.target.files?.[0]
    if (file) {
      handleImportCsv(file)
    }
    e.target.value = ''
  }, [handleImportCsv])

  if (loading) {
    return <div className="loading-screen">Loading community map…</div>
  }

  if (!lotsData) {
    return <div className="loading-screen">Unable to load lot data.</div>
  }

  return (
    <div className="map-container">
      <MapContainer
        center={CENTER}
        zoom={16}
        zoomControl={true}
        attributionControl={true}
        className="map-container"
      >
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />

        <FlyToBounds
          bounds={
            selectedLot
              ? L.geoJSON(selectedLot).getBounds()
              : null
          }
        />

        <GeoJSON
          key={highlightedId}
          data={lotsData}
          style={lotStyleFn}
          onEachFeature={onEachLotFeature}
          ref={setGeoJsonLayer}
        />

        {amenities.map((a) => (
          <Marker key={a.id} position={[a.lat, a.lng]}>
            <Popup>
              <strong>{a.name}</strong>
            </Popup>
          </Marker>
        ))}
      </MapContainer>

      {/* Search */}
      <div className="search-bar">
        <div className="search-input-wrapper">
          <input
            ref={inputRef}
            className="search-input"
            type="text"
            placeholder="Search lot # or street..."
            value={searchQuery}
            onChange={(e) => handleSearch(e.target.value)}
          />
          {searchQuery && (
            <button className="search-clear" onClick={clearSearch} aria-label="Clear search">
              ✕
            </button>
          )}
        </div>

        {searchResults.length > 0 && (
          <div className="search-results">
            {searchResults.map((r) => (
              <div
                key={r.item.properties.lotNumber}
                className="search-result-item"
                onClick={() => selectResult(r.item)}
              >
                <div className="search-result-lot">
                  Lot #{r.item.properties.lotNumber}
                </div>
                <div className="search-result-street">
                  {r.item.properties.street}
                </div>
              </div>
            ))}
          </div>
        )}

        {searchQuery && searchResults.length === 0 && (
          <div className="search-results">
            <div className="search-no-results">No lots found</div>
          </div>
        )}
      </div>

      {/* Import */}
      <div style={{ position: 'absolute', top: 12, right: 12, zIndex: 1000 }}>
        <button
          onClick={() => fileRef.current?.click()}
          style={{
            background: 'white',
            border: '1px solid #d1d5db',
            borderRadius: 10,
            padding: '8px 12px',
            fontSize: 13,
            boxShadow: '0 2px 8px rgba(0,0,0,0.12)',
            cursor: 'pointer',
          }}
        >
          Import CSV
        </button>
        <input
          ref={fileRef}
          type="file"
          accept=".csv,text/csv"
          style={{ display: 'none' }}
          onChange={onFileChange}
        />
      </div>

      {/* Legend */}
      <div className="legend">
        <div className="legend-title">Sunrise Lots</div>
        <div className="legend-item">
          <div className="legend-color" style={{ background: '#fdba74' }} />
          <span>Available Lot</span>
        </div>
        <div className="legend-item">
          <div className="legend-color" style={{ background: '#f59e0b' }} />
          <span>Selected Lot</span>
        </div>
        <div className="legend-item">
          <div className="legend-color" style={{ background: '#3b82f6' }} />
          <span>Amenity</span>
        </div>
      </div>

      {/* Bottom sheet */}
      <div
        className={'bottom-sheet-backdrop ' + (isSheetOpen ? 'open' : '')}
        onClick={() => setIsSheetOpen(false)}
      />
      <div className={'bottom-sheet ' + (isSheetOpen ? 'open' : '')}>
        <div className="bottom-sheet-handle" />
        {selectedLot && (
          <>
            <div className="bottom-sheet-header" style={{ position: 'relative' }}>
              <button
                className="close-sheet"
                onClick={() => setIsSheetOpen(false)}
                aria-label="Close"
              >
                ✕
              </button>
              <p className="bottom-sheet-title">
                Lot #{selectedLot.properties.lotNumber}
              </p>
              <p className="bottom-sheet-subtitle">
                {selectedLot.properties.address}
              </p>
            </div>
            <div className="bottom-sheet-body">
              <div className="detail-row">
                <span className="detail-label">Lot Number</span>
                <span className="detail-value">#{selectedLot.properties.lotNumber}</span>
              </div>
              <div className="detail-row">
                <span className="detail-label">Street</span>
                <span className="detail-value">{selectedLot.properties.street}</span>
              </div>
              <div className="detail-row">
                <span className="detail-label">Section</span>
                <span className="detail-value">{selectedLot.properties.section}</span>
              </div>

              {nearestAmenities.length > 0 && (
                <div className="amenities-section">
                  <div className="amenities-title">Nearest Amenities</div>
                  {nearestAmenities.map((a) => (
                    <span key={a.id} className="amenity-tag">
                      {a.name} · {a.distance.toFixed(2)} mi
                    </span>
                  ))}
                </div>
              )}

              <a
                className="directions-button"
                href={directionsUrl}
                target="_blank"
                rel="noreferrer"
              >
                Get Directions
              </a>
            </div>
          </>
        )}
      </div>
    </div>
  )
}

export default App
