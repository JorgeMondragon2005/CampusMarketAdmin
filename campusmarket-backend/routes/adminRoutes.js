const express = require('express');
const router = express.Router();
const adminController = require('../controllers/adminController');
const { verifyAdmin } = require('../middlewares/adminMiddleware');

// Aplicamos el middleware verifyAdmin a todas las rutas de este archivo
router.use(verifyAdmin);

router.get('/users', adminController.getAllUsers);
router.get('/users/:id', adminController.getUserDetails);
router.get('/users/:id/products', adminController.getUserProducts);
router.get('/users/:id/purchases', adminController.getUserPurchases);
router.get('/users/:id/sales', adminController.getUserSales);
router.post('/users/:id/suspend', adminController.suspendUser);
router.delete('/users/:id', adminController.deleteUser);
router.delete('/products/:id', adminController.deleteProduct);
router.get('/reports', adminController.getReports);
router.put('/reports/:id/status', adminController.updateReportStatus);
router.get('/ratings', adminController.getRatings);
router.get('/stats', adminController.getStats);

module.exports = router;
