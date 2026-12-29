import type { MethodId } from "./records"

export interface City {
  id: string
  country: string
  lat: number
  lng: number
  timeZone: string
  method: MethodId
}

const rows: [string, string, number, number, string, MethodId][] = [
  ["Kabul", "Afghanistan", 34.53, 69.17, "Asia/Kabul", "Karachi"],
  ["Algiers", "Algeria", 36.75, 3.06, "Africa/Algiers", "MuslimWorldLeague"],
  ["Melbourne", "Australia", -37.81, 144.96, "Australia/Melbourne", "MuslimWorldLeague"],
  ["Sydney", "Australia", -33.87, 151.21, "Australia/Sydney", "MuslimWorldLeague"],
  ["Manama", "Bahrain", 26.23, 50.59, "Asia/Bahrain", "UmmAlQura"],
  ["Chattogram", "Bangladesh", 22.36, 91.78, "Asia/Dhaka", "Karachi"],
  ["Dhaka", "Bangladesh", 23.81, 90.41, "Asia/Dhaka", "Karachi"],
  ["Khulna", "Bangladesh", 22.82, 89.55, "Asia/Dhaka", "Karachi"],
  ["Rajshahi", "Bangladesh", 24.37, 88.6, "Asia/Dhaka", "Karachi"],
  ["Sylhet", "Bangladesh", 24.89, 91.87, "Asia/Dhaka", "Karachi"],
  ["Brussels", "Belgium", 50.85, 4.35, "Europe/Brussels", "MuslimWorldLeague"],
  ["Sarajevo", "Bosnia and Herzegovina", 43.86, 18.41, "Europe/Sarajevo", "MuslimWorldLeague"],
  ["Calgary", "Canada", 51.04, -114.07, "America/Edmonton", "NorthAmerica"],
  ["Montreal", "Canada", 45.5, -73.57, "America/Toronto", "NorthAmerica"],
  ["Toronto", "Canada", 43.65, -79.38, "America/Toronto", "NorthAmerica"],
  ["Vancouver", "Canada", 49.28, -123.12, "America/Vancouver", "NorthAmerica"],
  ["Copenhagen", "Denmark", 55.68, 12.57, "Europe/Copenhagen", "MuslimWorldLeague"],
  ["Alexandria", "Egypt", 31.2, 29.92, "Africa/Cairo", "Egyptian"],
  ["Cairo", "Egypt", 30.04, 31.24, "Africa/Cairo", "Egyptian"],
  ["Addis Ababa", "Ethiopia", 9.03, 38.74, "Africa/Addis_Ababa", "MuslimWorldLeague"],
  ["Lyon", "France", 45.76, 4.84, "Europe/Paris", "MuslimWorldLeague"],
  ["Marseille", "France", 43.3, 5.37, "Europe/Paris", "MuslimWorldLeague"],
  ["Paris", "France", 48.86, 2.35, "Europe/Paris", "MuslimWorldLeague"],
  ["Berlin", "Germany", 52.52, 13.4, "Europe/Berlin", "MuslimWorldLeague"],
  ["Cologne", "Germany", 50.94, 6.96, "Europe/Berlin", "MuslimWorldLeague"],
  ["Accra", "Ghana", 5.6, -0.19, "Africa/Accra", "MuslimWorldLeague"],
  ["Bengaluru", "India", 12.97, 77.59, "Asia/Kolkata", "Karachi"],
  ["Delhi", "India", 28.61, 77.21, "Asia/Kolkata", "Karachi"],
  ["Hyderabad", "India", 17.39, 78.49, "Asia/Kolkata", "Karachi"],
  ["Kolkata", "India", 22.57, 88.36, "Asia/Kolkata", "Karachi"],
  ["Lucknow", "India", 26.85, 80.95, "Asia/Kolkata", "Karachi"],
  ["Mumbai", "India", 19.08, 72.88, "Asia/Kolkata", "Karachi"],
  ["Srinagar", "India", 34.08, 74.8, "Asia/Kolkata", "Karachi"],
  ["Bandung", "Indonesia", -6.92, 107.61, "Asia/Jakarta", "Singapore"],
  ["Jakarta", "Indonesia", -6.21, 106.85, "Asia/Jakarta", "Singapore"],
  ["Surabaya", "Indonesia", -7.26, 112.75, "Asia/Jakarta", "Singapore"],
  ["Tehran", "Iran", 35.69, 51.39, "Asia/Tehran", "Tehran"],
  ["Baghdad", "Iraq", 33.31, 44.37, "Asia/Baghdad", "MuslimWorldLeague"],
  ["Dublin", "Ireland", 53.35, -6.26, "Europe/Dublin", "MuslimWorldLeague"],
  ["Milan", "Italy", 45.46, 9.19, "Europe/Rome", "MuslimWorldLeague"],
  ["Rome", "Italy", 41.9, 12.5, "Europe/Rome", "MuslimWorldLeague"],
  ["Tokyo", "Japan", 35.68, 139.69, "Asia/Tokyo", "MuslimWorldLeague"],
  ["Amman", "Jordan", 31.95, 35.93, "Asia/Amman", "MuslimWorldLeague"],
  ["Mombasa", "Kenya", -4.04, 39.67, "Africa/Nairobi", "MuslimWorldLeague"],
  ["Nairobi", "Kenya", -1.29, 36.82, "Africa/Nairobi", "MuslimWorldLeague"],
  ["Kuwait City", "Kuwait", 29.38, 47.99, "Asia/Kuwait", "Kuwait"],
  ["Beirut", "Lebanon", 33.89, 35.5, "Asia/Beirut", "MuslimWorldLeague"],
  ["Tripoli", "Libya", 32.89, 13.19, "Africa/Tripoli", "MuslimWorldLeague"],
  ["Kuala Lumpur", "Malaysia", 3.14, 101.69, "Asia/Kuala_Lumpur", "Singapore"],
  ["Male", "Maldives", 4.18, 73.51, "Indian/Maldives", "Karachi"],
  ["Casablanca", "Morocco", 33.57, -7.59, "Africa/Casablanca", "MuslimWorldLeague"],
  ["Marrakesh", "Morocco", 31.63, -7.99, "Africa/Casablanca", "MuslimWorldLeague"],
  ["Amsterdam", "Netherlands", 52.37, 4.9, "Europe/Amsterdam", "MuslimWorldLeague"],
  ["Auckland", "New Zealand", -36.85, 174.76, "Pacific/Auckland", "MuslimWorldLeague"],
  ["Kano", "Nigeria", 12.0, 8.52, "Africa/Lagos", "MuslimWorldLeague"],
  ["Lagos", "Nigeria", 6.52, 3.38, "Africa/Lagos", "MuslimWorldLeague"],
  ["Oslo", "Norway", 59.91, 10.75, "Europe/Oslo", "MuslimWorldLeague"],
  ["Muscat", "Oman", 23.59, 58.41, "Asia/Muscat", "MuslimWorldLeague"],
  ["Islamabad", "Pakistan", 33.68, 73.05, "Asia/Karachi", "Karachi"],
  ["Karachi", "Pakistan", 24.86, 67.0, "Asia/Karachi", "Karachi"],
  ["Lahore", "Pakistan", 31.55, 74.34, "Asia/Karachi", "Karachi"],
  ["Peshawar", "Pakistan", 34.01, 71.58, "Asia/Karachi", "Karachi"],
  ["Gaza", "Palestine", 31.5, 34.47, "Asia/Gaza", "Egyptian"],
  ["Jerusalem", "Palestine", 31.78, 35.23, "Asia/Hebron", "Egyptian"],
  ["Doha", "Qatar", 25.29, 51.53, "Asia/Qatar", "Qatar"],
  ["Moscow", "Russia", 55.76, 37.62, "Europe/Moscow", "MuslimWorldLeague"],
  ["Jeddah", "Saudi Arabia", 21.49, 39.19, "Asia/Riyadh", "UmmAlQura"],
  ["Madinah", "Saudi Arabia", 24.47, 39.61, "Asia/Riyadh", "UmmAlQura"],
  ["Makkah", "Saudi Arabia", 21.39, 39.86, "Asia/Riyadh", "UmmAlQura"],
  ["Riyadh", "Saudi Arabia", 24.71, 46.68, "Asia/Riyadh", "UmmAlQura"],
  ["Dakar", "Senegal", 14.72, -17.47, "Africa/Dakar", "MuslimWorldLeague"],
  ["Singapore", "Singapore", 1.35, 103.82, "Asia/Singapore", "Singapore"],
  ["Mogadishu", "Somalia", 2.05, 45.32, "Africa/Mogadishu", "MuslimWorldLeague"],
  ["Cape Town", "South Africa", -33.92, 18.42, "Africa/Johannesburg", "MuslimWorldLeague"],
  ["Johannesburg", "South Africa", -26.2, 28.05, "Africa/Johannesburg", "MuslimWorldLeague"],
  ["Barcelona", "Spain", 41.39, 2.17, "Europe/Madrid", "MuslimWorldLeague"],
  ["Madrid", "Spain", 40.42, -3.7, "Europe/Madrid", "MuslimWorldLeague"],
  ["Colombo", "Sri Lanka", 6.93, 79.86, "Asia/Colombo", "Karachi"],
  ["Khartoum", "Sudan", 15.5, 32.56, "Africa/Khartoum", "Egyptian"],
  ["Stockholm", "Sweden", 59.33, 18.07, "Europe/Stockholm", "MuslimWorldLeague"],
  ["Damascus", "Syria", 33.51, 36.29, "Asia/Damascus", "MuslimWorldLeague"],
  ["Dar es Salaam", "Tanzania", -6.79, 39.21, "Africa/Dar_es_Salaam", "MuslimWorldLeague"],
  ["Tunis", "Tunisia", 36.81, 10.18, "Africa/Tunis", "MuslimWorldLeague"],
  ["Ankara", "Turkey", 39.93, 32.86, "Europe/Istanbul", "Turkey"],
  ["Istanbul", "Turkey", 41.01, 28.98, "Europe/Istanbul", "Turkey"],
  ["Abu Dhabi", "United Arab Emirates", 24.45, 54.38, "Asia/Dubai", "Dubai"],
  ["Dubai", "United Arab Emirates", 25.2, 55.27, "Asia/Dubai", "Dubai"],
  ["Birmingham", "United Kingdom", 52.48, -1.89, "Europe/London", "MuslimWorldLeague"],
  ["Glasgow", "United Kingdom", 55.86, -4.25, "Europe/London", "MuslimWorldLeague"],
  ["London", "United Kingdom", 51.51, -0.13, "Europe/London", "MuslimWorldLeague"],
  ["Manchester", "United Kingdom", 53.48, -2.24, "Europe/London", "MuslimWorldLeague"],
  ["Atlanta", "United States", 33.75, -84.39, "America/New_York", "NorthAmerica"],
  ["Chicago", "United States", 41.88, -87.63, "America/Chicago", "NorthAmerica"],
  ["Dallas", "United States", 32.78, -96.8, "America/Chicago", "NorthAmerica"],
  ["Detroit", "United States", 42.33, -83.05, "America/Detroit", "NorthAmerica"],
  ["Houston", "United States", 29.76, -95.37, "America/Chicago", "NorthAmerica"],
  ["Los Angeles", "United States", 34.05, -118.24, "America/Los_Angeles", "NorthAmerica"],
  ["New York", "United States", 40.71, -74.01, "America/New_York", "NorthAmerica"],
  ["Philadelphia", "United States", 39.95, -75.17, "America/New_York", "NorthAmerica"],
  ["San Francisco", "United States", 37.77, -122.42, "America/Los_Angeles", "NorthAmerica"],
  ["Washington", "United States", 38.91, -77.04, "America/New_York", "NorthAmerica"],
  ["Tashkent", "Uzbekistan", 41.3, 69.24, "Asia/Tashkent", "MuslimWorldLeague"],
  ["Aden", "Yemen", 12.79, 45.02, "Asia/Aden", "UmmAlQura"],
  ["Sana'a", "Yemen", 15.37, 44.19, "Asia/Aden", "UmmAlQura"],
]

export const CITIES: City[] = rows.map(([id, country, lat, lng, timeZone, method]) => ({
  id, country, lat, lng, timeZone, method,
}))

export function nearestCity(lat: number, lng: number): { city: City; km: number } {
  const rad = Math.PI / 180
  const distance = (c: City) => {
    const a =
      Math.sin(((c.lat - lat) * rad) / 2) ** 2 +
      Math.cos(lat * rad) * Math.cos(c.lat * rad) * Math.sin(((c.lng - lng) * rad) / 2) ** 2
    return 12742 * Math.asin(Math.sqrt(a))
  }
  return CITIES.map((city) => ({ city, km: distance(city) })).sort((a, b) => a.km - b.km)[0]
}
