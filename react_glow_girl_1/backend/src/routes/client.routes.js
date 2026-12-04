const express = require('express');
const verifyToken = require('../middlewares/verificarToken');
const {
  getDashboard,
  getServices,
  getBookingOptions,
  updateProfile,
  createReservation,
  updateReservation,
  deleteReservation,
} = require('../controllers/client.controller');

const router = express.Router();

router.use(verifyToken, (req, res, next) => {
  if (!['cliente', 'client'].includes(String(req.usuario.rol).toLowerCase())) {
    return res.status(403).json({ mensaje: 'Se requiere una cuenta de cliente.' });
  }
  next();
});

router.get('/dashboard', getDashboard);
router.get('/services', getServices);
router.get('/booking-options', getBookingOptions);
router.put('/profile', updateProfile);
router.post('/reservations', createReservation);
router.put('/reservations/:id', updateReservation);
router.delete('/reservations/:id', deleteReservation);

module.exports = router;
