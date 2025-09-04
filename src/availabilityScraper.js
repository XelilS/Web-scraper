import axios from 'axios'
import * as cheerio from 'cheerio'

/**
 * Scrapes the calendar website and determines commonality
 * @param {string} baseUrl - The base URL
 * @returns {Promise<string[]>} - A list of available days
 */
export async function getCommonAvailability (baseUrl) {
  try {
    const mainResponse = await axios.get(baseUrl)
    const $ = cheerio.load(mainResponse.data)
    const calendarRelativePath = $("a:contains('Calendar')").attr('href')

    if (!calendarRelativePath) {
      console.error('Can not locate the calendar link on the main page.')
      return []
    }

    const calendarFullUrl = new URL(calendarRelativePath, baseUrl).href
    const { data: calendarPage } = await axios.get(calendarFullUrl)
    const $$ = cheerio.load(calendarPage)
    const calendarLinks = $$('a')
      .map((i, elem) => $$(elem).attr('href'))
      .get()

    if (calendarLinks.length < 3) {
      console.error('Insufficient individual calendar entries found.')
      return []
    }

    const availabilities = await Promise.all(
      calendarLinks.map(async (relativeLink) => {
        const friendCalendarUrl = new URL(relativeLink, calendarFullUrl).href
        const { data: friendPage } = await axios.get(friendCalendarUrl)
        const friend$ = cheerio.load(friendPage)
        const weekDays = ['Friday', 'Saturday', 'Sunday']
        const friendAvailability = []

        friend$('tbody tr td').each((i, cell) => {
          const statusText = friend$(cell).text().trim().toLowerCase()
          if (statusText === 'ok') {
            friendAvailability.push(weekDays[i])
          }
        })
        return friendAvailability
      })
    )

    const commonDays = ['Friday', 'Saturday', 'Sunday'].filter((day) =>
      availabilities.every((avail) => avail.includes(day))
    )

    if (commonDays.length === 0) {
      console.log('No common available days found.')
    }

    return commonDays
  } catch (error) {
    console.error('Failed to retrieve calendar availability:', error.message)
    return []
  }
}
