const express = require('express');
const router = express.Router();
const verificarToken = require('../middlewares/verificarToken');
const adminController = require('../controllers/admin.controller');

router.use(verificarToken);

router.get('/overview', adminController.overview);
router.get('/resources', adminController.obtenerMetadata);

router.get('/:resource', adminController.listar);
router.post('/:resource', adminController.crear);
router.put('/:resource/:id', adminController.actualizar);
router.patch('/:resource/:id/estado', adminController.cambiarEstado);
router.delete('/:resource/:id', adminController.eliminar);

module.exports = router;