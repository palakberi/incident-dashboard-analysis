import express from 'express';
import {
  getIncidents,
  getIncident,
  createIncident,
  updateIncident,
  deleteIncident,
  getIncidentsAnalytics
} from '../controllers/incidentController.js';
import { protect } from '../middleware/authMiddleware.js';

const router = express.Router();

// Analytics route (must come before /:id route)
router.route('/analytics').get(protect, getIncidentsAnalytics);

// CRUD routes
router.route('/')
  .get(protect, getIncidents)
  .post(protect, createIncident);

router.route('/:id')
  .get(protect, getIncident)
  .put(protect, updateIncident)
  .delete(protect, deleteIncident);

export default router;