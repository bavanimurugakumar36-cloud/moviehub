import React, { useState, useEffect } from 'react';
import './App.css';

// MoviesList component for the main page
function MoviesList({ movies, onMovieClick }) {
  return (
    <div className="movies-container">
      <h1 className="page-title">Movie Collection</h1>
      <div className="movies-grid">
        {movies.map(movie => (
          <div 
            key={movie.id} 
            className="movie-card" 
            onClick={() => onMovieClick(movie.id)}
          >
            <h3 className="movie-title">{movie.title}</h3>
            <p className="movie-tagline">{movie.tagline || 'No tagline available'}</p>
            <div className="movie-rating">
              <span className="rating-label">Rating:</span>
              <span className="rating-value">{movie.vote_average}/10</span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

// MovieDetail component for individual movie view
function MovieDetail({ movieId, onBack }) {
  const [movie, setMovie] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    async function fetchMovie() {
      try {
        setLoading(true);
        const response = await fetch(`/api/movies/${movieId}`);
        if (!response.ok) {
          throw new Error('Movie not found');
        }
        const payload = await response.json();
        setMovie(payload.data);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    }
    fetchMovie();
  }, [movieId]);

  if (loading) return <div className="loading">Loading movie details...</div>;
  if (error) return <div className="error">Error: {error}</div>;
  if (!movie) return <div className="error">Movie not found</div>;

  // Format release date based on browser locale
  const formatDate = (dateString) => {
    try {
      // Convert from DD/MM/YY to proper date format
      const [day, month, year] = dateString.split('/');
      const fullYear = year.length === 2 ? `20${year}` : year;
      const date = new Date(`${fullYear}-${month}-${day}`);
      return date.toLocaleDateString(navigator.language, {
        year: 'numeric',
        month: 'long',
        day: 'numeric'
      });
    } catch {
      return dateString;
    }
  };

  return (
    <div className="movie-detail-container">
      <button className="back-button" onClick={onBack}>
        ← Back to Movies
      </button>
      
      <div className="movie-detail">
        <h1 className="detail-title">{movie.title}</h1>
        {movie.original_title !== movie.title && (
          <h2 className="detail-original-title">({movie.original_title})</h2>
        )}
        
        <div className="detail-info">
          <div className="info-row">
            <span className="info-label">Tagline:</span>
            <span className="info-value">{movie.tagline || 'No tagline available'}</span>
          </div>
          
          <div className="info-row">
            <span className="info-label">Release Date:</span>
            <span className="info-value">{formatDate(movie.release_date)}</span>
          </div>
          
          <div className="info-row">
            <span className="info-label">Runtime:</span>
            <span className="info-value">{movie.runtime} minutes</span>
          </div>
          
          <div className="info-row">
            <span className="info-label">Rating:</span>
            <span className="info-value">{movie.vote_average}/10 ({movie.vote_count} votes)</span>
          </div>
          
          <div className="info-row">
            <span className="info-label">Status:</span>
            <span className="info-value">{movie.status}</span>
          </div>
        </div>
        
        {movie.overview && (
          <div className="movie-overview">
            <h3>Overview</h3>
            <p>{movie.overview}</p>
          </div>
        )}
      </div>
    </div>
  );
}

// Main App component
function App() {
  const [movies, setMovies] = useState([]);
  const [currentView, setCurrentView] = useState('list'); // 'list' or 'detail'
  const [selectedMovieId, setSelectedMovieId] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    async function fetchMovies() {
      try {
        setLoading(true);
        const response = await fetch('/api/movies');
        if (!response.ok) {
          throw new Error('Failed to fetch movies');
        }
        const payload = await response.json();
        setMovies(payload.data);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    }
    fetchMovies();
  }, []);

  const handleMovieClick = (movieId) => {
    setSelectedMovieId(movieId);
    setCurrentView('detail');
  };

  const handleBackToList = () => {
    setCurrentView('list');
    setSelectedMovieId(null);
  };

  if (loading) {
    return <div className="app-loading">Loading movies...</div>;
  }

  if (error) {
    return <div className="app-error">Error: {error}</div>;
  }

  return (
    <div className="App">
      {currentView === 'list' ? (
        <MoviesList movies={movies} onMovieClick={handleMovieClick} />
      ) : (
        <MovieDetail movieId={selectedMovieId} onBack={handleBackToList} />
      )}
    </div>
  );
}

export default App;
