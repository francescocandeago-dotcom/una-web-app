import { Router } from 'express';
import utentiRoutes from './utentiRoutes.js';
import categorieRoutes from './categorieRoutes.js';
import richiesteRoutes from './richiesteRoutes.js';

const router = Router();

router.use('/utenti', utentiRoutes);
router.use('/categorie', categorieRoutes);
router.use('/richieste', richiesteRoutes);

export default router;
