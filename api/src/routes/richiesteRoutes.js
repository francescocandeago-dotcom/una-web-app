import { Router } from 'express';
import * as richiesteController from '../controllers/richiesteController.js';
import { autentica, soloDipendenti, soloResponsabili } from '../middlewares/autenticazione.js';

const router = Router();

router.use(autentica);

router.get('/', richiesteController.elenco);
router.get('/da-approvare', soloResponsabili, richiesteController.daApprovare);
router.get('/:id', richiesteController.dettaglio);
router.post('/', soloDipendenti, richiesteController.crea);
router.put('/:id', richiesteController.modifica);
router.delete('/:id', richiesteController.elimina);
router.put('/:id/approva', soloResponsabili, richiesteController.approva);
router.put('/:id/rifiuta', soloResponsabili, richiesteController.rifiuta);

export default router;
