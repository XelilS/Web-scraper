# B1 Scraper
This Node.js application scrapes three websites which are the calendar, the cinema, and the restaurant, this is to find a fitting day for a group of friends to find some time, what is done is information gathering of free day, movie showtimes, available dinner reservation slots. Based on the gathered data, the application gives an optimal plan.


## What it does
- **Calendar Scraping:**  
  Finds out the individual availability for each person, which are limited to Friday, Saturday, and Sunday, then gets the free day in common.

- **Cinema Showtimes Retrieval:**  
  Fetches movie schedules from the cinema website, filters out fully booked shows, and maps movie IDs depending on titles. 

- **Restaurant Reserv Fetching:**  
  Logs into the restaurant website using (username: `zeke` and password: `coys`), handles session cookies, and brings forth available booking times.

  Ensures that the suggested dinner reservation is scheduled at least two hours after the movie starts.
  Gives a final recommendation. 


## Installation and initiation
Dependencies: axios for making HTTP requests, cheerio for parsing and extracting data from HTML, tough-cookie for managing cookies, axios-cookiejar-support to add cookie jar support.

1. clone the repo: git@gitlab.lnu.se:1dv528/student/ks223rz/b1-scraper.git
2. open terminal inside the repo in vscode, and run this: npm install axios cheerio tough-cookie axios-cookiejar-support --legacy-peer-deps
3. run the following, make sure to include the "/" at the end of the URL link:

     npm start https://courselab.lnu.se/scraper-site-1/ 
     
     npm start https://courselab.lnu.se/scraper-site-2/ 

