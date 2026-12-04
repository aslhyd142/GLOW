const express = require('express');
const verifyToken = require('../middlewares/verificarToken');
const {
  getDashboard,
  getOptions,
  createAppointment,
  updateAppointment,
  deleteAppointment,
} = require('../controllers/specialist.controller');

const router = express.Router();

router.use(verifyToken, (req, res, next) => {
  if (!['especialista', 'trabajador', 'beauty_specialist'].includes(String(req.usuario.rol).toLowerCase())) {
    return res.status(403).json({ mensaje: 'Se requiere una cuenta de especialista.' });
  }
  next();
});

router.get('/dashboard', getDashboard);
router.get('/options', getOptions);
router.post('/appointments', createAppointment);
router.put('/appointments/:id', updateAppointment);
router.delete('/appointments/:id', deleteAppointment);

module.exports = router;
