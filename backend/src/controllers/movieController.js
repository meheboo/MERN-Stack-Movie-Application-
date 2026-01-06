import * as movieService from '../services/movieService.js';

export const getMovies = async (req, res, next) => {
  try {
    const { search, category, page, limit } = req.query;
    const result = await movieService.getAllMovies({ search, category, page, limit });
    res.json(result);
  } catch (error) {
    next(error);
  }
};

export const getMovie = async (req, res, next) => {
  try {
    const movie = await movieService.getMovieById(req.params.id);
    res.json(movie);
  } catch (error) {
    next(error);
  }
};

export const createMovie = async (req, res, next) => {
  try {
    const movie = await movieService.createMovie(req.body, req.file);
    res.status(201).json(movie);
  } catch (error) {
    next(error);
  }
};

export const updateMovie = async (req, res, next) => {
  try {
    const movie = await movieService.updateMovie(req.params.id, req.body, req.file);
    res.json(movie);
  } catch (error) {
    next(error);
  }
};

export const deleteMovie = async (req, res, next) => {
  try {
    const result = await movieService.deleteMovie(req.params.id);
    res.json(result);
  } catch (error) {
    next(error);
  }
};

export const rateMovie = async (req, res, next) => {
  try {
    const { rating } = req.body;
    const movie = await movieService.rateMovie(req.params.id, req.user._id, rating);
    res.json(movie);
  } catch (error) {
    next(error);
  }
};

export const getMovieImage = async (req, res, next) => {
  try {
    const image = await movieService.getMovieImage(req.params.id);
    res.set('Content-Type', image.contentType);
    res.send(image.data);
  } catch (error) {
    next(error);
  }
};
