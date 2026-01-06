import express from 'express';
import {
  getMovies,
  getMovie,
  createMovie,
  updateMovie,
  deleteMovie,
  rateMovie,
  getMovieImage,
} from '../controllers/movieController.js';
import { protect, authorize } from '../middleware/authMiddleware.js';
import upload from '../middleware/uploadMiddleware.js';

const router = express.Router();

router.get('/', protect, getMovies);
router.get('/:id', protect, getMovie);
router.get('/:id/image', getMovieImage);
router.post('/', protect, authorize('admin'), upload.single('image'), createMovie);
router.put('/:id', protect, authorize('admin'), upload.single('image'), updateMovie);
router.delete('/:id', protect, authorize('admin'), deleteMovie);
router.post('/:id/rate', protect, rateMovie);

export default router;
