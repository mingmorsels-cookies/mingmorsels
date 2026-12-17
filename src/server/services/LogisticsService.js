// ─────────────────────────────────────────────────────────────────────────────
// Smart Logistics Service: Shiprocket Quick (Bengaluru) + NimbusPost (Pan-India)
// ─────────────────────────────────────────────────────────────────────────────

import { decryptPII } from '../utils/cryptoUtils.js';

const BENGALURU_PIN_PREFIX = '560';

const BENGALURU_PIN_COORDS = {
  '560001': { lat: '12.9716', lon: '77.5946' }, // MG Road / Central
  '560002': { lat: '12.9634', lon: '77.5855' }, // City Market
  '560003': { lat: '13.0031', lon: '77.5643' }, // Malleshwaram
  '560004': { lat: '12.9406', lon: '77.5738' }, // Basavanagudi
  '560008': { lat: '12.9667', lon: '77.6245' }, // Halasuru
  '560010': { lat: '12.9982', lon: '77.5530' }, // Rajajinagar
  '560011': { lat: '12.9299', lon: '77.5838' }, // Jayanagar
  '560017': { lat: '12.9592', lon: '77.6480' }, // HAL / Old Airport Rd
  '560024': { lat: '13.0358', lon: '77.5970' }, // Hebbal
  '560025': { lat: '12.9655', lon: '77.6062' }, // Richmond Town
  '560026': { lat: '12.9502', lon: '77.5320' }, // Nayanda Halli / Mysore Rd
  '560029': { lat: '12.9255', lon: '77.6033' }, // BTM / Tavarekere
  '560034': { lat: '12.9352', lon: '77.6245' }, // Koramangala
  '560037': { lat: '12.9569', lon: '77.7011' }, // Marathahalli
  '560038': { lat: '12.9784', lon: '77.6408' }, // Indiranagar
  '560039': { lat: '12.9378', lon: '77.5174' }, // Nayanda Halli Studio
  '560040': { lat: '12.9675', lon: '77.5349' }, // Vijayanagar
  '560041': { lat: '12.9200', lon: '77.5900' }, // Jayanagar South
  '560043': { lat: '13.0213', lon: '77.6410' }, // Banaswadi / Kalyan Nagar
  '560048': { lat: '12.9916', lon: '77.7010' }, // Mahadevapura
  '560066': { lat: '12.9698', lon: '77.7500' }, // Whitefield
  '560068': { lat: '12.8996', lon: '77.6305' }, // Bommanahalli
  '560070': { lat: '12.9175', lon: '77.5612' }, // Banashankari
  '560076': { lat: '12.8897', lon: '77.5970' }, // Bannerghatta Rd
  '560078': { lat: '12.9063', lon: '77.5857' }, // JP Nagar
  '560085': { lat: '12.9344', lon: '77.5476' }, // BSK 3rd Stage
  '560095': { lat: '12.9279', lon: '77.6271' }, // Koramangala 8th Block
  '560098': { lat: '12.9141', lon: '77.5194' }, // RR Nagar
  '560100': { lat: '12.8452', lon: '77.6602' }, // Electronic City
  '560102': { lat: '12.9121', lon: '77.6446' }, // HSR Layout
  '560103': { lat: '12.9260', lon: '77.6762' }  // Bellandur
};

const DEFAULT_NIMBUS_PREVIEW_COURIERS = [
  { id: 'shadowfax', name: 'Shadowfax Surface', freight_charges: 28, edd: '3-4 Days', rating: 4.4, preview: true },
  { id: 'amazon', name: 'Amazon Shipping', freight_charges: 32, edd: '2-3 Days', rating: 4.7, preview: true },
  { id: 'delhivery', name: 'Delhivery Air / Surface', freight_charges: 34, edd: '2-4 Days', rating: 4.5, preview: true },
  { id: 'bluedart', name: 'BlueDart Air Express', freight_charges: 48, edd: '1-2 Days', rating: 4.8, preview: true },
  { id: 'xpressbees', name: 'Xpressbees Express', freight_charges: 26, edd: '3-5 Days', rating: 4.3, preview: true },
  { id: 'dtdc', name: 'DTDC Priority', freight_charges: 35, edd: '2-4 Days', rating: 4.4, preview: true }
];

export class LogisticsService {
  constructor() {
    this.shiprocketBaseUrl = 'https://apiv2.shiprocket.in/v1/external';
    this.nimbusBaseUrl = 'https://api.nimbuspost.com/v1';
    this._shiprocketToken = null;
    this._shiprocketTokenExpiry = 0;
    this._nimbusToken = null;
    this._nimbusTokenExpiry = 0;
    this._geoCache = new Map();
  }

  async resolveDestinationCoords(pincode, address = '') {
    const cleanPin = String(pincode || '').trim();
    if (this._geoCache.has(cleanPin)) {
      return this._geoCache.get(cleanPin);
    }

    // Try Nominatim geocoding first with a tight 2.5s timeout if address/pincode is given
    try {
      const q = encodeURIComponent(`${cleanPin}, Bengaluru, Karnataka, India`);
      const controller = new AbortController();
      const tid = setTimeout(() => controller.abort(), 2500);
      try {
        const res = await fetch(`https://nominatim.openstreetmap.org/search?postalcode=${cleanPin}&country=India&format=json&limit=1`, {
          headers: { 'User-Agent': 'MingMorsels-Logistics/1.0' },
          signal: controller.signal
        });
        const data = await res.json();
        if (Array.isArray(data) && data[0]?.lat && data[0]?.lon) {
          const coords = { lat: String(data[0].lat), lon: String(data[0].lon) };
          this._geoCache.set(cleanPin, coords);
          return coords;
        }
      } finally {
        clearTimeout(tid);
      }
    } catch {
      // Fall back to curated Bengaluru pincode table
    }

    if (BENGALURU_PIN_COORDS[cleanPin]) {
      return BENGALURU_PIN_COORDS[cleanPin];
    }
    return { lat: '12.9716', lon: '77.5946' };
  }

  getShiprocketConfig() {
    return {
      email: process.env.SHIPROCKET_EMAIL || '',
      password: process.env.SHIPROCKET_PASSWORD || '',
      pickupLocation: process.env.SHIPROCKET_PICKUP_LOCATION || 'work',
      pickupPin: process.env.SHIPROCKET_PICKUP_PIN || '560039',
      pickupLat: process.env.SHIPROCKET_PICKUP_LAT || '12.9378043',
      pickupLong: process.env.SHIPROCKET_PICKUP_LONG || '77.5173723'
    };
  }

  getNimbusConfig() {
    return {
      email: process.env.NIMBUSPOST_EMAIL || '',
      password: process.env.NIMBUSPOST_PASSWORD || '',
      warehouseName: process.env.NIMBUSPOST_WAREHOUSE_NAME || 'Miora Delights Private Limited',
      pickupPin: process.env.SHIPROCKET_PICKUP_PIN || '560039'
    };
  }

  extractPincode(order) {
    if (!order) return '560039';
    if (order.shipping_pincode && /^\d{6}$/.test(String(order.shipping_pincode).trim())) {
      return String(order.shipping_pincode).trim();
    }
    const addr = String(order.shipping_address || '');
    const match = addr.match(/\b(\d{6})\b/);
    return match ? match[1] : '560039';
  }

  detectRoutingProvider(order) {
    if (!order) return 'SHIPROCKET_QUICK';
    const isPickup = order.delivery_mode === 'pickup' ||
      String(order.shipping_address || '').includes('Store Pickup:') ||
      Boolean(order.pickup_pin);
    if (isPickup) return 'PICKUP';

    if (order.logistics_provider && ['SHIPROCKET_QUICK', 'NIMBUSPOST'].includes(order.logistics_provider)) {
      return order.logistics_provider;
    }

    const pin = this.extractPincode(order);
    if (!pin.startsWith(BENGALURU_PIN_PREFIX)) {
      return 'NIMBUSPOST';
    }
    if (order.shipping_speed === 'standard') {
      return 'NIMBUSPOST';
    }
    return 'SHIPROCKET_QUICK';
  }

  parseOrderDetails(order) {
    const isCOD = order.payment_method === 'Cash on Delivery' || order.payment_method === 'COD';
    const rawDecryptedAddr = decryptPII(order.shipping_address || '');
    const rawDecryptedPhone = decryptPII(order.user_phone || '');
    const pin = this.extractPincode({ ...order, shipping_address: rawDecryptedAddr });
    const rawName = String(order.user_name || 'Valued Customer').trim();
    const parts = rawName.split(/\s+/);
    const firstName = parts[0] || 'Valued';
    const lastName = parts.slice(1).join(' ') || 'Customer';
    const digits = String(rawDecryptedPhone || '').replace(/\D/g, '');
    const cleanPhone = digits.length >= 10 ? digits.slice(-10) : '9876543210';
    const cleanAddress = String(rawDecryptedAddr || 'Bengaluru, Karnataka').trim();

    let itemsList = [];
    try {
      itemsList = typeof order.items_json === 'string'
        ? JSON.parse(order.items_json)
        : (Array.isArray(order.items) ? order.items : []);
    } catch {
      itemsList = [];
    }

    const items = itemsList.length > 0
      ? itemsList.map((i, idx) => ({
          name: String(i.name || i.id || 'Artisanal Baked Item').slice(0, 120),
          sku: String(i.id || `MM_ITEM_${idx + 1}`),
          units: Math.max(1, Number(i.quantity || i.qty || 1)),
          selling_price: Math.max(1, Number(i.unit_price || i.price || 150))
        }))
      : [{
          name: 'Ming Morsels Cookie Box',
          sku: 'MM_COOKIE_BOX',
          units: 1,
          selling_price: Math.max(1, Number(order.total_amount || 150))
        }];

    const totalQty = items.reduce((sum, it) => sum + it.units, 0);
    const weightInfo = order.weight_grams
      ? { totalGrams: Math.max(50, Math.round(Number(order.weight_grams))), weightKg: Number((Math.max(50, Number(order.weight_grams)) / 1000).toFixed(2)) }
      : this.calculateOrderWeight(itemsList.length > 0 ? itemsList : items);

    return {
      isCOD,
      pin,
      firstName,
      lastName,
      rawName,
      cleanPhone,
      cleanAddress,
      items,
      totalQty,
      totalGrams: weightInfo.totalGrams,
      weightKg: weightInfo.weightKg
    };
  }

  /**
   * Computes exact packaged order weight in grams and kg.
   * Net cookie weights: Dozen Delights = 310g, Classic Delights = 160g, Twin Delights = 40g,
   * Custom Gift Box / fallback = 310g, plus 10g final packaging per box.
   */
  calculateOrderWeight(itemsList = []) {
    const PACKAGING_GRAMS_PER_BOX = 10;
    const list = Array.isArray(itemsList) ? itemsList : [];
    let totalGrams = 0;

    for (const item of list) {
      const qty = Math.max(1, Number(item?.quantity || item?.qty || item?.units || 1));
      const label = `${item?.box_type || ''} ${item?.pack || ''} ${item?.name || ''} ${item?.id || ''} ${item?.sku || ''}`.toLowerCase();

      let netGrams = 310; // Dozen Delights / Custom Gift Box / default
      if (label.includes('dozen') || label.includes('family') || label.includes('12pcs') || label.includes('12 cookies') || label.includes('310g') || label.includes('300g')) {
        netGrams = 310;
      } else if (label.includes('classic') || label.includes('lush') || label.includes('8pcs') || label.includes('8 cookies') || label.includes('160g')) {
        netGrams = 160;
      } else if (label.includes('twin') || label.includes('snack') || /(?:^|[^0-9])2pcs/.test(label) || label.includes('2 cookies') || label.includes('40g') || label.includes('_single')) {
        netGrams = 40;
      }

      totalGrams += (netGrams + PACKAGING_GRAMS_PER_BOX) * qty;
    }

    if (totalGrams <= 0) {
      totalGrams = 320;
    }

    return {
      totalGrams,
      weightKg: Number((totalGrams / 1000).toFixed(2))
    };
  }

  // ── Shiprocket Auth & Quick Dispatch (Bengaluru) ───────────────────────────

  async getShiprocketToken() {
    if (this._shiprocketToken && Date.now() < this._shiprocketTokenExpiry) {
      return this._shiprocketToken;
    }
    const { email, password } = this.getShiprocketConfig();
    if (!email || !password) return null;

    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 8000);
    try {
      const res = await fetch(`${this.shiprocketBaseUrl}/auth/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password }),
        signal: controller.signal
      });
      const data = await res.json();
      if (data.token) {
        this._shiprocketToken = data.token;
        this._shiprocketTokenExpiry = Date.now() + 9 * 24 * 60 * 60 * 1000;
        return data.token;
      }
      console.warn('⚠️ Shiprocket auth failed:', data.message || data);
      return null;
    } finally {
      clearTimeout(timeoutId);
    }
  }

  async dispatchShiprocketQuick(order, overrides = {}) {
    if (!order) return null;
    const cfg = this.getShiprocketConfig();
    const effectiveOrder = {
      ...order,
      user_name: overrides.customer_name || order.user_name,
      user_phone: overrides.customer_phone || order.user_phone,
      shipping_address: overrides.shipping_address || order.shipping_address,
      shipping_pincode: overrides.pincode || order.shipping_pincode,
      weight_grams: overrides.weight_grams ? Number(overrides.weight_grams) : order.weight_grams
    };
    const details = this.parseOrderDetails(effectiveOrder);
    const fallbackAwb = `SRQ-${String(order.id || Date.now()).replace(/^MM-/, '')}`;
    const baseTrackingUrl = `https://www.mingmorsels.com/track-order.html?order_id=${encodeURIComponent(order.id)}`;

    try {
      const token = await this.getShiprocketToken();
      if (!token) {
        throw new Error('Shiprocket API credentials missing');
      }

      // 1. Create order in Shiprocket
      const orderPayload = {
        order_id: String(order.id),
        order_date: new Date(order.created_at || Date.now()).toISOString().slice(0, 16).replace('T', ' '),
        pickup_location: cfg.pickupLocation,
        billing_customer_name: details.firstName,
        billing_last_name: details.lastName,
        billing_address: details.cleanAddress,
        billing_city: 'Bengaluru',
        billing_pincode: details.pin,
        billing_state: 'Karnataka',
        billing_country: 'India',
        billing_email: order.user_email || 'mingmorsels@gmail.com',
        billing_phone: details.cleanPhone,
        shipping_is_billing: true,
        order_items: details.items,
        payment_method: details.isCOD ? 'COD' : 'Prepaid',
        sub_total: Math.max(1, Number(effectiveOrder.total_amount || 150)),
        length: Math.max(1, Number(overrides.length || 20)),
        breadth: Math.max(1, Number(overrides.breadth || 15)),
        height: Math.max(1, Number(overrides.height || 10)),
        weight: details.weightKg
      };

      const createRes = await fetch(`${this.shiprocketBaseUrl}/orders/create/adhoc`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(orderPayload)
      });
      const createData = await createRes.json();
      console.log(`🛵 [Shiprocket Quick] Order #${order.id} created:`, createData);

      const srOrderId = createData.order_id || null;
      const srShipmentId = createData.shipment_id || null;
      const awbCode = createData.awb_code || null;
      const courierName = createData.courier_name || 'Shiprocket Quick (Verify & Book on Shiprocket)';
      const finalAwb = awbCode || (srShipmentId ? `SRQ-${srShipmentId}` : fallbackAwb);
      const trackingUrl = awbCode ? `https://shiprocket.co/tracking/${awbCode}` : baseTrackingUrl;

      return {
        shipway_awb: finalAwb,
        courier_name: courierName,
        tracking_url: trackingUrl,
        status: 'DISPATCHED',
        logistics_provider: 'SHIPROCKET_QUICK',
        needs_courier_selection: false,
        shiprocket_order_id: srOrderId,
        shiprocket_shipment_id: srShipmentId,
        synced: Boolean(srOrderId),
        sync_warning: !srOrderId ? (createData?.message || 'Shiprocket did not return an order_id') : null
      };
    } catch (err) {
      console.warn('⚠️ Shiprocket Quick fallback notice:', err.message);
      return {
        shipway_awb: fallbackAwb,
        courier_name: 'Shiprocket Quick (Bengaluru Express)',
        tracking_url: baseTrackingUrl,
        status: 'DISPATCHED',
        logistics_provider: 'SHIPROCKET_QUICK',
        needs_courier_selection: false,
        synced: false
      };
    }
  }

  // ── NimbusPost Auth, Rate Check & Courier Dispatch (Outside Bengaluru) ─────

  async getNimbusToken() {
    if (this._nimbusToken && Date.now() < this._nimbusTokenExpiry) {
      return this._nimbusToken;
    }
    const { email, password } = this.getNimbusConfig();
    if (!email || !password) return null;

    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 8000);
    try {
      const res = await fetch(`${this.nimbusBaseUrl}/users/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password }),
        signal: controller.signal
      });
      const data = await res.json();
      if (data.status && data.data) {
        this._nimbusToken = data.data;
        this._nimbusTokenExpiry = Date.now() + 23 * 60 * 60 * 1000;
        return data.data;
      }
      console.warn('⚠️ NimbusPost auth failed:', data.message || data);
      return null;
    } finally {
      clearTimeout(timeoutId);
    }
  }

  async getNimbusServiceability(order) {
    const cfg = this.getNimbusConfig();
    const details = this.parseOrderDetails(order);
    const token = await this.getNimbusToken();

    if (!token) {
      return {
        configured: false,
        message: 'NimbusPost credentials not added yet. Showing standard courier preview.',
        couriers: DEFAULT_NIMBUS_PREVIEW_COURIERS
      };
    }

    try {
      const res = await fetch(`${this.nimbusBaseUrl}/courier/serviceability`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          origin: cfg.pickupPin,
          destination: details.pin,
          payment_type: details.isCOD ? 'cod' : 'prepaid',
          order_amount: Math.max(1, Number(order.total_amount || 150)),
          weight: Math.max(50, details.totalGrams),
          length: 20,
          breadth: 15,
          height: 10
        })
      });
      const data = await res.json();
      const orderGrams = Math.max(50, details.totalGrams);
      const maxRelevantSlab = orderGrams <= 1000 ? 1000 : Math.ceil(orderGrams / 1000) * 1000;
      if (data.status && Array.isArray(data.data) && data.data.length > 0) {
        const allCouriers = data.data
          .map(c => ({
            id: String(c.id),
            name: c.name,
            freight_charges: Number(c.freight_charges || c.total_charges || 0),
            edd: c.edd || '2-4 Days',
            rating: Number(c.rating || 4.5),
            min_weight: Number(c.min_weight || 500),
            preview: false
          }))
          .sort((a, b) => a.freight_charges - b.freight_charges);
        const filtered = allCouriers.filter(c => c.min_weight <= maxRelevantSlab);
        return { configured: true, couriers: filtered.length > 0 ? filtered : allCouriers };
      }
      return {
        configured: true,
        message: data.message || 'No live couriers returned for this pincode.',
        couriers: DEFAULT_NIMBUS_PREVIEW_COURIERS
      };
    } catch (err) {
      console.warn('⚠️ NimbusPost serviceability error:', err.message);
      return {
        configured: true,
        message: err.message,
        couriers: DEFAULT_NIMBUS_PREVIEW_COURIERS
      };
    }
  }

  resolveCityAndState(pincode, address = '') {
    const pin = String(pincode || '').trim();
    const p2 = pin.slice(0, 2);
    const STATE_BY_PREFIX = {
      '11': 'Delhi', '12': 'Haryana', '13': 'Haryana', '14': 'Punjab', '15': 'Punjab', '16': 'Chandigarh',
      '17': 'Himachal Pradesh', '18': 'Jammu and Kashmir', '19': 'Jammu and Kashmir',
      '20': 'Uttar Pradesh', '21': 'Uttar Pradesh', '22': 'Uttar Pradesh', '23': 'Uttar Pradesh',
      '24': 'Uttarakhand', '25': 'Uttar Pradesh', '26': 'Uttarakhand', '27': 'Uttar Pradesh', '28': 'Uttar Pradesh',
      '30': 'Rajasthan', '31': 'Rajasthan', '32': 'Rajasthan', '33': 'Rajasthan', '34': 'Rajasthan',
      '36': 'Gujarat', '37': 'Gujarat', '38': 'Gujarat', '39': 'Gujarat',
      '40': 'Maharashtra', '41': 'Maharashtra', '42': 'Maharashtra', '43': 'Maharashtra', '44': 'Maharashtra',
      '45': 'Madhya Pradesh', '46': 'Madhya Pradesh', '47': 'Madhya Pradesh', '48': 'Madhya Pradesh', '49': 'Chhattisgarh',
      '50': 'Telangana', '51': 'Andhra Pradesh', '52': 'Andhra Pradesh', '53': 'Andhra Pradesh',
      '56': 'Karnataka', '57': 'Karnataka', '58': 'Karnataka', '59': 'Karnataka',
      '60': 'Tamil Nadu', '61': 'Tamil Nadu', '62': 'Tamil Nadu', '63': 'Tamil Nadu', '64': 'Tamil Nadu',
      '67': 'Kerala', '68': 'Kerala', '69': 'Kerala',
      '70': 'West Bengal', '71': 'West Bengal', '72': 'West Bengal', '73': 'West Bengal', '74': 'West Bengal',
      '75': 'Odisha', '76': 'Odisha', '77': 'Odisha', '78': 'Assam', '79': 'North East India',
      '80': 'Bihar', '81': 'Jharkhand', '82': 'Jharkhand', '83': 'Jharkhand', '84': 'Bihar', '85': 'Bihar'
    };
    const state = STATE_BY_PREFIX[p2] || 'Karnataka';
    let city = pin.startsWith('560') ? 'Bengaluru' : '';
    if (!city && address) {
      const parts = String(address).split(',').map(s => s.trim()).filter(Boolean);
      const cityPart = parts.find(p => !/\d{6}/.test(p) && p.length > 2 && p.length < 30 && p.toLowerCase() !== state.toLowerCase());
      if (parts.length >= 2) {
        const candidate = parts[parts.length - 2].replace(/\s*-\s*\d{6}.*$/, '').trim();
        city = candidate || cityPart || state;
      } else {
        city = cityPart || state;
      }
    }
    return { city: city || state, state };
  }

  async dispatchNimbusPost(order, selectedCourierId, selectedCourierName, overrides = {}) {
    if (!order) return null;
    const cfg = this.getNimbusConfig();
    const effectiveOrder = {
      ...order,
      user_name: overrides.customer_name || order.user_name,
      user_phone: overrides.customer_phone || order.user_phone,
      shipping_address: overrides.shipping_address || order.shipping_address,
      shipping_pincode: overrides.pincode || order.shipping_pincode,
      weight_grams: overrides.weight_grams ? Number(overrides.weight_grams) : order.weight_grams
    };
    const details = this.parseOrderDetails(effectiveOrder);
    const chosenName = selectedCourierName || 'NimbusPost Courier';
    const fallbackAwb = `NP-${String(order.id || Date.now()).replace(/^MM-/, '')}`;
    const baseTrackingUrl = `https://www.mingmorsels.com/track-order.html?order_id=${encodeURIComponent(order.id)}`;

    try {
      const token = await this.getNimbusToken();
      if (!token) {
        return {
          shipway_awb: fallbackAwb,
          courier_name: `${chosenName} (Pending NimbusPost Key)`,
          courier_id: selectedCourierId || null,
          tracking_url: baseTrackingUrl,
          status: 'DISPATCHED',
          logistics_provider: 'NIMBUSPOST',
          needs_courier_selection: false,
          synced: false,
          sync_warning: 'NimbusPost credentials not yet configured in .env'
        };
      }

      const geoLoc = this.resolveCityAndState(details.pin, details.cleanAddress);
      const shipmentPayload = {
        order_number: String(order.id),
        shipping_charges: Number(order.delivery_fee || 0),
        discount: Number(order.discount_amount || 0),
        cod_charges: 0,
        payment_type: details.isCOD ? 'cod' : 'prepaid',
        order_amount: Math.max(1, Number(order.total_amount || 150)),
        package_weight: Math.max(50, details.totalGrams),
        package_length: Math.max(1, Number(overrides.length || 20)),
        package_breadth: Math.max(1, Number(overrides.breadth || 15)),
        package_height: Math.max(1, Number(overrides.height || 10)),
        request_auto_pickup: 'no',
        ...(overrides.pickup_date ? { pickup_date: overrides.pickup_date } : {}),
        ...(overrides.pickup_slot ? { pickup_slot: overrides.pickup_slot } : {}),
        consignee: {
          name: details.rawName,
          address: details.cleanAddress,
          city: geoLoc.city,
          state: geoLoc.state,
          pincode: details.pin,
          phone: details.cleanPhone
        },
        pickup: {
          warehouse_name: cfg.warehouseName,
          name: 'Ming Morsels',
          address: '1st A, Main Road mingmorsels, 1st Cross Rd, SLV layout, Phase 3, Nayanda Halli, Bengaluru, Karnataka 560039',
          city: 'Bengaluru',
          state: 'Karnataka',
          pincode: '560039',
          phone: '8884102020'
        },
        order_items: details.items.map(it => ({
          name: it.name,
          qty: it.units,
          price: it.selling_price,
          sku: it.sku
        })),
        ...(selectedCourierId && !['shadowfax', 'amazon', 'delhivery', 'bluedart', 'xpressbees', 'dtdc'].includes(String(selectedCourierId))
          ? { courier_id: String(selectedCourierId) }
          : {})
      };

      const res = await fetch(`${this.nimbusBaseUrl}/shipments`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(shipmentPayload)
      });
      const data = await res.json();
      console.log(`📦 [NimbusPost] Order #${order.id} shipment response:`, data);

      if (data.status && data.data) {
        const awb = data.data.awb_number || fallbackAwb;
        return {
          shipway_awb: awb,
          courier_name: data.data.courier_name || chosenName,
          courier_id: data.data.courier_id || selectedCourierId || null,
          nimbuspost_shipment_id: data.data.shipment_id || null,
          tracking_url: data.data.awb_number ? `https://ship.nimbuspost.com/tracking/${data.data.awb_number}` : baseTrackingUrl,
          status: 'DISPATCHED',
          logistics_provider: 'NIMBUSPOST',
          needs_courier_selection: false,
          synced: true
        };
      }
      throw new Error(data.message || 'NimbusPost shipment creation failed');
    } catch (err) {
      console.warn('⚠️ NimbusPost dispatch notice:', err.message);
      return {
        shipway_awb: fallbackAwb,
        courier_name: chosenName,
        courier_id: selectedCourierId || null,
        tracking_url: baseTrackingUrl,
        status: 'DISPATCHED',
        logistics_provider: 'NIMBUSPOST',
        needs_courier_selection: false,
        synced: false,
        sync_warning: err.message
      };
    }
  }

  // ── Live Shipping Rate & ETA Quote (Shiprocket Quick / NimbusPost) ─────────

  async getLiveShippingQuote(pincode, weightKg = 0.5, orderAmount = 300, preferredProvider = null) {
    const cleanPin = String(pincode || '').trim();
    if (!/^\d{6}$/.test(cleanPin)) {
      return {
        provider: preferredProvider === 'NIMBUSPOST' ? 'NIMBUSPOST' : 'SHIPROCKET_QUICK',
        deliveryFee: 49,
        estTime: preferredProvider === 'NIMBUSPOST' ? '1–2 Days (via NimbusPost Standard)' : 'Same-Day Express (45–90 mins via Shiprocket Quick)',
        etdDate: preferredProvider === 'NIMBUSPOST' ? '1–2 Days' : 'Today (45–90 mins)',
        courierName: preferredProvider === 'NIMBUSPOST' ? 'NimbusPost Standard' : 'Shiprocket Quick',
        live: false
      };
    }

    const isBengaluru = cleanPin.startsWith(BENGALURU_PIN_PREFIX);
    const cfg = this.getShiprocketConfig();

    // Bengaluru Standard (NimbusPost) choice
    if (isBengaluru && preferredProvider === 'NIMBUSPOST') {
      try {
        const serv = await this.getNimbusServiceability({
          shipping_pincode: cleanPin,
          total_amount: orderAmount,
          weight_grams: Math.max(50, Math.round(Number(weightKg || 0.32) * 1000))
        });
        const list = serv?.couriers || [];
        if (serv.configured && list.length > 0) {
          const best = list[0];
          const rate = Math.max(1, Math.round(Number(best.freight_charges || 49)));
          const edd = best.edd || '1–2 Days';
          return {
            provider: 'NIMBUSPOST',
            deliveryFee: rate,
            estTime: `${edd} (via NimbusPost · ${best.name})`,
            etdDate: edd,
            courierName: best.name,
            live: true
          };
        }
      } catch (err) {
        console.warn('⚠️ NimbusPost BLR standard quote fallback:', err.message);
      }
      return {
        provider: 'NIMBUSPOST',
        deliveryFee: 49,
        estTime: '1–2 Days (via NimbusPost Standard)',
        etdDate: '1–2 Days',
        courierName: 'NimbusPost Standard',
        live: false
      };
    }

    if (isBengaluru) {
      try {
        const token = await this.getShiprocketToken();
        if (token) {
          const coords = await this.resolveDestinationCoords(cleanPin);
          const controller = new AbortController();
          const tid = setTimeout(() => controller.abort(), 5000);
          try {
            const url = `${this.shiprocketBaseUrl}/courier/serviceability/?pickup_postcode=${cfg.pickupPin}&delivery_postcode=${cleanPin}&weight=${weightKg}&cod=0&is_new_hyperlocal=1&lat_from=${cfg.pickupLat}&long_from=${cfg.pickupLong}&lat_to=${coords.lat}&long_to=${coords.lon}`;
            const res = await fetch(url, {
              headers: { 'Authorization': `Bearer ${token}` },
              signal: controller.signal
            });
            const data = await res.json();
            const quickList = Array.isArray(data?.data) ? data.data : [];
            if (data?.status && quickList.length > 0) {
              const best = quickList.sort((a, b) => Number(a.rates || 9999) - Number(b.rates || 9999))[0];
              const rate = Math.max(1, Math.round(Number(best.rates || 49)));
              const hours = Number(best.etd_hours || 1);
              const etaLabel = hours <= 1 ? '45–90 mins' : `~${hours} hrs`;
              const dist = best.distance ? ` · ${best.distance} km` : '';
              return {
                provider: 'SHIPROCKET_QUICK',
                deliveryFee: rate,
                estTime: `Today (${etaLabel} via Shiprocket Quick${dist})`,
                etdDate: `Today (${etaLabel})`,
                courierName: best.courier_name || 'Shiprocket Quick',
                live: true
              };
            }
          } finally {
            clearTimeout(tid);
          }
        }
      } catch (err) {
        console.warn('⚠️ Shiprocket Quick quote fallback:', err.message);
      }

      return {
        provider: 'SHIPROCKET_QUICK',
        deliveryFee: 49,
        estTime: 'Same-Day Express (45–90 mins via Shiprocket Quick)',
        etdDate: 'Today (45–90 mins)',
        courierName: 'Shiprocket Quick',
        live: false
      };
    }

    // Outside Bengaluru -> NimbusPost live quote
    try {
      const serv = await this.getNimbusServiceability({
        shipping_pincode: cleanPin,
        total_amount: orderAmount,
        weight_grams: Math.max(50, Math.round(Number(weightKg || 0.32) * 1000))
      });
      const list = serv?.couriers || [];
      if (serv.configured && list.length > 0) {
        const best = list[0];
        const rate = Math.max(1, Math.round(Number(best.freight_charges || 69)));
        const edd = best.edd || '2–4 Business Days';
        return {
          provider: 'NIMBUSPOST',
          deliveryFee: rate,
          estTime: `${edd} (via NimbusPost · ${best.name})`,
          etdDate: edd,
          courierName: best.name,
          live: true
        };
      }
    } catch (err) {
      console.warn('⚠️ NimbusPost quote fallback:', err.message);
    }

    // Clean regional fallback until NimbusPost credentials are configured
    const p2 = cleanPin.slice(0, 2);
    const p3 = cleanPin.slice(0, 3);
    const isKarnataka = ['561', '562', '563'].includes(p3) || ['56', '57', '58', '59'].includes(p2);
    const isSouth = ['50', '51', '52', '53', '60', '61', '62', '63', '64', '67', '68', '69'].includes(p2);
    const fallbackFee = isKarnataka ? 69 : (isSouth ? 89 : 119);
    const fallbackEdd = isKarnataka ? '1–2 Days' : (isSouth ? '2–3 Days' : '3–5 Days');

    return {
      provider: 'NIMBUSPOST',
      deliveryFee: fallbackFee,
      estTime: `${fallbackEdd} (via NimbusPost Courier)`,
      etdDate: fallbackEdd,
      courierName: 'NimbusPost Courier',
      live: false
    };
  }

  async getBengaluruDeliveryOptions(pincode, weightKg = 0.5, orderAmount = 300) {
    const cleanPin = String(pincode || '').trim();
    if (!cleanPin.startsWith(BENGALURU_PIN_PREFIX)) {
      return [];
    }
    const [standardQuote, expressQuote] = await Promise.all([
      this.getLiveShippingQuote(cleanPin, weightKg, orderAmount, 'NIMBUSPOST'),
      this.getLiveShippingQuote(cleanPin, weightKg, orderAmount, 'SHIPROCKET_QUICK')
    ]);
    return [
      {
        id: 'standard',
        provider: 'NIMBUSPOST',
        label: 'Standard Delivery (NimbusPost)',
        deliveryFee: standardQuote.deliveryFee,
        estTime: standardQuote.estTime,
        etdDate: standardQuote.etdDate,
        live: standardQuote.live
      },
      {
        id: 'express',
        provider: 'SHIPROCKET_QUICK',
        label: 'Express ~1 Hr (Shiprocket Quick)',
        deliveryFee: expressQuote.deliveryFee,
        estTime: expressQuote.estTime,
        etdDate: expressQuote.etdDate,
        live: expressQuote.live
      }
    ];
  }

  // ── Smart Routing Entry Points ─────────────────────────────────────────────

  /**
   * Called automatically when a paid order is confirmed:
   * - Bengaluru (560xxx): Auto-dispatches directly via Shiprocket Quick.
   * - Outside Bengaluru: Auto-assigns to NimbusPost & flags for Admin courier selection.
   */
  async processNewPaidOrder(order) {
    if (!order) return null;
    const provider = this.detectRoutingProvider(order);

    if (provider === 'PICKUP') {
      return {
        shipway_awb: 'STORE-PICKUP',
        courier_name: 'Store Pickup (Nayanda Halli)',
        tracking_url: `https://www.mingmorsels.com/track-order.html?order_id=${encodeURIComponent(order.id)}`,
        status: 'BAKING',
        logistics_provider: 'PICKUP',
        needs_courier_selection: false
      };
    }

    if (provider === 'SHIPROCKET_QUICK') {
      return await this.dispatchShiprocketQuick(order);
    }

    // Outside Bengaluru -> Auto-assign to NimbusPost and notify owner to pick courier
    return {
      shipway_awb: 'SELECT-COURIER',
      courier_name: 'NimbusPost — Select Courier Partner',
      tracking_url: `https://www.mingmorsels.com/track-order.html?order_id=${encodeURIComponent(order.id)}`,
      status: 'BAKING',
      logistics_provider: 'NIMBUSPOST',
      needs_courier_selection: true
    };
  }

  /**
   * Called from Admin Portal Dispatch / Courier Selection modal.
   */
  async dispatchOrder(order, options = {}) {
    const provider = options.provider || this.detectRoutingProvider(order);
    const overrides = options.overrides || {};
    if (provider === 'NIMBUSPOST') {
      return await this.dispatchNimbusPost(order, options.courier_id, options.courier, overrides);
    }
    return await this.dispatchShiprocketQuick(order, overrides);
  }

  // Backward-compatible alias
  async pushOrderToShipway(order) {
    return await this.processNewPaidOrder(order);
  }

  getOrderTrackingInfo(order) {
    if (!order) return null;

    const baseStatus = order.delivery_status || 'BAKING';
    const createdAt = new Date(order.created_at || Date.now());
    const provider = this.detectRoutingProvider(order);
    const isQuick = provider === 'SHIPROCKET_QUICK';

    const timeline = [
      { step: 'Order Placed & Payment Confirmed', time: createdAt.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }), done: true },
      { step: 'Fresh Baking & Signature Packaging', time: 'In Kitchen', done: baseStatus !== 'PAYMENT_PENDING' },
      {
        step: isQuick ? 'Shiprocket Quick Rider Assigned' : 'Quality Audit & Courier Handover',
        time: isQuick ? 'Bengaluru Express' : 'Courier Hub',
        done: ['DISPATCHED', 'IN_TRANSIT', 'DELIVERED'].includes(baseStatus)
      },
      {
        step: isQuick ? 'Out for Direct Bike Delivery' : 'In Transit via Pan-India Courier',
        time: 'En Route',
        done: ['IN_TRANSIT', 'DELIVERED'].includes(baseStatus)
      },
      { step: 'Hand Delivered to Customer', time: 'Destination', done: baseStatus === 'DELIVERED' }
    ];

    return {
      orderId: order.id,
      status: baseStatus,
      logisticsProvider: provider,
      needsCourierSelection: Boolean(order.needs_courier_selection),
      courier: order.courier_name || (isQuick ? 'Shiprocket Quick' : 'NimbusPost Courier'),
      awb: order.shipway_awb || 'PENDING',
      trackingUrl: order.tracking_url || `https://www.mingmorsels.com/track-order.html?order_id=${encodeURIComponent(order.id)}`,
      timeline
    };
  }
}

export const logisticsService = new LogisticsService();
