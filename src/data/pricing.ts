export type TripType = 'one-way' | 'airport' | 'hourly'
export type VehicleId = 'e-class' | 'v-class' | 'range-rover' | 's-class' | '5-series'

export interface Vehicle {
  id: VehicleId
  name: string
  shortName: string
  hourly: number
  seats: string
  image: string
}

export interface AirportFare {
  id: string
  name: string
  prices: Partial<Record<VehicleId, number>>
}

export const vehicles: Vehicle[] = [
  {
    id: 'e-class',
    name: 'Mercedes-Benz E-Class',
    shortName: 'E-Class',
    hourly: 50,
    seats: 'Up to 3 passengers',
    image: '/images/e-class-night.jpg',
  },
  {
    id: 'v-class',
    name: 'Mercedes-Benz V-Class',
    shortName: 'V-Class',
    hourly: 70,
    seats: 'Up to 6 passengers',
    image: '/images/v-class-night.jpg',
  },
  {
    id: 'range-rover',
    name: 'Land Rover Range Rover',
    shortName: 'Range Rover',
    hourly: 100,
    seats: 'Up to 4 passengers',
    image: '/images/rr-night.jpg',
  },
  {
    id: 's-class',
    name: 'Mercedes-Benz S-Class',
    shortName: 'S-Class',
    hourly: 75,
    seats: 'Up to 3 passengers',
    image: '/images/s-class-night.jpg',
  },
  {
    id: '5-series',
    name: 'BMW 5 Series',
    shortName: '5 Series',
    hourly: 50,
    seats: 'Up to 3 passengers',
    image: '/images/5-series-night.jpg',
  },
]

export const airports: AirportFare[] = [
  { id: 'lcy', name: 'London City', prices: { 'e-class': 110, '5-series': 110, 's-class': 150, 'v-class': 150, 'range-rover': 195 } },
  { id: 'lhr', name: 'Heathrow', prices: { 'e-class': 100, '5-series': 100, 's-class': 160, 'v-class': 160, 'range-rover': 200 } },
  { id: 'lgw', name: 'Gatwick', prices: { 'e-class': 175, '5-series': 175, 's-class': 260, 'v-class': 260, 'range-rover': 320 } },
  { id: 'ltn', name: 'Luton', prices: { 'e-class': 160, '5-series': 160, 's-class': 230, 'v-class': 230, 'range-rover': 310 } },
  { id: 'stn', name: 'Stansted', prices: { 'e-class': 190, '5-series': 190, 's-class': 260, 'v-class': 260, 'range-rover': 340 } },
  { id: 'fab', name: 'Farnborough', prices: { 'e-class': 150, '5-series': 150, 's-class': 220, 'v-class': 200, 'range-rover': 300 } },
]

export const minimumHours = 4

export const includedMilesPerHour = 10

export const fixedFareFeeNote = '** Drop Off/Pick Up fees apply'

export const pickupDropoffFeeAirportIds = ['lhr', 'lgw', 'stn', 'ltn'] as const

export function airportChargesPickupDropoffFees(airportId: string) {
  return (pickupDropoffFeeAirportIds as readonly string[]).includes(airportId)
}

export function journeyChargesPickupDropoffFees(options: {
  tripType: TripType
  airportId: string
  pickup: string
  dropoff: string
}) {
  if (options.tripType === 'hourly') return false
  if (options.tripType === 'airport') return airportChargesPickupDropoffFees(options.airportId)
  const airport = matchAirport(`${options.pickup} ${options.dropoff}`)
  if (airport) return airportChargesPickupDropoffFees(airport.id)
  const text = `${options.pickup} ${options.dropoff}`.toLowerCase()
  return mentionsHeathrow(text) || text.includes('gatwick') || text.includes('stansted') || text.includes('luton')
}

export type AirportLeg = 'pickup' | 'dropoff'

export const meterRates: Partial<Record<VehicleId, { perMinute: number; perMile: number }>> = {
  'e-class': { perMinute: 1, perMile: 1.6 },
  'v-class': { perMinute: 1.4, perMile: 2.2 },
  'range-rover': { perMinute: 1.75, perMile: 2.5 },
  's-class': { perMinute: 1.5, perMile: 2.4 },
  '5-series': { perMinute: 1, perMile: 1.6 },
}

export const lunrMinimum = 50

export const commissionRate = 0.3

export const heathrowCentralVClassPay = 100

export const earlyArrivalFee = 15

// Default ASAP floor. Can be overridden per quote with the `asapFloor` option (0 = no floor).
export const asapFloor = 55

export type FareKind = 'fixed' | 'dynamic' | 'hourly'

const roundMoney = (amount: number) => Math.round(amount * 100) / 100

const roundDownPounds = (amount: number) => Math.floor(roundMoney(amount))

const serviceProviderFee = (driver: number) => Math.max(lunrMinimum, roundMoney(driver * commissionRate))

export const outsideLondonMiles = 45

const londonPostcode = /\b(?:EC|WC|NW|SE|SW|W|E|N|BR|CR|DA|EN|HA|IG|KT|RM|SM|TW|UB|WD)\d{1,2}[A-Z]?\b/i

function isLondonAddress(text: string) {
  return /\blondon\b/i.test(text) || londonPostcode.test(text)
}

function isFarOutsideLondon(address: string, miles?: number) {
  if (isLondonAddress(address)) return false
  if (miles == null || miles <= outsideLondonMiles) return false
  return true
}

// Postcode districts treated as "central London" for the Heathrow V-Class rule.
// Edit this list to add or remove districts (e.g. add 'W2' or 'SW3').
// A district matches with an optional trailing letter (W1K, SW1A, EC2M) but never
// matches a longer number, so 'E1' does not match E18 and 'W1' does not match W12.
export const centralLondonDistricts = [
  'EC1', 'EC2', 'EC3', 'EC4',
  'WC1', 'WC2',
  'W1',
  'SW1',
  'SE1',
  'NW1',
  'N1',
  'E1',
]

const centralLondonPostcode = new RegExp(`\\b(?:${centralLondonDistricts.join('|')})[A-Z]?\\b`, 'i')

function mentionsHeathrow(text: string) {
  return text.toLowerCase().includes('heathrow') || /\blhr\b/i.test(text)
}

function isCentralLondon(text: string) {
  return centralLondonPostcode.test(text) || text.toLowerCase().includes('central london')
}

export function heathrowToCentral(
  pickup: string,
  dropoff: string,
  airportId = '',
  tripType?: TripType,
  airportLeg?: AirportLeg,
) {
  // Airport trips: the airport side is implied by the selected airport and leg.
  // Pickup leg = from Heathrow, so the other end is the dropoff.
  // Drop-off leg = to Heathrow, so the other end is the pickup.
  if (tripType === 'airport' && airportId === 'lhr') {
    return airportLeg === 'dropoff' ? isCentralLondon(pickup) : isCentralLondon(dropoff)
  }
  if (mentionsHeathrow(pickup) && isCentralLondon(dropoff)) return true
  if (mentionsHeathrow(dropoff) && isCentralLondon(pickup)) return true
  return false
}

export const formatPrice = (amount: number) => {
  const rounded = Math.round(amount * 100) / 100
  return Number.isInteger(rounded) ? `£${rounded}` : `£${rounded.toFixed(2)}`
}

export const hourlyTerms = (hours = minimumHours) =>
  `Minimum ${hours} hour booking. ${includedMilesPerHour} miles included per hour. Further miles are charged at the mileage rate.`

export const oneWayTerms = `The fare is the minutes multiplied by the per-minute rate, plus the miles multiplied by the per-mile rate, plus a service provider fee. A Heathrow journey to central London uses a ${formatPrice(heathrowCentralVClassPay)} driver amount for the V-Class, then adds a service provider fee. An ASAP booking has a minimum fare, ${formatPrice(asapFloor)} by default. Early arrival adds ${formatPrice(earlyArrivalFee)}. The fare is rounded down to the nearest pound.`

export const airportTerms = `These are the fixed fares. A return is double. Drop-off and pick-up fees apply to Heathrow, Gatwick, Stansted and Luton.`

export interface FixedRoute {
  id: string
  name: string
  match: string[]
  prices: Partial<Record<VehicleId, number>>
}

export const fixedRoutes: FixedRoute[] = [
  {
    id: 'raf-northolt',
    name: 'RAF Northolt',
    match: ['raf northolt', 'northolt'],
    prices: { 'e-class': 95, '5-series': 95, 's-class': 150, 'v-class': 150, 'range-rover': 190 },
  },
  {
    id: 'estelle-manor',
    name: 'Estelle Manor',
    match: ['estelle manor', 'estelle'],
    prices: { 'e-class': 220, '5-series': 220, 's-class': 350, 'v-class': 330, 'range-rover': 420 },
  },
  {
    id: 'soho-farmhouse',
    name: 'Soho Farmhouse',
    match: ['soho farmhouse', 'soho farm'],
    prices: { 'e-class': 250, '5-series': 250, 's-class': 360, 'v-class': 340, 'range-rover': 440 },
  },
  {
    id: 'biggin-hill',
    name: 'Biggin Hill',
    match: ['biggin hill', 'biggin'],
    prices: { 'e-class': 150, '5-series': 150, 's-class': 225, 'v-class': 215, 'range-rover': 300 },
  },
  {
    id: 'bicester-village',
    name: 'Bicester Village',
    match: ['bicester village', 'bicester'],
    prices: { 'e-class': 220, '5-series': 220, 's-class': 340, 'v-class': 340, 'range-rover': 450 },
  },
  {
    id: 'ascot',
    name: 'Royal Ascot',
    match: ['royal ascot', 'ascot'],
    prices: { 'e-class': 180, '5-series': 180, 's-class': 260, 'v-class': 260, 'range-rover': 330 },
  },
  {
    id: 'brighton-beach-house',
    name: 'Brighton Beach House',
    match: ['brighton beach house', 'brighton beach'],
    prices: { 'e-class': 220, '5-series': 220, 's-class': 350, 'v-class': 350, 'range-rover': 450 },
  },
  {
    id: 'manchester',
    name: 'Manchester',
    match: ['manchester'],
    prices: { 'e-class': 600, '5-series': 600, 's-class': 750, 'v-class': 750, 'range-rover': 950 },
  },
  {
    id: 'liverpool',
    name: 'Liverpool',
    match: ['liverpool'],
    prices: { 'e-class': 600, '5-series': 600, 's-class': 750, 'v-class': 750, 'range-rover': 950 },
  },
  {
    id: 'birmingham',
    name: 'Birmingham',
    match: ['birmingham'],
    prices: { 'e-class': 350, '5-series': 350, 's-class': 500, 'v-class': 500, 'range-rover': 650 },
  },
]

export const heathrowRoutes: FixedRoute[] = [
  {
    id: 'lhr-estelle-manor',
    name: 'Estelle Manor',
    match: ['estelle manor', 'estelle'],
    prices: { 'e-class': 175, '5-series': 175, 'v-class': 255, 'range-rover': 350, 's-class': 275 },
  },
  {
    id: 'lhr-soho-farmhouse',
    name: 'Soho Farmhouse',
    match: ['soho farmhouse', 'soho farm'],
    prices: { 'e-class': 175, '5-series': 175, 'v-class': 255, 'range-rover': 350, 's-class': 275 },
  },
]

export function matchFixedRoute(pickup: string, dropoff: string, routes: FixedRoute[] = fixedRoutes) {
  const text = `${pickup} ${dropoff}`.toLowerCase()
  const hits = routes.filter((route) => route.match.some((name) => text.includes(name)))
  return hits.length === 1 ? hits[0] : null
}

export type PriceCatalog = {
  vehicles?: Vehicle[]
  airports?: AirportFare[]
  minimumHours?: number
}

export function airportById(id: string, list: AirportFare[] = airports) {
  return list.find((airport) => airport.id === id)
}

const vehicleBrands: Record<VehicleId, string> = {
  'e-class': 'Mercedes-Benz',
  'v-class': 'Mercedes-Benz',
  'range-rover': 'Land Rover',
  's-class': 'Mercedes-Benz',
  '5-series': 'BMW',
}

export function vehicleTitle(vehicle: { id: VehicleId; name: string; shortName: string }) {
  const brand = vehicleBrands[vehicle.id]
  const model = vehicle.shortName.trim() || vehicle.name.trim()
  if (!brand || model.toLowerCase().startsWith(brand.toLowerCase())) return model || vehicle.name
  return `${brand} ${model}`
}

export function vehicleById(id: VehicleId, list: Vehicle[] = vehicles) {
  return list.find((vehicle) => vehicle.id === id)
}

export function matchAirport(text: string, list: AirportFare[] = airports) {
  const value = text.toLowerCase()
  return list.find(
    (airport) => value.includes(airport.name.toLowerCase()) || value.includes(airport.id),
  )
}

const isValidAmount = (value: unknown): value is number =>
  typeof value === 'number' && Number.isFinite(value) && value >= 0

function droppingAtAirport(
  options: { tripType: TripType; pickup: string; dropoff: string; airportLeg?: AirportLeg },
  airport: AirportFare,
) {
  if (options.tripType === 'airport') return options.airportLeg === 'dropoff'
  return options.dropoff.toLowerCase().includes(airport.name.toLowerCase())
}

export function journeyPrice(options: {
  tripType: TripType
  vehicleId: VehicleId
  hours: number
  airportId: string
  pickup: string
  dropoff: string
  returning: boolean
  airportLeg?: AirportLeg
  chargedHours?: number
  miles?: number
  minutes?: number
  asap?: boolean
  earlyArrival?: boolean
  /** Replaces the estimated driver amount for this quote (Excel "Driver override"). */
  driverOverride?: number
  /** Extra costs LUNR covers, added before the LUNR minimum (Excel "Costs LUNR covers"). */
  extraCosts?: number
  /** ASAP fare floor for this quote. Defaults to the exported asapFloor. 0 means no floor. */
  asapFloor?: number
}, catalog: PriceCatalog = {}) {
  const vehicleList = catalog.vehicles ?? vehicles
  const airportList = catalog.airports ?? airports
  const requestedMinimum = catalog.minimumHours && catalog.minimumHours > 0 ? catalog.minimumHours : minimumHours
  const minimum = Math.max(requestedMinimum, minimumHours)
  const vehicle = vehicleById(options.vehicleId, vehicleList)
  if (!vehicle) return null

  if (options.tripType === 'hourly') {
    if (!vehicle.hourly) {
      return { amount: null, summary: `The ${vehicle.shortName} hourly fare is confirmed when you enquire.` }
    }
    const hours = Math.max(options.hours || minimum, minimum)
    const meter = meterRates[options.vehicleId]
    const drivenMiles = options.miles == null ? null : Math.round(options.miles * (options.returning ? 2 : 1) * 10) / 10
    const includedMiles = hours * includedMilesPerHour
    const extraMiles = drivenMiles == null ? 0 : Math.max(0, Math.round((drivenMiles - includedMiles) * 10) / 10)
    const mileageCharge = meter ? Math.round(extraMiles * meter.perMile * 100) / 100 : 0
    const amount = roundDownPounds(vehicle.hourly * hours + mileageCharge)
    const mileageSummary = extraMiles > 0 && meter
      ? ` plus ${extraMiles} miles over the ${includedMiles} included, at ${formatPrice(meter.perMile)} per mile`
      : ''
    return {
      amount,
      kind: 'hourly' as const,
      summary: `${formatPrice(vehicle.hourly)} per hour × ${hours} hour${hours === 1 ? '' : 's'}, ${includedMilesPerHour} miles included per hour${mileageSummary}${options.returning ? ', with the return mileage included' : ''}`,
    }
  }

  const journeyText = `${options.pickup} ${options.dropoff}`.toLowerCase()
  const selectedAirport = options.tripType === 'airport' ? airportById(options.airportId, airportList) : matchAirport(journeyText, airportList)
  const fromHeathrow = selectedAirport?.id === 'lhr' || mentionsHeathrow(journeyText)
  const heathrowHits = fromHeathrow ? heathrowRoutes.filter((route) => route.match.some((name) => journeyText.includes(name))) : []
  const heathrowRoute = heathrowHits.length === 1 ? heathrowHits[0] : null
  const heathrowFare = heathrowRoute?.prices[options.vehicleId]
  if (heathrowRoute && heathrowFare != null) {
    const amount = options.returning ? heathrowFare * 2 : heathrowFare
    return {
      amount,
      kind: 'fixed' as const,
      summary: options.returning
        ? `Fixed fare. ${heathrowRoute.name} from Heathrow, including the return. ${fixedFareFeeNote}`
        : `Fixed fare. ${heathrowRoute.name} from Heathrow. ${fixedFareFeeNote}`,
    }
  }

  const fixedRoute = options.tripType === 'one-way' ? matchFixedRoute(options.pickup, options.dropoff) : null
  const fixedFare = fixedRoute?.prices[options.vehicleId]
  if (fixedRoute && fixedFare != null && !matchAirport(`${options.pickup} ${options.dropoff}`, airportList)) {
    const amount = options.returning ? fixedFare * 2 : fixedFare
    return {
      amount,
      kind: 'fixed' as const,
      summary: options.returning
        ? `Fixed fare. ${fixedRoute.name} from London, including the return`
        : `Fixed fare. ${fixedRoute.name} from London`,
    }
  }

  const airport =
    options.tripType === 'airport'
      ? airportById(options.airportId, airportList)
      : matchAirport(`${options.pickup} ${options.dropoff}`, airportList)

  const airportDropoff = airport ? droppingAtAirport(options, airport) : false
  const addressIsThisAirport = (text: string) => {
    const value = text.toLowerCase()
    return Boolean(airport && (value.includes(airport.name.toLowerCase()) || (airport.id === 'lhr' && mentionsHeathrow(text))))
  }
  const passengerAddress = !airport
    ? ''
    : addressIsThisAirport(options.pickup) && !addressIsThisAirport(options.dropoff)
      ? options.dropoff
      : addressIsThisAirport(options.dropoff) && !addressIsThisAirport(options.pickup)
        ? options.pickup
        : options.tripType === 'airport' && options.airportLeg === 'dropoff'
          ? options.pickup
          : options.dropoff
  const farOutsideLondon = Boolean(airport && isFarOutsideLondon(passengerAddress, options.miles))

  if (airport && !farOutsideLondon) {
    const fare = airport.prices[options.vehicleId]
    if (fare != null) {
      const amount = options.returning ? fare * 2 : fare
      const feeNote = airportChargesPickupDropoffFees(airport.id) ? ` ${fixedFareFeeNote}` : ''
      return {
        amount,
        kind: 'fixed' as const,
        summary: options.returning
          ? `Fixed fare. ${airport.name} return, including the return journey.${feeNote}`
          : airportDropoff
            ? `Fixed fare. ${airport.name} drop-off.${feeNote}`
            : `Fixed fare. ${airport.name} pickup.${feeNote}`,
      }
    }
    return {
      amount: null,
      kind: 'fixed' as const,
      summary: `${airport.name} in a ${vehicle.shortName} is a fixed fare, confirmed when you enquire.`,
    }
  }

  const meter = meterRates[options.vehicleId]
  const miles = options.miles
  const minutes = options.minutes
  if (meter && miles != null && minutes != null && miles >= 0 && minutes >= 0 && (miles > 0 || minutes > 0)) {
    const hasOverride = isValidAmount(options.driverOverride)
    const lhrCentral =
      options.vehicleId === 'v-class' &&
      heathrowToCentral(options.pickup, options.dropoff, options.airportId, options.tripType, options.airportLeg)

    const driver = hasOverride
      ? roundMoney(options.driverOverride as number)
      : lhrCentral
        ? heathrowCentralVClassPay
        : roundMoney(minutes * meter.perMinute + miles * meter.perMile)

    const extraCosts = isValidAmount(options.extraCosts) ? roundMoney(options.extraCosts) : 0
    const fee = serviceProviderFee(driver)
    const floorValue = isValidAmount(options.asapFloor) ? options.asapFloor : asapFloor

    const withFee = roundMoney(driver + extraCosts + fee)
    const floored = options.asap && floorValue > 0 ? Math.max(withFee, floorValue) : withFee
    const oneWay = roundDownPounds(floored + (options.earlyArrival ? earlyArrivalFee : 0))
    const amount = options.returning ? oneWay * 2 : oneWay

    const driverText = hasOverride
      ? `Driver override ${formatPrice(driver)}`
      : lhrCentral
        ? `Heathrow to central London. V-Class driver amount ${formatPrice(driver)}`
        : `${minutes} min × ${formatPrice(meter.perMinute)} + ${miles} mi × ${formatPrice(meter.perMile)} = ${formatPrice(driver)}`

    const extras = [
      extraCosts > 0 ? `plus ${formatPrice(extraCosts)} costs` : '',
      options.asap && floorValue > 0 && floored > withFee ? `ASAP fare raised to ${formatPrice(floorValue)}` : '',
      options.earlyArrival ? `plus ${formatPrice(earlyArrivalFee)} early arrival` : '',
      options.returning ? 'including the return' : '',
    ].filter(Boolean)

    return {
      amount,
      kind: 'dynamic' as const,
      summary: `${driverText}, plus the service provider fee${extras.length ? `, ${extras.join(', ')}` : ''}`,
    }
  }

  if (options.tripType === 'one-way') {
    return {
      amount: null,
      kind: 'dynamic' as const,
      summary: 'The fare is calculated from the minutes and miles once both addresses are set.',
    }
  }

  return { amount: null, kind: 'fixed' as const, summary: `The ${vehicle.shortName} fare is confirmed when you enquire.` }
}
