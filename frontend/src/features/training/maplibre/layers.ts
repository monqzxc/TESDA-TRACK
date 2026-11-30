import { CITY_HIGHLIGHT, PROVINCE_HIGHLIGHT, type ProvinceShape } from '../cityMap.ts'
import type {
  ExpressionSpecification,
  LayerSpecification,
  SourceSpecification,
  StyleSpecification,
} from '@maplibre/maplibre-gl-style-spec'
import type {
  Feature,
  FeatureCollection,
  LineString,
  MultiPolygon,
  Point,
  Polygon,
  Position,
} from 'geojson'
import type { CenterKind } from '../address.ts'
import type { Center } from '../centers.ts'
import type { Reference } from '../useCenters.ts'
import { DEMAND_COLORS, type DemandRegions } from '../demandMap.ts'
import { PIN_TIP_BELOW, RECOMMENDED_TIP_BELOW, SELECTED_TIP_BELOW } from './markers.ts'
import type { RouteProperties } from './routing.ts'
import { FIRST_LABEL_LAYER, type Theme } from './styles.ts'

// The centers and what's drawn around them, as map data over the base map: clustered pins, the selected pin, the
// learner's location or searched place, the search radius, and routes. Pins and clusters are drawn by MapLibre from
// one GeoJSON source, so hundreds of centers cost no DOM elements; markers.ts draws their images.

export const SOURCES = {
  centers: 'centers',
  selected: 'center-selected',
  recommended: 'center-recommended',
  reference: 'center-reference',
  /** How sure the browser is of the learner's location: a circle around the "you are here" pin. */
  accuracy: 'center-reference-accuracy',
  radius: 'center-radius',
  routes: 'center-routes',
  demand: 'regional-demand',
  /** The picked place's outline (a region tapped in the results). */
  place: 'place-outline',
  /** Where the picked place's centers cluster, as heat. */
  heat: 'place-heat',
  /** The selected center's city or municipality, outlined. */
  city: 'center-city',
  /** The selected center's province: its cities' area and its outer border. */
  province: 'center-province',
} as const

export const LAYERS = {
  clusters: 'center-clusters',
  pins: 'center-pins',
  selected: 'center-selected-pins',
  recommended: 'center-recommended-pins',
  referenceHalo: 'center-reference-halo',
  referenceDot: 'center-reference-dot',
  accuracyFill: 'center-reference-accuracy-fill',
  radiusFill: 'center-radius-fill',
  demandFill: 'regional-demand-fill',
  demandLine: 'regional-demand-line',
  placeLine: 'place-outline-line',
  cityFill: 'center-city-fill',
  cityLine: 'center-city-line',
  provinceFill: 'center-province-fill',
  provinceLine: 'center-province-line',
  heat: 'place-heat',
  /** The routes' lines, which pick their travel mode when clicked. */
  routeLines: [
    'center-route-other-line',
    'center-route-other-plane',
    'center-route-chosen-line',
    'center-route-chosen-plane',
  ],
} as const

/** Every route layer, shown only while there's a route. */
export const ROUTE_LAYERS = [
  'center-route-connector',
  'center-route-other-casing',
  'center-route-other-line',
  'center-route-other-plane',
  'center-route-chosen-casing',
  'center-route-chosen-line',
  'center-route-chosen-plane',
] as const

/** Centers closer than this many pixels are drawn as one cluster (Leaflet.markercluster's maxClusterRadius). */
export const CLUSTER_RADIUS = 46
/** The map's deepest zoom. Centers at the same spot stay a cluster even there; it opens as a list instead. */
export const MAX_ZOOM = 19

const BLUE = '#175cd3'
/**
 * The halo around the learner's location or searched place, at rest. The map pulses it for a few beats when the
 * location arrives or Locate is pressed (CenterMapLibre), then puts it back to this.
 */
export const REFERENCE_HALO = {
  radius: 20,
  opacity: ['case', ['get', 'mine'], 0.22, 0.13] as ExpressionSpecification,
}
/** An accuracy wider than this (in metres) is a guess at the town, not a place: no circle is drawn for it. */
export const MAX_ACCURACY_M = 1500
const PALE_BLUE = '#8db2ee'
const ROUTE_CREDIT =
  'Route by <a href="https://project-osrm.org/" target="_blank" rel="noopener noreferrer">OSRM</a> · <a href="https://www.openstreetmap.org/fixthemap" target="_blank" rel="noopener noreferrer">Fix the map</a>'

export interface CenterProperties {
  id: string
  kind: CenterKind
}

export interface OverlayData {
  centers: FeatureCollection<Point, CenterProperties>
  selected: FeatureCollection<Point, CenterProperties>
  /** Centers recommended to the learner: starred, in a source of their own so no cluster folds them in. */
  recommended?: FeatureCollection<Point, CenterProperties>
  reference: FeatureCollection<Point, { mine: boolean }>
  /** The circle the learner's location is somewhere inside, when the browser says. */
  accuracy?: FeatureCollection<Polygon>
  radius: FeatureCollection<Polygon>
  routes: FeatureCollection<LineString, RouteProperties>
  demand?: DemandRegions
  /** The picked place's shape, outlined. */
  place?: FeatureCollection<Polygon | MultiPolygon>
  /** The picked place's centers, drawn as heat. Empty: no heat. */
  heat?: FeatureCollection<Point>
  /** The selected center's city: a soft fill and a clear border. Empty: nothing selected, or outlines not loaded. */
  city?: FeatureCollection<Polygon | MultiPolygon>
  /** The selected center's province: a lighter fill and a solid outer border. Empty: nothing selected. */
  province?: ProvinceShape
}

const collection = <G extends Point | Polygon | LineString, P>(
  features: Feature<G, P>[] = [],
): FeatureCollection<G, P> => ({ type: 'FeatureCollection', features })

export const EMPTY_OVERLAYS: OverlayData = {
  centers: collection(),
  selected: collection(),
  reference: collection(),
  radius: collection(),
  routes: collection(),
}

/** The centers as bare points for the heat layer: each weighs the same. */
export function heatPoints(centers: readonly Center[]): FeatureCollection<Point> {
  return collection(
    centers.flatMap((center) =>
      center.latitude === null || center.longitude === null
        ? []
        : [
            {
              type: 'Feature' as const,
              properties: {},
              geometry: {
                type: 'Point' as const,
                coordinates: [center.longitude, center.latitude],
              },
            },
          ],
    ),
  )
}

/** The mapped centers as points, leaving out those drawn as selected (so a cluster doesn't count them too). */
export function centerPoints(
  centers: readonly Center[],
  except: ReadonlySet<string> = new Set(),
): FeatureCollection<Point, CenterProperties> {
  return collection(
    centers.flatMap((center) =>
      center.latitude === null || center.longitude === null || except.has(center.id)
        ? []
        : [
            {
              type: 'Feature' as const,
              properties: { id: center.id, kind: center.kind },
              geometry: {
                type: 'Point' as const,
                coordinates: [center.longitude, center.latitude],
              },
            },
          ],
    ),
  )
}

export function referencePoint(reference: Reference | null): OverlayData['reference'] {
  if (!reference) return collection()
  return collection([
    {
      type: 'Feature',
      properties: { mine: reference.mine },
      geometry: { type: 'Point', coordinates: [reference.longitude, reference.latitude] },
    },
  ])
}

/** The circle the learner is somewhere inside, `meters` across its radius. None when the browser is far from sure. */
export function accuracyArea(
  point: { latitude: number; longitude: number } | null,
  meters: number | null,
): FeatureCollection<Polygon> {
  if (!point || !meters || meters <= 0 || meters > MAX_ACCURACY_M) return collection()
  return collection([
    {
      type: 'Feature',
      properties: {},
      geometry: { type: 'Polygon', coordinates: [circleRing(point, meters / 1000)] },
    },
  ])
}

const EARTH_RADIUS_KM = 6371.0088

/** The points `km` away from a center on the ground, all around it: a circle that stays round on the map. */
export function circleRing(
  center: { latitude: number; longitude: number },
  km: number,
  steps = 96,
): Position[] {
  const radians = (degrees: number) => (degrees * Math.PI) / 180
  const degrees = (value: number) => (value * 180) / Math.PI
  const lat = radians(center.latitude)
  const lon = radians(center.longitude)
  const angular = km / EARTH_RADIUS_KM
  const ring: Position[] = []
  for (let i = 0; i < steps; i++) {
    const bearing = (2 * Math.PI * i) / steps
    const lat2 = Math.asin(
      Math.sin(lat) * Math.cos(angular) + Math.cos(lat) * Math.sin(angular) * Math.cos(bearing),
    )
    const lon2 =
      lon +
      Math.atan2(
        Math.sin(bearing) * Math.sin(angular) * Math.cos(lat),
        Math.cos(angular) - Math.sin(lat) * Math.sin(lat2),
      )
    ring.push([degrees(lon2), degrees(lat2)])
  }
  ring.push(ring[0])
  return ring
}

export function radiusArea(reference: Reference | null, km: number | null): OverlayData['radius'] {
  if (!reference || !km || km <= 0) return collection()
  return collection([
    {
      type: 'Feature',
      properties: {},
      geometry: { type: 'Polygon', coordinates: [circleRing(reference, km)] },
    },
  ])
}

export function overlaySources(data: OverlayData): Record<string, SourceSpecification> {
  return {
    [SOURCES.demand]: {
      type: 'geojson',
      data: data.demand ?? { type: 'FeatureCollection', features: [] },
      attribution: 'Boundaries: PSA / NAMRIA via OCHA · James Faeldon (CC BY-IGO / MIT)',
    },
    [SOURCES.place]: { type: 'geojson', data: data.place ?? collection() },
    [SOURCES.heat]: { type: 'geojson', data: data.heat ?? collection() },
    [SOURCES.city]: { type: 'geojson', data: data.city ?? collection() },
    [SOURCES.province]: {
      type: 'geojson',
      data: data.province ?? { type: 'FeatureCollection', features: [] },
    },
    [SOURCES.radius]: { type: 'geojson', data: data.radius },
    // The routing service asks to be credited, with a way to report mistakes in the map it routes on. The credit
    // shows while the route layers do.
    [SOURCES.routes]: { type: 'geojson', data: data.routes, attribution: ROUTE_CREDIT },
    [SOURCES.accuracy]: { type: 'geojson', data: data.accuracy ?? collection() },
    [SOURCES.reference]: { type: 'geojson', data: data.reference },
    [SOURCES.centers]: {
      type: 'geojson',
      data: data.centers,
      cluster: true,
      clusterRadius: CLUSTER_RADIUS,
      clusterMaxZoom: MAX_ZOOM,
      maxzoom: MAX_ZOOM + 1,
    },
    [SOURCES.recommended]: {
      type: 'geojson',
      data: data.recommended ?? collection(),
      maxzoom: MAX_ZOOM + 1,
    },
    [SOURCES.selected]: { type: 'geojson', data: data.selected, maxzoom: MAX_ZOOM + 1 },
  }
}

const isConnector: ExpressionSpecification = ['==', ['get', 'connector'], true]
const isChosen: ExpressionSpecification = ['==', ['get', 'chosen'], true]
const isPlane: ExpressionSpecification = ['==', ['get', 'plane'], true]

/** The upright pin images, which stand facing the viewer when the map is tilted. */
const UPRIGHT = {
  'icon-allow-overlap': true,
  'icon-ignore-placement': true,
  'icon-pitch-alignment': 'viewport',
  'icon-rotation-alignment': 'viewport',
} as const

function routeLayers(visible: boolean): LayerSpecification[] {
  const visibility = visible ? 'visible' : 'none'
  const line = (
    id: string,
    chosen: boolean,
    plane: boolean | null,
    color: string,
    width: number,
    opacity: number,
  ): LayerSpecification => ({
    id,
    type: 'line',
    source: SOURCES.routes,
    filter: [
      'all',
      ['!', isConnector],
      chosen ? isChosen : ['!', isChosen],
      ...(plane === null ? [] : [plane ? isPlane : ['!', isPlane]]),
    ] as ExpressionSpecification,
    layout: { 'line-join': 'round', 'line-cap': 'round', visibility },
    paint: {
      'line-color': color,
      'line-width': width,
      'line-opacity': opacity,
      ...(plane ? { 'line-dasharray': [10 / width, 9 / width] } : {}),
    },
  })
  return [
    {
      id: 'center-route-connector',
      type: 'line',
      source: SOURCES.routes,
      filter: ['all', isConnector, isChosen],
      layout: { 'line-cap': 'round', visibility },
      paint: {
        'line-color': BLUE,
        // Plain to see: the route starts up to about 100 m from the learner (their location is rounded before it's
        // routed), and this joins them to it.
        'line-width': 4,
        'line-opacity': 0.9,
        'line-dasharray': [1.5, 1.5],
      },
    },
    // The chosen route last, so it's drawn on top.
    line('center-route-other-casing', false, null, '#ffffff', 7, 0.85),
    line('center-route-other-line', false, false, PALE_BLUE, 4, 0.9),
    line('center-route-other-plane', false, true, PALE_BLUE, 4, 0.9),
    line('center-route-chosen-casing', true, null, '#ffffff', 10, 0.95),
    line('center-route-chosen-line', true, false, BLUE, 6, 0.95),
    line('center-route-chosen-plane', true, true, BLUE, 6, 0.95),
  ]
}

/**
 * The overlays' layers: the radius and routes go under the base map's labels, the rest on top. `routes` hides the route
 * layers, and with them the router's credit, when there are none.
 */
export function overlayLayers(
  theme: Theme,
  routes: boolean,
): { under: LayerSpecification[]; over: LayerSpecification[] } {
  // The searched place's dot: the app's dark navy, or its blue at night (--track-current).
  const placeDot = theme === 'dark' ? '#2f6fe0' : '#102a56'
  return {
    under: [
      {
        id: LAYERS.demandFill,
        type: 'fill',
        source: SOURCES.demand,
        paint: {
          'fill-color': ['get', 'color'],
          'fill-opacity': ['case', ['get', 'selected'], 0.76, 0.56],
        },
      },
      {
        id: LAYERS.demandLine,
        type: 'line',
        source: SOURCES.demand,
        paint: {
          'line-color': ['case', ['get', 'selected'], '#175cd3', '#6f6475'],
          'line-width': ['case', ['get', 'selected'], 3, 1],
          'line-opacity': 0.9,
        },
      },
      // Where the picked place's centers cluster: warm where several sit close, fading out alone. Under the labels and
      // the pins, so it reads as ground, not as markers. It fades as the map zooms in to street level, where the pins
      // say it better.
      {
        id: LAYERS.heat,
        type: 'heatmap',
        source: SOURCES.heat,
        maxzoom: 15,
        paint: {
          'heatmap-weight': 1,
          'heatmap-intensity': ['interpolate', ['linear'], ['zoom'], 5, 0.6, 12, 1.6],
          'heatmap-radius': ['interpolate', ['linear'], ['zoom'], 5, 18, 9, 34, 13, 60],
          'heatmap-opacity': ['interpolate', ['linear'], ['zoom'], 12, 0.75, 15, 0],
          'heatmap-color': [
            'interpolate',
            ['linear'],
            ['heatmap-density'],
            0,
            'rgba(255,243,196,0)',
            0.15,
            DEMAND_COLORS[0],
            0.4,
            DEMAND_COLORS[1],
            0.7,
            DEMAND_COLORS[2],
            1,
            DEMAND_COLORS[3],
          ],
        },
      },
      // The selected center's province: the whole area lightly tinted, with a solid line along its outer edge.
      {
        id: LAYERS.provinceFill,
        type: 'fill',
        source: SOURCES.province,
        filter: ['==', '$type', 'Polygon'],
        paint: {
          'fill-color': PROVINCE_HIGHLIGHT.color,
          'fill-opacity': PROVINCE_HIGHLIGHT.fillOpacity,
        },
      },
      {
        id: LAYERS.provinceLine,
        type: 'line',
        source: SOURCES.province,
        filter: ['==', '$type', 'LineString'],
        layout: { 'line-join': 'round', 'line-cap': 'round' },
        paint: {
          'line-color': PROVINCE_HIGHLIGHT.color,
          'line-width': PROVINCE_HIGHLIGHT.lineWidth,
          'line-opacity': PROVINCE_HIGHLIGHT.lineOpacity,
        },
      },
      // The selected center's city: lightly tinted with a solid border, so it reads as an area, not as heat.
      {
        id: LAYERS.cityFill,
        type: 'fill',
        source: SOURCES.city,
        paint: { 'fill-color': CITY_HIGHLIGHT.color, 'fill-opacity': CITY_HIGHLIGHT.fillOpacity },
      },
      {
        id: LAYERS.cityLine,
        type: 'line',
        source: SOURCES.city,
        paint: {
          'line-color': CITY_HIGHLIGHT.color,
          'line-width': CITY_HIGHLIGHT.lineWidth,
          'line-opacity': CITY_HIGHLIGHT.lineOpacity,
        },
      },
      {
        id: LAYERS.placeLine,
        type: 'line',
        source: SOURCES.place,
        paint: {
          'line-color': '#175cd3',
          'line-width': 2.5,
          'line-opacity': 0.85,
          'line-dasharray': [3, 2],
        },
      },
      {
        id: LAYERS.radiusFill,
        type: 'fill',
        source: SOURCES.radius,
        paint: { 'fill-color': BLUE, 'fill-opacity': 0.08 },
      },
      {
        id: 'center-radius-line',
        type: 'line',
        source: SOURCES.radius,
        paint: { 'line-color': BLUE, 'line-width': 2, 'line-opacity': 0.65 },
      },
      // Under the labels and the pins, so a wide circle doesn't hide the centers inside it.
      {
        id: LAYERS.accuracyFill,
        type: 'fill',
        source: SOURCES.accuracy,
        paint: { 'fill-color': BLUE, 'fill-opacity': 0.1 },
      },
      {
        id: 'center-reference-accuracy-line',
        type: 'line',
        source: SOURCES.accuracy,
        paint: { 'line-color': BLUE, 'line-width': 1, 'line-opacity': 0.4 },
      },
      ...routeLayers(routes),
    ],
    over: [
      {
        id: LAYERS.clusters,
        type: 'symbol',
        source: SOURCES.centers,
        filter: ['has', 'point_count'],
        layout: {
          ...UPRIGHT,
          'icon-image': ['concat', 'cluster-', ['to-string', ['get', 'point_count_abbreviated']]],
        },
      },
      {
        id: LAYERS.pins,
        type: 'symbol',
        source: SOURCES.centers,
        filter: ['!', ['has', 'point_count']],
        layout: {
          ...UPRIGHT,
          'icon-image': ['concat', 'pin-', ['get', 'kind']],
          'icon-anchor': 'bottom',
          'icon-offset': [0, PIN_TIP_BELOW],
        },
      },
      {
        id: LAYERS.recommended,
        type: 'symbol',
        source: SOURCES.recommended,
        layout: {
          ...UPRIGHT,
          'icon-image': ['concat', 'pin-', ['get', 'kind'], '-recommended'],
          'icon-anchor': 'bottom',
          'icon-offset': [0, RECOMMENDED_TIP_BELOW],
        },
      },
      {
        id: LAYERS.selected,
        type: 'symbol',
        source: SOURCES.selected,
        layout: {
          ...UPRIGHT,
          'icon-image': ['concat', 'pin-', ['get', 'kind'], '-selected'],
          'icon-anchor': 'bottom',
          'icon-offset': [0, SELECTED_TIP_BELOW],
        },
      },
      // The learner's location or searched place last, over the centers' pins and clusters, so none of them hides it.
      {
        id: LAYERS.referenceHalo,
        type: 'circle',
        source: SOURCES.reference,
        paint: {
          'circle-radius': REFERENCE_HALO.radius,
          'circle-color': ['case', ['get', 'mine'], BLUE, '#102a56'],
          'circle-opacity': REFERENCE_HALO.opacity,
          'circle-pitch-alignment': 'map',
        },
      },
      {
        id: LAYERS.referenceDot,
        type: 'circle',
        source: SOURCES.reference,
        paint: {
          'circle-radius': 9.5,
          'circle-color': ['case', ['get', 'mine'], BLUE, placeDot],
          'circle-stroke-width': 3,
          'circle-stroke-color': '#ffffff',
        },
      },
    ],
  }
}

/** The base map with the overlays added: the radius and routes under its labels, everything else on top. */
export function withOverlays(
  base: StyleSpecification,
  data: OverlayData,
  theme: Theme,
): StyleSpecification {
  const { under, over } = overlayLayers(theme, data.routes.features.length > 0)
  const labels = base.layers.findIndex((layer) => layer.id === FIRST_LABEL_LAYER)
  const at = labels === -1 ? base.layers.length : labels
  return {
    ...base,
    sources: { ...base.sources, ...overlaySources(data) },
    layers: [...base.layers.slice(0, at), ...under, ...base.layers.slice(at), ...over],
  }
}
