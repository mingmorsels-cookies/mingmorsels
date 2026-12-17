// ─────────────────────────────────────────────────────────────────────────────
// Pincode Serviceability Route
// ─────────────────────────────────────────────────────────────────────────────

import { Router } from 'express';
import { checkPincodeServiceable } from '../../../db.js';
import { getCache, setCache } from '../../../redis.js';
import { logisticsService } from '../services/LogisticsService.js';

const router = Router();

router.get('/pincode/check', async (req, res) => {
  try {
    const { pincode, weight, subtotal } = req.query;
    if (!pincode || !/^\d{6}$/.test(pincode)) {
      return res.status(400).json({
        serviceable: false,
        error: 'Please provide a valid 6-digit Indian PIN code.'
      });
    }

    const weightKg = Math.max(0.05, Number(weight) || 0.32);
    const orderAmt = Math.max(150, Number(subtotal) || 300);
    const cacheKey = `pincode:${pincode}:${weightKg}`;
    const cached = await getCache(cacheKey);
    if (cached) {
      return res.json(cached);
    }

    const isBengaluru = String(pincode).startsWith('560');
    const [baseResult, deliveryOptions, nimbusQuote] = await Promise.all([
      checkPincodeServiceable(pincode),
      isBengaluru ? logisticsService.getBengaluruDeliveryOptions(pincode, weightKg, orderAmt) : Promise.resolve([]),
      !isBengaluru ? logisticsService.getLiveShippingQuote(pincode, weightKg, orderAmt, 'NIMBUSPOST') : Promise.resolve(null)
    ]);

    const defaultOption = isBengaluru
      ? (deliveryOptions.find(o => o.id === 'express') || deliveryOptions[0])
      : nimbusQuote;

    const result = {
      ...baseResult,
      isBengaluru,
      deliveryOptions,
      deliveryFee: defaultOption?.deliveryFee ?? baseResult.deliveryFee,
      estTime: defaultOption?.estTime ?? baseResult.estTime,
      etdDate: defaultOption?.etdDate ?? '2–4 Days',
      logistics_provider: defaultOption?.provider || (isBengaluru ? 'SHIPROCKET_QUICK' : 'NIMBUSPOST'),
      courierName: defaultOption?.courierName || (isBengaluru ? 'Shiprocket Quick' : 'NimbusPost Courier'),
      liveRate: Boolean(defaultOption?.live)
    };

    await setCache(cacheKey, result, 1800); // 30 min TTL

    res.json(result);
  } catch (err) {
    console.error('Pincode check error:', err);
    res.status(500).json({ serviceable: false, error: 'Failed to verify PIN code.' });
  }
});

// Legacy redirect for backward compatibility
router.get('/check-pincode', (req, res) => {
  res.redirect(307, `/api/pincode/check?${new URLSearchParams(req.query)}`);
});

export default router;
