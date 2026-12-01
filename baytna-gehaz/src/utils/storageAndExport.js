import { INITIAL_ITEMS, INITIAL_ROOMS, OWNERS, PRIORITIES } from '../data/egyptianGehazData';

const STORAGE_KEY = 'baytna_gehaz_state_v1';

export function getDefaultState() {
  return {
    rooms: INITIAL_ROOMS,
    items: INITIAL_ITEMS,
    coupleInfo: {
      brideName: 'العروسة',
      groomName: 'العريس',
      apartmentName: 'شقتنا الجديدة',
      targetBudget: 450000,
    },
    darkMode: false,
  };
}

export function loadSavedState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return getDefaultState();
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed.rooms) || !Array.isArray(parsed.items)) {
      return getDefaultState();
    }
    return {
      ...getDefaultState(),
      ...parsed,
      coupleInfo: {
        ...getDefaultState().coupleInfo,
        ...(parsed.coupleInfo || {}),
      },
    };
  } catch {
    return getDefaultState();
  }
}

export function saveState(state) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Ignore storage quota errors silently
  }
}

export function formatEGP(amount) {
  const num = Number(amount) || 0;
  return `${num.toLocaleString('en-US')} ج.م`;
}

export function getItemStatus(item) {
  const req = Math.max(1, Number(item.requiredQty) || 1);
  const pur = Math.max(0, Number(item.purchasedQty) || 0);
  if (pur >= req) return 'completed';
  if (pur > 0) return 'partial';
  return 'missing';
}

export function computeStats(items) {
  let totalItems = items.length;
  let completedCount = 0;
  let partialCount = 0;
  let missingCount = 0;
  let totalEstimated = 0;
  let totalActual = 0;
  let remainingEstimated = 0;

  const byOwner = {
    bride: { count: 0, completed: 0, estimated: 0, actual: 0 },
    groom: { count: 0, completed: 0, estimated: 0, actual: 0 },
    shared: { count: 0, completed: 0, estimated: 0, actual: 0 },
  };

  for (const item of items) {
    const status = getItemStatus(item);
    const est = Number(item.estimatedPrice) || 0;
    const act = Number(item.actualPrice) || 0;
    const req = Math.max(1, Number(item.requiredQty) || 1);
    const pur = Math.max(0, Number(item.purchasedQty) || 0);
    const ownerKey = byOwner[item.owner] ? item.owner : 'shared';

    totalEstimated += est;
    totalActual += act;
    byOwner[ownerKey].count += 1;
    byOwner[ownerKey].estimated += est;
    byOwner[ownerKey].actual += act;

    if (status === 'completed') {
      completedCount += 1;
      byOwner[ownerKey].completed += 1;
    } else if (status === 'partial') {
      partialCount += 1;
      const remainingRatio = Math.max(0, (req - pur) / req);
      remainingEstimated += Math.round(est * remainingRatio);
    } else {
      missingCount += 1;
      remainingEstimated += est;
    }
  }

  const completionPercent = totalItems > 0 ? Math.round((completedCount / totalItems) * 100) : 0;

  return {
    totalItems,
    completedCount,
    partialCount,
    missingCount,
    completionPercent,
    totalEstimated,
    totalActual,
    remainingEstimated,
    byOwner,
  };
}

// UTF-8 safe base64 encoding/decoding for shareable links
export function encodeStateToShareHash(state) {
  const payload = {
    rooms: state.rooms,
    items: state.items,
    coupleInfo: state.coupleInfo,
  };
  const json = JSON.stringify(payload);
  const bytes = new TextEncoder().encode(json);
  let binary = '';
  for (let i = 0; i < bytes.length; i++) {
    binary += String.fromCharCode(bytes[i]);
  }
  const base64 = btoa(binary).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
  return `${window.location.origin}${window.location.pathname}#share=${base64}`;
}

export function decodeStateFromShareHash(hash) {
  if (!hash || !hash.startsWith('#share=')) return null;
  try {
    let base64 = hash.slice('#share='.length).replace(/-/g, '+').replace(/_/g, '/');
    while (base64.length % 4) base64 += '=';
    const binary = atob(base64);
    const bytes = new Uint8Array(binary.length);
    for (let i = 0; i < binary.length; i++) {
      bytes[i] = binary.charCodeAt(i);
    }
    const json = new TextDecoder().decode(bytes);
    const parsed = JSON.parse(json);
    if (!Array.isArray(parsed.rooms) || !Array.isArray(parsed.items)) return null;
    return parsed;
  } catch {
    return null;
  }
}

export function exportToJSON(state) {
  const dataStr = JSON.stringify(
    {
      app: 'baytna-gehaz',
      exportedAt: new Date().toISOString(),
      rooms: state.rooms,
      items: state.items,
      coupleInfo: state.coupleInfo,
    },
    null,
    2
  );
  downloadBlob(dataStr, 'application/json;charset=utf-8', 'قائمة-جهاز-بيتنا.json');
}

export function exportToCSV(rooms, items, coupleInfo) {
  const roomMap = Object.fromEntries(rooms.map((r) => [r.id, r.name]));
  const headers = [
    'القسم / الغرفة',
    'اسم العنصر',
    'التصنيف الفرعي',
    'المسؤولية',
    'الأولوية',
    'الحالة',
    'الكمية المطلوبة',
    'الكمية المشتراة',
    'الكمية الناقصة',
    'السعر المتوقع (ج.م)',
    'السعر الفعلي (ج.م)',
    'ملاحظات',
    'الرابط',
  ];

  const statusLabels = {
    completed: 'تم الشراء',
    partial: 'مكتمل جزئياً',
    missing: 'ناقص',
  };

  const escapeCsv = (val) => {
    const str = String(val ?? '').replace(/"/g, '""');
    return `"${str}"`;
  };

  const rows = items.map((item) => {
    const status = getItemStatus(item);
    const req = Math.max(1, Number(item.requiredQty) || 1);
    const pur = Math.max(0, Number(item.purchasedQty) || 0);
    const missingQty = Math.max(0, req - pur);
    const ownerLabel =
      item.owner === 'bride'
        ? coupleInfo?.brideName || OWNERS.bride.label
        : item.owner === 'groom'
          ? coupleInfo?.groomName || OWNERS.groom.label
          : OWNERS.shared.label;

    return [
      roomMap[item.roomId] || 'أخرى',
      item.name,
      item.category || '',
      ownerLabel,
      PRIORITIES[item.priority]?.label || 'مهم',
      statusLabels[status],
      req,
      pur,
      missingQty,
      item.estimatedPrice || 0,
      item.actualPrice || 0,
      item.notes || '',
      item.link || '',
    ]
      .map(escapeCsv)
      .join(',');
  });

  // Add UTF-8 BOM so Microsoft Excel renders Arabic text accurately
  const csvContent = '\uFEFF' + [headers.map(escapeCsv).join(','), ...rows].join('\r\n');
  downloadBlob(csvContent, 'text/csv;charset=utf-8;', 'جهاز-العروسة-والعريس.csv');
}

export function buildWhatsAppSummary(rooms, items, coupleInfo, filterRoomId = 'all') {
  const targetRooms = filterRoomId === 'all' ? rooms : rooms.filter((r) => r.id === filterRoomId);
  const lines = [`🏠 *قائمة النواقص - ${coupleInfo?.apartmentName || 'شقتنا الجديدة'}*`];
  let totalMissing = 0;

  for (const room of targetRooms) {
    const missingInRoom = items.filter(
      (it) => it.roomId === room.id && getItemStatus(it) !== 'completed'
    );
    if (missingInRoom.length === 0) continue;
    lines.push(`\n📌 *${room.name}* (${missingInRoom.length} عناصر ناقصة):`);
    for (const item of missingInRoom) {
      totalMissing += 1;
      const req = Math.max(1, Number(item.requiredQty) || 1);
      const pur = Math.max(0, Number(item.purchasedQty) || 0);
      const ownerTag =
        item.owner === 'bride'
          ? coupleInfo?.brideName || 'العروسة'
          : item.owner === 'groom'
            ? coupleInfo?.groomName || 'العريس'
            : 'مشترك';
      const qtyText = req > 1 ? ` (باقي ${Math.max(0, req - pur)} من ${req})` : '';
      lines.push(`• ${item.name}${qtyText} — [${ownerTag}]`);
    }
  }

  if (totalMissing === 0) {
    return `🎉 ما شاء الله! كل حاجة في ${filterRoomId === 'all' ? 'الشقة' : targetRooms[0]?.name} مكتملة تماماً!`;
  }

  return lines.join('\n');
}

function downloadBlob(content, mimeType, filename) {
  const blob = new Blob([content], { type: mimeType });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}
