const express = require('express');
const router = express.Router();
const verificarToken = require('../middlewares/verificarToken');
const roleController = require('../controllers/role.controller');

router.use(verificarToken);

router.get('/client/dashboard', roleController.clientDashboard);
router.get('/client/services', roleController.clientServices);
router.post('/client/reservas', roleController.crearReservaCliente);

router.get('/specialist/dashboard', roleController.specialistDashboard);
router.get('/specialist/options', roleController.specialistOptions);

module.exports = router;