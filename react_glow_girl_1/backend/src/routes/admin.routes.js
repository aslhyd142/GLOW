const express = require('express');
const verifyToken = require('../middlewares/verificarToken');
const {
  getOverview,
  getResources,
  listResource,
  createResource,
  updateResource,
  deleteResource,
  listReservations,
} = require('../controllers/admin.controller');

const router = express.Router();

router.use(verifyToken, (req, res, next) => {
  if (!['admin', 'administrador', 'salon_manager', 'salon manager'].includes(String(req.usuario.rol).toLowerCase())) {
    return res.status(403).json({ mensaje: 'Se requiere una cuenta administradora' });
  }
  next();
});

router.get('/overview', getOverview);
router.get('/resources', getResources);
router.get('/reservas', listReservations);
router.get('/:resource', listResource);
router.post('/:resource', createResource);
router.put('/:resource/:id', updateResource);
router.delete('/:resource/:id', deleteResource);

module.exports = router;
