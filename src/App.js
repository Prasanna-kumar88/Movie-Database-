import {useState, useEffect} from 'react'
import {
  BrowserRouter,
  Switch,
  Route,
  Link,
  useHistory,
  useParams,
} from 'react-router-dom'

import './App.css'

const API_KEY = process.env.REACT_APP_TMDB_API_KEY
const BASE_URL = 'https://api.themoviedb.org/3'
const IMAGE_URL = 'https://image.tmdb.org/t/p/w500'
const ORIGINAL_IMAGE_URL = 'https://image.tmdb.org/t/p/original'

// Navbar Component

const Navbar = () => {
  const [searchInput, setSearchInput] = useState('')
  const history = useHistory()

  const handleSearch = event => {
    event.preventDefault()

    const query = searchInput.trim()

    if (query !== '') {
      history.push(`/search/${encodeURIComponent(query)}`)
      setSearchInput('')
    }
  }

  return (
    <nav className="navbar">
      <Link to="/" className="logo">
        <h1>movieDB</h1>
      </Link>

      <div className="nav-links">
        <Link to="/">
          <h2>Popular</h2>
        </Link>
        <Link to="/top-rated">
          <h2>Top Rated</h2>
        </Link>
        <Link to="/upcoming">
          <h2>Upcoming</h2>
        </Link>
      </div>

      <form className="search-form" onSubmit={handleSearch}>
        <input
          type="text"
          placeholder="Search movies"
          aria-label="Search movies"
          value={searchInput}
          onChange={event => setSearchInput(event.target.value)}
        />
        <button type="submit">Search</button>
      </form>
    </nav>
  )
}

// Movie Card Component

const MovieCard = ({movie}) => {
  const poster = movie.poster_path
    ? `${IMAGE_URL}${movie.poster_path}`
    : 'https://placehold.co/500x750?text=No+Poster'

  return (
    <div className="movie-card">
      <img src={poster} alt={movie.title} />

      <div className="movie-info">
        <h3>{movie.title}</h3>

        <p className="rating">★ {Number(movie.vote_average || 0).toFixed(1)}</p>

        <Link to={`/movie/${movie.id}`} className="details-link">
          <button type="button" className="details-button">
            View Details
          </button>
        </Link>
      </div>
    </div>
  )
}

// Pagination Component

const Pagination = ({page, totalPages, onPageChange}) => (
  <div className="pagination">
    <button
      type="button"
      disabled={page <= 1}
      onClick={() => onPageChange(page - 1)}
    >
      Previous
    </button>

    <p>
      Page {page} of {Math.min(totalPages, 500)}
    </p>

    <button
      type="button"
      disabled={page >= totalPages || page >= 500}
      onClick={() => onPageChange(page + 1)}
    >
      Next
    </button>
  </div>
)

// Reusable Movie List Component

const MovieList = ({endpoint}) => {
  const [movies, setMovies] = useState([])
  const [page, setPage] = useState(1)
  const [totalPages, setTotalPages] = useState(1)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    const getMovies = async () => {
      setLoading(true)
      setError('')

      try {
        const response = await fetch(
          `${BASE_URL}${endpoint}?api_key=${API_KEY}&language=en-US&page=${page}`,
        )

        if (!response.ok) {
          throw new Error('Unable to fetch movies')
        }

        const data = await response.json()

        setMovies(data.results || [])
        setTotalPages(data.total_pages || 1)
      } catch (err) {
        setError(err.message)
      } finally {
        setLoading(false)
      }
    }

    getMovies()
  }, [endpoint, page])

  const changePage = newPage => {
    setPage(newPage)
    window.scrollTo(0, 0)
  }

  return (
    <main className="page-container">
      {loading && <h2 className="status">Loading movies...</h2>}

      {!loading && error && <h2 className="status error">{error}</h2>}

      {!loading && !error && movies.length === 0 && (
        <p className="status">No movies found.</p>
      )}

      {!loading && !error && movies.length > 0 && (
        <>
          <div className="movie-grid">
            {movies.map(movie => (
              <MovieCard key={movie.id} movie={movie} />
            ))}
          </div>

          <Pagination
            page={page}
            totalPages={totalPages}
            onPageChange={changePage}
          />
        </>
      )}
    </main>
  )
}

// Popular Movies

const PopularMovies = () => <MovieList endpoint="/movie/popular" />

// Top Rated Movies

const TopRatedMovies = () => <MovieList endpoint="/movie/top_rated" />

// Upcoming Movies

const UpcomingMovies = () => <MovieList endpoint="/movie/upcoming" />

// Search Results Component

const SearchResults = ({query}) => {
  const [movies, setMovies] = useState([])
  const [page, setPage] = useState(1)
  const [totalPages, setTotalPages] = useState(1)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    const getSearchResults = async () => {
      setLoading(true)
      setError('')

      try {
        const response = await fetch(
          `${BASE_URL}/search/movie?api_key=${API_KEY}&language=en-US&query=${encodeURIComponent(
            query,
          )}&page=${page}`,
        )

        if (!response.ok) {
          throw new Error('Unable to search movies')
        }

        const data = await response.json()

        setMovies(data.results || [])
        setTotalPages(data.total_pages || 1)
      } catch (err) {
        setError(err.message)
      } finally {
        setLoading(false)
      }
    }

    getSearchResults()
  }, [query, page])

  const changePage = newPage => {
    setPage(newPage)
    window.scrollTo(0, 0)
  }

  return (
    <main className="page-container">
      <h1 className="page-title">Search Results for &quot;{query}&quot;</h1>

      {loading && <h2 className="status">Searching movies...</h2>}

      {!loading && error && <h2 className="status error">{error}</h2>}

      {!loading && !error && movies.length === 0 && (
        <p className="status">No movies found.</p>
      )}

      {!loading && !error && movies.length > 0 && (
        <>
          <div className="movie-grid">
            {movies.map(movie => (
              <MovieCard key={movie.id} movie={movie} />
            ))}
          </div>

          <Pagination
            page={page}
            totalPages={totalPages}
            onPageChange={changePage}
          />
        </>
      )}
    </main>
  )
}

// Search Page

const SearchMovies = () => {
  const {query} = useParams()

  return <SearchResults key={query} query={query} />
}

// Movie Details Component

const MovieDetails = () => {
  const {id} = useParams()

  const [movie, setMovie] = useState(null)
  const [cast, setCast] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    const getMovieDetails = async () => {
      setLoading(true)
      setError('')

      try {
        const [movieResponse, castResponse] = await Promise.all([
          fetch(`${BASE_URL}/movie/${id}?api_key=${API_KEY}&language=en-US`),
          fetch(
            `${BASE_URL}/movie/${id}/credits?api_key=${API_KEY}&language=en-US`,
          ),
        ])

        if (!movieResponse.ok || !castResponse.ok) {
          throw new Error('Unable to fetch movie details')
        }

        const movieData = await movieResponse.json()
        const castData = await castResponse.json()

        setMovie(movieData)
        setCast(castData.cast || [])
      } catch (err) {
        setError(err.message)
      } finally {
        setLoading(false)
      }
    }

    getMovieDetails()
  }, [id])

  if (loading) {
    return <h2 className="status">Loading movie details...</h2>
  }

  if (error || !movie) {
    return <h2 className="status error">{error || 'Movie not found'}</h2>
  }

  return (
    <main className="details-page">
      <section
        className="movie-banner"
        style={{
          backgroundImage: movie.backdrop_path
            ? `linear-gradient(rgba(0,0,0,.82), rgba(0,0,0,.88)), url(${ORIGINAL_IMAGE_URL}${movie.backdrop_path})`
            : 'none',
        }}
      >
        {movie.poster_path && (
          <img
            className="details-poster"
            src={`${IMAGE_URL}${movie.poster_path}`}
            alt={movie.title}
          />
        )}

        <div className="details-content">
          <h1>{movie.title}</h1>

          <p className="details-rating">
            ★ {Number(movie.vote_average || 0).toFixed(1)} / 10
          </p>

          <p>
            <strong>Release Date:</strong> {movie.release_date || 'N/A'}
          </p>

          <p>
            <strong>Duration:</strong> {movie.runtime || 'N/A'} minutes
          </p>

          <p>
            <strong>Genres:</strong>{' '}
            {(movie.genres || []).map(genre => genre.name).join(', ') || 'N/A'}
          </p>

          <h3>Overview</h3>

          <p className="overview">
            {movie.overview || 'No overview available.'}
          </p>
        </div>
      </section>

      <section className="cast-section">
        <h2>Cast &amp; Crew</h2>

        {cast.length === 0 && <p>No cast information available.</p>}

        {cast.length > 0 && (
          <div className="cast-grid">
            {cast.slice(0, 20).map(member => (
              <div
                className="cast-card"
                key={member.credit_id || member.cast_id || member.id}
              >
                <img
                  src={
                    member.profile_path
                      ? `${IMAGE_URL}${member.profile_path}`
                      : 'https://placehold.co/300x450?text=No+Image'
                  }
                  alt={member.name}
                />

                <h3>{member.name}</h3>
                <p>{member.character}</p>
              </div>
            ))}
          </div>
        )}
      </section>
    </main>
  )
}

// Main App

const App = () => (
  <BrowserRouter>
    <div className="app">
      <Navbar />

      <Switch>
        <Route exact path="/" component={PopularMovies} />
        <Route exact path="/top-rated" component={TopRatedMovies} />
        <Route exact path="/upcoming" component={UpcomingMovies} />
        <Route exact path="/movie/:id" component={MovieDetails} />
        <Route exact path="/search/:query" component={SearchMovies} />

        <Route
          render={() => <h1 className="status">404 - Page Not Found</h1>}
        />
      </Switch>
    </div>
  </BrowserRouter>
)

export default App
