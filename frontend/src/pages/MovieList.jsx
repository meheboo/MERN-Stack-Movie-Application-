import { useState, useEffect } from 'react';
import { movieAPI, categoryAPI } from '../services/api';
import { useAuth } from '../context/AuthContext';

const MovieList = () => {
  const [movies, setMovies] = useState([]);
  const [categories, setCategories] = useState([]);
  const [search, setSearch] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [showRatingModal, setShowRatingModal] = useState(false);
  const [selectedMovie, setSelectedMovie] = useState(null);
  const [rating, setRating] = useState(0);

  const { user } = useAuth();

  useEffect(() => {
    fetchCategories();
  }, []);

  useEffect(() => {
    fetchMovies();
  }, [search, selectedCategory]);

  const fetchMovies = async () => {
    setLoading(true);
    try {
      const params = {};
      if (search) params.search = search;
      if (selectedCategory) params.category = selectedCategory;

      const response = await movieAPI.getAll(params);
      setMovies(response.data.movies);
    } catch (err) {
      setError('Failed to fetch movies');
    } finally {
      setLoading(false);
    }
  };

  const fetchCategories = async () => {
    try {
      const response = await categoryAPI.getAll();
      setCategories(response.data);
    } catch (err) {
      console.error('Failed to fetch categories');
    }
  };

  const handleRateMovie = (movie) => {
    setSelectedMovie(movie);
    const userRating = movie.ratings?.find((r) => r.user._id === user._id);
    setRating(userRating?.rating || 0);
    setShowRatingModal(true);
  };

  const handleSubmitRating = async () => {
    if (rating < 1 || rating > 5) {
      alert('Please select a rating between 1 and 5');
      return;
    }

    try {
      await movieAPI.rate(selectedMovie._id, rating);
      await fetchMovies();
      setShowRatingModal(false);
      setSelectedMovie(null);
      setRating(0);
    } catch (err) {
      setError('Failed to submit rating');
    }
  };

  return (
    <div className="container mx-auto px-4 py-8">
      <h1 className="text-3xl font-bold mb-6">Movie Library</h1>

      {error && (
        <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded mb-4">
          {error}
        </div>
      )}

      <div className="mb-6 flex flex-col md:flex-row gap-4">
        <div className="flex-1">
          <input
            type="text"
            placeholder="Search movies..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
        </div>

        <div className="w-full md:w-64">
          <select
            value={selectedCategory}
            onChange={(e) => setSelectedCategory(e.target.value)}
            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
          >
            <option value="">All Categories</option>
            {categories.map((cat) => (
              <option key={cat._id} value={cat._id}>
                {cat.name}
              </option>
            ))}
          </select>
        </div>
      </div>

      {loading ? (
        <div className="text-center py-8">
          <div className="text-xl">Loading...</div>
        </div>
      ) : movies.length === 0 ? (
        <div className="text-center py-8 text-gray-500">
          No movies found
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {movies.map((movie) => (
            <div key={movie._id} className="bg-white rounded-lg shadow-lg overflow-hidden hover:shadow-xl transition">
              <div className="h-64 bg-gray-200 flex items-center justify-center">
                {movie.hasImage ? (
                  <img
                    src={movieAPI.getImage(movie._id)}
                    alt={movie.name}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <span className="text-gray-400">No Image</span>
                )}
              </div>
              <div className="p-4">
                <h3 className="text-xl font-bold mb-2">{movie.name}</h3>
                <p className="text-gray-600 text-sm mb-2 line-clamp-3">{movie.description}</p>
                <p className="text-sm text-blue-600 mb-2">Category: {movie.category.name}</p>
                <div className="flex items-center justify-between mb-3">
                  <div className="flex items-center">
                    <span className="text-yellow-500 text-lg">★</span>
                    <span className="ml-1 text-gray-700 font-semibold">
                      {movie.averageRating > 0 ? movie.averageRating : 'N/A'}
                    </span>
                    <span className="ml-1 text-gray-500 text-sm">
                      ({movie.totalRatings} {movie.totalRatings === 1 ? 'review' : 'reviews'})
                    </span>
                  </div>
                </div>
                <button
                  onClick={() => handleRateMovie(movie)}
                  className="w-full bg-blue-600 text-white py-2 rounded-lg hover:bg-blue-700 transition"
                >
                  Rate Movie
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {showRatingModal && selectedMovie && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-8 max-w-md w-full">
            <h2 className="text-2xl font-bold mb-4">Rate: {selectedMovie.name}</h2>

            <div className="mb-6">
              <label className="block text-gray-700 text-sm font-bold mb-2">
                Your Rating (1-5)
              </label>
              <div className="flex items-center space-x-2">
                {[1, 2, 3, 4, 5].map((star) => (
                  <button
                    key={star}
                    type="button"
                    onClick={() => setRating(star)}
                    className={`text-4xl transition ${
                      star <= rating ? 'text-yellow-500' : 'text-gray-300'
                    } hover:text-yellow-400`}
                  >
                    ★
                  </button>
                ))}
              </div>
              <p className="text-gray-600 text-sm mt-2">
                {rating > 0 ? `You selected ${rating} star${rating > 1 ? 's' : ''}` : 'Click to rate'}
              </p>
            </div>

            <div className="flex space-x-2">
              <button
                onClick={handleSubmitRating}
                className="flex-1 bg-blue-600 text-white py-2 rounded-lg hover:bg-blue-700 transition"
              >
                Submit Rating
              </button>
              <button
                onClick={() => {
                  setShowRatingModal(false);
                  setSelectedMovie(null);
                  setRating(0);
                }}
                className="flex-1 bg-gray-500 text-white py-2 rounded-lg hover:bg-gray-600 transition"
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default MovieList;
