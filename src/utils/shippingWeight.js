/**
 * Computes packaged cart weight in kilograms.
 * Net weights: Dozen Delights = 310g, Classic Delights = 160g, Twin Delights = 40g,
 * Custom Gift Box / fallback = 310g, plus 10g final packaging per box.
 */
export function calculateCartWeightKg(items = []) {
  const PACKAGING_GRAMS_PER_BOX = 10;
  let totalGrams = 0;

  for (const item of Array.isArray(items) ? items : []) {
    const qty = Math.max(1, Number(item?.quantity || item?.qty || 1));
    const label = `${item?.box_type || ''} ${item?.pack || ''} ${item?.name || ''} ${item?.id || ''}`.toLowerCase();

    let netGrams = 310;
    if (label.includes('dozen') || label.includes('family') || label.includes('12pcs') || label.includes('12 cookies') || label.includes('310g') || label.includes('300g')) {
      netGrams = 310;
    } else if (label.includes('classic') || label.includes('lush') || label.includes('8pcs') || label.includes('8 cookies') || label.includes('160g')) {
      netGrams = 160;
    } else if (label.includes('twin') || label.includes('snack') || /(?:^|[^0-9])2pcs/.test(label) || label.includes('2 cookies') || label.includes('40g') || label.includes('_single')) {
      netGrams = 40;
    }

    totalGrams += (netGrams + PACKAGING_GRAMS_PER_BOX) * qty;
  }

  return Number((Math.max(50, totalGrams || 320) / 1000).toFixed(2));
}
