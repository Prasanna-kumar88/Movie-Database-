import {Link} from 'react-router-dom'

const IMAGE_BASE_URL = 'https://image.tmdb.org/t/p/w500'

const MovieCard = ({movie}) => {
  const posterUrl = movie.poster_path
    ? `${IMAGE_BASE_URL}${movie.poster_path}`
    : 'https://via.placeholder.com/300x450?text=No+Poster'

  return (
    <div className="movie-card">
      <img src={posterUrl} alt={movie.title} className="movie-poster" />

      <h2>{movie.title}</h2>

      <p>Rating: {movie.vote_average}</p>

      <Link to={`/movie/${movie.id}`}>
        <button type="button">View Details</button>
      </Link>
    </div>
  )
}

export default MovieCard
