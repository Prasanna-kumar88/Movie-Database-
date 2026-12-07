import {Link, useHistory} from 'react-router-dom'
import {useState} from 'react'

const Navbar = () => {
  const [searchInput, setSearchInput] = useState('')
  const history = useHistory()

  const onSearch = event => {
    event.preventDefault()

    const value = searchInput.trim()
    if (value !== '') {
      history.push(`/search/${encodeURIComponent(value)}`)
    }
  }

  return (
    <nav className="navbar">
      <Link to="/" className="logo">
        <h1>movieDB</h1>
      </Link>

      <div className="nav-links">
        <Link to="/">Popular</Link>
        <Link to="/top-rated">Top Rated</Link>
        <Link to="/upcoming">Upcoming</Link>
      </div>

      <form onSubmit={onSearch} className="search-form">
        <input
          type="search"
          placeholder="Search movies"
          value={searchInput}
          onChange={event => setSearchInput(event.target.value)}
        />
        <button type="submit">Search</button>
      </form>
    </nav>
  )
}

export default Navbar
