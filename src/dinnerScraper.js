import axios from 'axios'
import tough from 'tough-cookie'
import { wrapper } from 'axios-cookiejar-support'

const cookieJar = new tough.CookieJar()
const httpClient = wrapper(axios.create({ jar: cookieJar }))

const weekdayNames = {
  '05': 'Friday',
  '06': 'Saturday',
  '07': 'Sunday'
}

/**
 * Fetches available dinner reservs for the given movie sessions
 * @param {string} baseUrl The base URL
 * @param {Array} movieSessions List of available movie sessions
 * @returns {Promise<Array>} A list of confirmed dinner reservations
 */
export async function fetchDinnerReservations (baseUrl, movieSessions) {
  try {
    const loginUrl = new URL('dinner/login', baseUrl).href
    await httpClient.post(loginUrl, { username: 'zeke', password: 'coys' })

    const reservationsUrl = new URL('dinner/login/booking', baseUrl).href
    const { data: bookingPageHtml } = await httpClient.get(reservationsUrl)
    const reservationSlots = parseReservationSlots(bookingPageHtml)

    const confirmedReservations = []

    for (const session of movieSessions) {
      const sessionDay = weekdayNames[session.day] || session.day
      const filmStartHour = parseInt(session.time.split(':')[0])
      const filmEndHour = filmStartHour + 2 // Assuming a 2-hour movie

      const matchingSlot = reservationSlots.find(slot => {
        const slotHour = parseInt(slot.time.split(':')[0])
        return slot.day === sessionDay && slotHour >= filmEndHour
      })

      if (matchingSlot) {
        confirmedReservations.push({
          day: sessionDay,
          movieTitle: session.movieTitle,
          movieStart: session.time,
          reservationStart: matchingSlot.time,
          reservationEnd: calculateReservationEnd(matchingSlot.time)
        })
      }
    }
    return confirmedReservations
  } catch (error) {
    console.error('Dinner reservation fetch error:', error.message)
    return []
  }
}

/**
 * Extracts available reserv slots from the booking page
 * @param {string} htmlContent The HTML content of the booking page
 * @returns {Array} A list of available reserv times
 */
function parseReservationSlots (htmlContent) {
  const slots = []
  const slotRegex = /<input name="group1" type="radio" value="(fri|sat|sun)(\d{2})(\d{2})"/g
  let match
  const dayConversion = { fri: 'Friday', sat: 'Saturday', sun: 'Sunday' }

  while ((match = slotRegex.exec(htmlContent)) !== null) {
    const dayText = dayConversion[match[1]]
    const timeStr = `${match[2]}:00`
    slots.push({ day: dayText, time: timeStr })
  }
  return slots
}

/**
 * Calculates the end time of a dinner reserv based on a 2 hour slot
 * @param {string} startTime The start time of the reserv
 * @returns {string} The end time of the reserv
 */
function calculateReservationEnd (startTime) {
  const startHour = parseInt(startTime.split(':')[0])
  return `${startHour + 2}:00`
}
