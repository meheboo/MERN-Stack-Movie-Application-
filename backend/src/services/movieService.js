import Movie from '../models/Movie.js';
import Category from '../models/Category.js';

export const getAllMovies = async (filters = {}) => {
  const { search, category, page = 1, limit = 10 } = filters;

  const query = { isActive: true };

  if (search) {
    query.name = { $regex: search, $options: 'i' };
  }

  if (category) {
    query.category = category;
  }

  const skip = (page - 1) * limit;

  const movies = await Movie.find(query)
    .populate('category', 'name')
    .sort({ createdAt: -1 })
    .skip(skip)
    .limit(parseInt(limit));

  const moviesWithImageFlag = movies.map(movie => {
    const movieObj = movie.toObject();
    movieObj.hasImage = !!(movie.image && movie.image.data);
    delete movieObj.image;
    return movieObj;
  });

  const total = await Movie.countDocuments(query);

  return {
    movies: moviesWithImageFlag,
    total,
    page: parseInt(page),
    pages: Math.ceil(total / limit),
  };
};

export const getMovieById = async (id) => {
  const movie = await Movie.findById(id)
    .populate('category', 'name')
    .populate('ratings.user', 'name email');

  if (!movie) {
    throw new Error('Movie not found');
  }

  return movie;
};

export const createMovie = async (movieData, imageFile) => {
  const { name, description, category } = movieData;

  const categoryExists = await Category.findById(category);
  if (!categoryExists) {
    throw new Error('Category not found');
  }

  const movieData_obj = {
    name,
    description,
    category,
  };

  if (imageFile) {
    movieData_obj.image = {
      data: imageFile.buffer,
      contentType: imageFile.mimetype,
    };
  }

  const movie = await Movie.create(movieData_obj);
  return await Movie.findById(movie._id).populate('category', 'name');
};

export const updateMovie = async (id, movieData, imageFile) => {
  const movie = await Movie.findById(id);
  if (!movie) {
    throw new Error('Movie not found');
  }

  if (movieData.category) {
    const categoryExists = await Category.findById(movieData.category);
    if (!categoryExists) {
      throw new Error('Category not found');
    }
  }

  movie.name = movieData.name || movie.name;
  movie.description = movieData.description || movie.description;
  movie.category = movieData.category || movie.category;
  movie.isActive = movieData.isActive !== undefined ? movieData.isActive : movie.isActive;

  if (imageFile) {
    movie.image = {
      data: imageFile.buffer,
      contentType: imageFile.mimetype,
    };
  }

  const updatedMovie = await movie.save();
  return await Movie.findById(updatedMovie._id).populate('category', 'name');
};

export const deleteMovie = async (id) => {
  const movie = await Movie.findById(id);
  if (!movie) {
    throw new Error('Movie not found');
  }

  await Movie.findByIdAndDelete(id);
  return { message: 'Movie deleted successfully' };
};

export const rateMovie = async (movieId, userId, ratingValue) => {
  const movie = await Movie.findById(movieId);
  if (!movie) {
    throw new Error('Movie not found');
  }

  const existingRatingIndex = movie.ratings.findIndex(
    (r) => r.user.toString() === userId.toString()
  );

  if (existingRatingIndex > -1) {
    movie.ratings[existingRatingIndex].rating = ratingValue;
  } else {
    movie.ratings.push({ user: userId, rating: ratingValue });
  }

  movie.calculateAverageRating();
  await movie.save();

  return await Movie.findById(movie._id)
    .populate('category', 'name')
    .populate('ratings.user', 'name email');
};

export const getMovieImage = async (id) => {
  const movie = await Movie.findById(id).select('image');
  if (!movie || !movie.image || !movie.image.data) {
    throw new Error('Movie image not found');
  }
  return movie.image;
};
