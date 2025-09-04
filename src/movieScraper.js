import axios from 'axios'

const filmTitles = {
  '01': 'The Flying Deuces',
  '02': 'Keep Your Seats, Please',
  '03': 'A Day at the Races'
}

/**
 * Fetches available movie schedules.
 * @param {string} baseUrl  The base URL for the cinema website.
 * @param {Array} commonDays  List of available days.
 * @returns {Promise<Array>} List of available movie showtimes.
 */
export async function fetchMovieSchedules (baseUrl, commonDays) {
  try {
    // Ensure the base URL has a trailing slash
    const formattedUrl = baseUrl.endsWith('/') ? baseUrl : baseUrl + '/'
    const cinemaEndpoint = new URL('cinema', formattedUrl).href

    const dayCodes = { Friday: '05', Saturday: '06', Sunday: '07' }
    const dayIdentifiers = commonDays.map(day => dayCodes[day])

    const movieSchedule = []

    for (const dayId of dayIdentifiers) {
      for (let id = 1; id <= 3; id++) {
        const endpoint = `${cinemaEndpoint}/check?day=${dayId}&movie=0${id}`

        const { data } = await axios.get(endpoint)

        const availableSessions = data
          .filter(session => session.status === 1)
          .map(session => ({
            day: dayId,
            time: session.time,
            movieId: session.movie,
            movieTitle: filmTitles[session.movie] || 'Unknown Film'
          }))

        movieSchedule.push(...availableSessions)
      }
    }
    return movieSchedule
  } catch (err) {
    console.error('Movie schedule retrieval failed:', err.message)
    return []
  }
}
