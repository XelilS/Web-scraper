import { getCommonAvailability } from './availabilityScraper.js'
import { fetchMovieSchedules } from './movieScraper.js'
import { fetchDinnerReservations } from './dinnerScraper.js'

const baseUrl = process.argv[2]
if (!baseUrl) {
  console.error(
    'Error: A base URL is required. Usage: npm start https://example.com'
  )
  process.exit(1)
}

(async () => {
  console.log('Initiating link retrieval... Complete.')
  const commonDays = await getCommonAvailability(baseUrl)
  console.log('Common available days determined.')

  if (commonDays.length === 0) {
    console.log('No mutually available days found. Exiting.')
    process.exit(0)
  }

  const movieSessions = await fetchMovieSchedules(baseUrl, commonDays)
  console.log('Movie showtimes successfully fetched.')

  if (movieSessions.length === 0) {
    console.log('No movies available on the common days. Exiting.')
    process.exit(0)
  }

  console.log('Retrieving dinner reservation slots... Complete.')
  const dinnerSlots = await fetchDinnerReservations(baseUrl, movieSessions)

  console.log('\nSuggested Plans:')
  console.log('----------------')

  if (dinnerSlots.length === 0) {
    console.log('No suitable dinner reservations available.')
  } else {
    for (const slot of dinnerSlots) {
      console.log(
        `* On ${slot.day}, "${slot.movieTitle}" starts at ${slot.movieStart} and a dinner slot is available from ${slot.reservationStart} to ${slot.reservationEnd}.`
      )
    }
  }
})()
