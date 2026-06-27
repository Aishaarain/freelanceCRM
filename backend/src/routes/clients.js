import express from 'express';
import { protect } from '../middleware/auth.js';
import { getClients, getClient, createClient, updateClient, deleteClient } from '../controllers/clientController.js';

const router = express.Router();
router.use(protect);
router.get('/', getClients);
router.post('/', createClient);
router.get('/:id', getClient);
router.put('/:id', updateClient);
router.delete('/:id', deleteClient);
export default router;