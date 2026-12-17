import express from 'express';
import { getHomeDashboard, searchProducts, connectAgent } from '../controllers/homeController.js';
import {
  listOrders,
  createOrder,
  syncStoreOrders,
  bulkUpdateOrders,
  updateOrderRemark,
  deleteOrder
} from '../controllers/ordersController.js';

const router = express.Router();

router.get('/health', (_req, res) => res.json({ ok: true }));
router.get('/home', getHomeDashboard);
router.get('/products/search', searchProducts);
router.post('/agents/connect', connectAgent);

router.get('/orders', listOrders);
router.post('/orders', createOrder);
router.post('/orders/sync', syncStoreOrders);
router.post('/orders/bulk', bulkUpdateOrders);
router.patch('/orders/:id/remark', updateOrderRemark);
router.delete('/orders/:id', deleteOrder);

export default router;
