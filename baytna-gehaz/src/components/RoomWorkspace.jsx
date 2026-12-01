import {
  ArrowRight,
  Check,
  Copy,
  Edit3,
  ExternalLink,
  Filter,
  Minus,
  Pencil,
  Plus,
  Search,
  Trash2,
} from 'lucide-react';
import { useMemo, useState } from 'react';
import { OWNERS, PRIORITIES } from '../data/egyptianGehazData';
import {
  buildWhatsAppSummary,
  computeStats,
  formatEGP,
  getItemStatus,
} from '../utils/storageAndExport';
import { RoomIcon } from './RoomIcon';
import { COLOR_STYLES } from './roomTheme';

export function RoomWorkspace({
  room, // null when viewing 'all'
  rooms,
  items,
  coupleInfo,
  initialStatusFilter = 'all',
  onBackToDashboard,
  onSelectRoom,
  onAddItem,
  onEditItem,
  onDeleteItem,
  onUpdateItemQty,
  onToggleItemDone,
  onEditRoom,
  onShowToast,
}) {
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState(initialStatusFilter);
  const [ownerFilter, setOwnerFilter] = useState('all');
  const [priorityFilter, setPriorityFilter] = useState('all');
  const [sortBy, setSortBy] = useState('default');

  const scopedItems = useMemo(() => {
    if (!room) return items;
    return items.filter((it) => it.roomId === room.id);
  }, [items, room]);

  const stats = useMemo(() => computeStats(scopedItems), [scopedItems]);

  const roomMap = useMemo(
    () => Object.fromEntries(rooms.map((r) => [r.id, r])),
    [rooms]
  );

  const filteredItems = useMemo(() => {
    const q = search.trim().toLowerCase();
    const priorityOrder = { essential: 0, important: 1, luxury: 2 };
    const statusOrder = { missing: 0, partial: 1, completed: 2 };

    const list = scopedItems.filter((item) => {
      if (q) {
        const hay = `${item.name} ${item.category || ''} ${item.notes || ''}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }

      const status = getItemStatus(item);
      if (statusFilter === 'missing_all' && status === 'completed') return false;
      if (statusFilter === 'missing' && status !== 'missing') return false;
      if (statusFilter === 'partial' && status !== 'partial') return false;
      if (statusFilter === 'completed' && status !== 'completed') return false;

      if (ownerFilter !== 'all' && item.owner !== ownerFilter) return false;
      if (priorityFilter !== 'all' && item.priority !== priorityFilter) return false;

      return true;
    });

    if (sortBy === 'missing_first') {
      return [...list].sort(
        (a, b) => statusOrder[getItemStatus(a)] - statusOrder[getItemStatus(b)]
      );
    }
    if (sortBy === 'priority') {
      return [...list].sort(
        (a, b) => (priorityOrder[a.priority] ?? 9) - (priorityOrder[b.priority] ?? 9)
      );
    }
    if (sortBy === 'price_desc') {
      return [...list].sort((a, b) => (b.estimatedPrice || 0) - (a.estimatedPrice || 0));
    }
    if (sortBy === 'price_asc') {
      return [...list].sort((a, b) => (a.estimatedPrice || 0) - (b.estimatedPrice || 0));
    }
    return list;
  }, [scopedItems, search, statusFilter, ownerFilter, priorityFilter, sortBy]);

  const style = room ? COLOR_STYLES[room.color] || COLOR_STYLES.amber : COLOR_STYLES.amber;

  const handleCopyWhatsApp = async () => {
    const text = buildWhatsAppSummary(rooms, items, coupleInfo, room ? room.id : 'all');
    try {
      await navigator.clipboard.writeText(text);
      onShowToast('تم نسخ قائمة النواقص جاهزة للإرسال على واتساب!');
    } catch {
      onShowToast('تعذر النسخ التلقائي — يمكنك استخدام التصدير أو الطباعة.');
    }
  };

  const getOwnerLabel = (ownerKey) => {
    if (ownerKey === 'bride') return coupleInfo?.brideName || OWNERS.bride.label;
    if (ownerKey === 'groom') return coupleInfo?.groomName || OWNERS.groom.label;
    return OWNERS.shared.label;
  };

  return (
    <div className="space-y-5">
      {/* Top Breadcrumb + Quick Room Switcher */}
      <div className="no-print flex flex-wrap items-center justify-between gap-3">
        <button
          type="button"
          onClick={onBackToDashboard}
          className="inline-flex items-center gap-2 rounded-xl border border-stone-200 bg-white px-3.5 py-2 text-xs font-bold text-stone-700 shadow-xs transition hover:bg-stone-50 dark:border-stone-800 dark:bg-stone-900 dark:text-stone-200 dark:hover:bg-stone-800"
        >
          <ArrowRight className="h-4 w-4" />
          كل أقسام الشقة
        </button>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={handleCopyWhatsApp}
            className="inline-flex items-center gap-1.5 rounded-xl border border-emerald-200 bg-emerald-50 px-3.5 py-2 text-xs font-bold text-emerald-700 transition hover:bg-emerald-100 dark:border-emerald-900/60 dark:bg-emerald-950/50 dark:text-emerald-300 dark:hover:bg-emerald-950"
          >
            <Copy className="h-3.5 w-3.5" />
            نسخ النواقص للواتساب
          </button>
          <button
            type="button"
            onClick={() => onAddItem(room ? room.id : rooms[0]?.id)}
            className="inline-flex items-center gap-1.5 rounded-xl bg-stone-900 px-4 py-2 text-xs font-bold text-white shadow-xs transition hover:bg-stone-800 dark:bg-amber-500 dark:text-stone-950 dark:hover:bg-amber-400"
          >
            <Plus className="h-4 w-4" />
            إضافة عنصر جديد
          </button>
        </div>
      </div>

      {/* Horizontal Room Tabs */}
      <div className="no-print flex gap-2 overflow-x-auto pb-1">
        <button
          type="button"
          onClick={() => onSelectRoom('all')}
          className={`shrink-0 rounded-xl px-3.5 py-2 text-xs font-bold transition ${
            !room
              ? 'bg-stone-900 text-white dark:bg-amber-500 dark:text-stone-950'
              : 'border border-stone-200 bg-white text-stone-600 hover:bg-stone-50 dark:border-stone-800 dark:bg-stone-900 dark:text-stone-300 dark:hover:bg-stone-800'
          }`}
        >
          الشقة بالكامل ({items.length})
        </button>
        {rooms.map((r) => {
          const isActive = room?.id === r.id;
          const rMissing = items.filter(
            (it) => it.roomId === r.id && getItemStatus(it) !== 'completed'
          ).length;
          return (
            <button
              key={r.id}
              type="button"
              onClick={() => onSelectRoom(r.id)}
              className={`inline-flex shrink-0 items-center gap-2 rounded-xl px-3.5 py-2 text-xs font-bold transition ${
                isActive
                  ? 'bg-stone-900 text-white dark:bg-amber-500 dark:text-stone-950'
                  : 'border border-stone-200 bg-white text-stone-600 hover:bg-stone-50 dark:border-stone-800 dark:bg-stone-900 dark:text-stone-300 dark:hover:bg-stone-800'
              }`}
            >
              <RoomIcon name={r.icon} className="h-3.5 w-3.5" />
              <span>{r.name}</span>
              {rMissing > 0 && (
                <span
                  className={`rounded-full px-1.5 py-0.5 text-[10px] ${
                    isActive
                      ? 'bg-white/20 text-white dark:bg-stone-950/20 dark:text-stone-950'
                      : 'bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-300'
                  }`}
                >
                  {rMissing}
                </span>
              )}
            </button>
          );
        })}
      </div>

      {/* Room Summary Banner */}
      <section className={`rounded-3xl border p-5 sm:p-6 ${style.bg} ${style.border}`}>
        <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-center">
          <div className="flex items-start gap-4">
            <div className={`flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl ${style.iconBg}`}>
              <RoomIcon name={room ? room.icon : 'Home'} className="h-7 w-7" />
            </div>
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <h2 className="text-xl font-extrabold text-stone-900 dark:text-stone-100 sm:text-2xl">
                  {room ? room.name : 'كل أغراض الشقة'}
                </h2>
                {room && (
                  <button
                    type="button"
                    onClick={() => onEditRoom(room)}
                    title="تعديل بيانات القسم"
                    className="no-print inline-flex items-center gap-1 rounded-lg border border-stone-300/70 bg-white/80 px-2 py-1 text-[11px] font-semibold text-stone-600 hover:bg-white dark:border-stone-700 dark:bg-stone-800 dark:text-stone-300"
                  >
                    <Edit3 className="h-3 w-3" />
                    تعديل القسم
                  </button>
                )}
              </div>
              <p className="mt-1 text-xs text-stone-600 dark:text-stone-400 sm:text-sm">
                {room
                  ? room.description || room.subtitle
                  : 'استعرض كل عناصر جهاز العروسة والعريس في جميع الغرف مع إمكانية البحث والفلترة.'}
              </p>
            </div>
          </div>

          <div className="grid grid-cols-3 gap-3 rounded-2xl border border-stone-200/70 bg-white/90 p-3.5 dark:border-stone-800 dark:bg-stone-900/80 sm:min-w-[360px]">
            <div>
              <div className="text-[11px] text-stone-500 dark:text-stone-400">الإنجاز</div>
              <div className="text-base font-extrabold text-stone-900 dark:text-stone-100">
                {stats.completionPercent}%
              </div>
              <div className="text-[11px] text-stone-500">
                {stats.completedCount}/{stats.totalItems} عنصر
              </div>
            </div>
            <div>
              <div className="text-[11px] text-stone-500 dark:text-stone-400">المتوقع</div>
              <div className="text-base font-extrabold text-stone-900 dark:text-stone-100">
                {formatEGP(stats.totalEstimated)}
              </div>
              <div className="text-[11px] text-amber-700 dark:text-amber-400">
                متبقي {formatEGP(stats.remainingEstimated)}
              </div>
            </div>
            <div>
              <div className="text-[11px] text-stone-500 dark:text-stone-400">المدفوع</div>
              <div className="text-base font-extrabold text-emerald-600 dark:text-emerald-400">
                {formatEGP(stats.totalActual)}
              </div>
              <div className="text-[11px] text-stone-500">فعلياً</div>
            </div>
          </div>
        </div>

        <div className="mt-4 h-2 w-full overflow-hidden rounded-full bg-white/80 dark:bg-stone-800">
          <div
            className={`h-full rounded-full transition-all duration-500 ${style.bar}`}
            style={{ width: `${stats.completionPercent}%` }}
          />
        </div>
      </section>

      {/* Search & Filters */}
      <section className="no-print rounded-2xl border border-stone-200/90 bg-white p-4 shadow-xs dark:border-stone-800 dark:bg-stone-900">
        <div className="grid grid-cols-1 gap-3 md:grid-cols-12">
          {/* Search Input */}
          <div className="relative md:col-span-4">
            <Search className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-stone-400" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="ابحث باسم الغرض أو الملاحظات..."
              className="w-full rounded-xl border border-stone-200 bg-stone-50 py-2.5 pl-3 pr-9 text-xs text-stone-800 outline-none transition focus:border-amber-500 focus:bg-white dark:border-stone-700 dark:bg-stone-800 dark:text-stone-100 dark:focus:border-amber-500"
            />
          </div>

          {/* Status Filter */}
          <div className="md:col-span-2">
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="w-full rounded-xl border border-stone-200 bg-stone-50 px-3 py-2.5 text-xs font-medium text-stone-700 outline-none focus:border-amber-500 dark:border-stone-700 dark:bg-stone-800 dark:text-stone-200"
            >
              <option value="all">كل الحالات</option>
              <option value="missing_all">كل النواقص</option>
              <option value="missing">ناقص تماماً</option>
              <option value="partial">مكتمل جزئياً</option>
              <option value="completed">تم الشراء</option>
            </select>
          </div>

          {/* Owner Filter */}
          <div className="md:col-span-2">
            <select
              value={ownerFilter}
              onChange={(e) => setOwnerFilter(e.target.value)}
              className="w-full rounded-xl border border-stone-200 bg-stone-50 px-3 py-2.5 text-xs font-medium text-stone-700 outline-none focus:border-amber-500 dark:border-stone-700 dark:bg-stone-800 dark:text-stone-200"
            >
              <option value="all">كل المسؤوليات</option>
              <option value="bride">على {coupleInfo?.brideName || 'العروسة'}</option>
              <option value="groom">على {coupleInfo?.groomName || 'العريس'}</option>
              <option value="shared">مشترك</option>
            </select>
          </div>

          {/* Priority Filter */}
          <div className="md:col-span-2">
            <select
              value={priorityFilter}
              onChange={(e) => setPriorityFilter(e.target.value)}
              className="w-full rounded-xl border border-stone-200 bg-stone-50 px-3 py-2.5 text-xs font-medium text-stone-700 outline-none focus:border-amber-500 dark:border-stone-700 dark:bg-stone-800 dark:text-stone-200"
            >
              <option value="all">كل الأولويات</option>
              <option value="essential">أساسي جداً</option>
              <option value="important">مهم</option>
              <option value="luxury">كماليات</option>
            </select>
          </div>

          {/* Sort */}
          <div className="md:col-span-2">
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
              className="w-full rounded-xl border border-stone-200 bg-stone-50 px-3 py-2.5 text-xs font-medium text-stone-700 outline-none focus:border-amber-500 dark:border-stone-700 dark:bg-stone-800 dark:text-stone-200"
            >
              <option value="default">الترتيب الافتراضي</option>
              <option value="missing_first">النواقص أولاً</option>
              <option value="priority">حسب الأولوية</option>
              <option value="price_desc">الأعلى سعراً</option>
              <option value="price_asc">الأقل سعراً</option>
            </select>
          </div>
        </div>

        {(search || statusFilter !== 'all' || ownerFilter !== 'all' || priorityFilter !== 'all') && (
          <div className="mt-3 flex items-center justify-between border-t border-stone-100 pt-2.5 text-xs text-stone-500 dark:border-stone-800 dark:text-stone-400">
            <span className="inline-flex items-center gap-1">
              <Filter className="h-3.5 w-3.5" />
              النتائج المعروضة: {filteredItems.length} من {scopedItems.length}
            </span>
            <button
              type="button"
              onClick={() => {
                setSearch('');
                setStatusFilter('all');
                setOwnerFilter('all');
                setPriorityFilter('all');
              }}
              className="font-semibold text-amber-700 hover:underline dark:text-amber-400"
            >
              مسح الفلاتر
            </button>
          </div>
        )}
      </section>

      {/* Items List */}
      {filteredItems.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-stone-300 bg-white p-10 text-center dark:border-stone-700 dark:bg-stone-900">
          <p className="text-sm font-bold text-stone-700 dark:text-stone-200">
            لا توجد عناصر مطابقة للبحث أو الفلتر الحالي
          </p>
          <p className="mt-1 text-xs text-stone-500 dark:text-stone-400">
            جرّب تغيير الفلتر أو إضافة عنصر جديد لهذا القسم
          </p>
          <button
            type="button"
            onClick={() => onAddItem(room ? room.id : rooms[0]?.id)}
            className="mt-4 inline-flex items-center gap-1.5 rounded-xl bg-stone-900 px-4 py-2 text-xs font-bold text-white dark:bg-amber-500 dark:text-stone-950"
          >
            <Plus className="h-4 w-4" />
            إضافة عنصر
          </button>
        </div>
      ) : (
        <div className="space-y-2.5">
          {filteredItems.map((item) => {
            const status = getItemStatus(item);
            const isDone = status === 'completed';
            const isPartial = status === 'partial';
            const req = Math.max(1, Number(item.requiredQty) || 1);
            const pur = Math.max(0, Number(item.purchasedQty) || 0);
            const ownerInfo = OWNERS[item.owner] || OWNERS.shared;
            const priorityInfo = PRIORITIES[item.priority] || PRIORITIES.important;
            const itemRoom = roomMap[item.roomId];

            return (
              <div
                key={item.id}
                className={`print-break-inside-avoid group rounded-2xl border p-4 transition ${
                  isDone
                    ? 'border-emerald-200/80 bg-emerald-50/40 dark:border-emerald-900/40 dark:bg-emerald-950/15'
                    : isPartial
                      ? 'border-amber-200 bg-amber-50/30 dark:border-amber-900/40 dark:bg-amber-950/15'
                      : 'border-stone-200/90 bg-white hover:border-stone-300 dark:border-stone-800 dark:bg-stone-900 dark:hover:border-stone-700'
                }`}
              >
                <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
                  {/* Left/Start: Checkbox + Image + Title + Tags */}
                  <div className="flex items-start gap-3.5">
                    <button
                      type="button"
                      onClick={() => onToggleItemDone(item.id)}
                      title={isDone ? 'إرجاع لقائمة النواقص' : 'تحديد كمكتمل'}
                      className={`mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-lg border-2 transition ${
                        isDone
                          ? 'border-emerald-500 bg-emerald-500 text-white'
                          : isPartial
                            ? 'border-amber-500 bg-amber-100 text-amber-700 dark:bg-amber-900/50 dark:text-amber-300'
                            : 'border-stone-300 bg-white hover:border-amber-500 dark:border-stone-600 dark:bg-stone-800'
                      }`}
                    >
                      {isDone ? (
                        <Check className="h-4 w-4 stroke-[3]" />
                      ) : isPartial ? (
                        <span className="h-2 w-2 rounded-full bg-amber-500" />
                      ) : null}
                    </button>

                    {item.image ? (
                      <img
                        src={item.image}
                        alt={item.name}
                        className="h-12 w-12 shrink-0 rounded-xl border border-stone-200 object-cover dark:border-stone-700"
                        onError={(e) => {
                          e.currentTarget.style.display = 'none';
                        }}
                      />
                    ) : null}

                    <div className="space-y-1.5">
                      <div className="flex flex-wrap items-center gap-2">
                        <h4
                          className={`text-sm font-bold sm:text-base ${
                            isDone
                              ? 'text-stone-500 line-through dark:text-stone-400'
                              : 'text-stone-900 dark:text-stone-100'
                          }`}
                        >
                          {item.name}
                        </h4>

                        {!room && itemRoom && (
                          <span className="rounded-lg bg-stone-100 px-2 py-0.5 text-[11px] font-semibold text-stone-600 dark:bg-stone-800 dark:text-stone-300">
                            {itemRoom.name}
                          </span>
                        )}

                        {item.category && (
                          <span className="rounded-lg bg-stone-100 px-2 py-0.5 text-[11px] font-medium text-stone-600 dark:bg-stone-800 dark:text-stone-400">
                            {item.category}
                          </span>
                        )}
                      </div>

                      <div className="flex flex-wrap items-center gap-1.5">
                        <span
                          className={`inline-flex items-center rounded-md border px-2 py-0.5 text-[11px] font-bold ${ownerInfo.badgeClass}`}
                        >
                          {getOwnerLabel(item.owner)}
                        </span>
                        <span
                          className={`inline-flex items-center rounded-md border px-2 py-0.5 text-[11px] font-semibold ${priorityInfo.badgeClass}`}
                        >
                          {priorityInfo.label}
                        </span>
                        {isPartial && (
                          <span className="rounded-md bg-amber-100 px-2 py-0.5 text-[11px] font-bold text-amber-800 dark:bg-amber-950 dark:text-amber-300">
                            باقي {req - pur}
                          </span>
                        )}
                        {item.link && (
                          <a
                            href={item.link}
                            target="_blank"
                            rel="noreferrer"
                            className="inline-flex items-center gap-1 rounded-md bg-sky-50 px-2 py-0.5 text-[11px] font-semibold text-sky-700 hover:underline dark:bg-sky-950/50 dark:text-sky-300"
                          >
                            <ExternalLink className="h-3 w-3" />
                            رابط المنتج
                          </a>
                        )}
                      </div>

                      {item.notes && (
                        <p className="text-xs leading-relaxed text-stone-500 dark:text-stone-400">
                          {item.notes}
                        </p>
                      )}
                    </div>
                  </div>

                  {/* Right/End: Quantity + Prices + Actions */}
                  <div className="flex flex-wrap items-center justify-between gap-4 border-t border-stone-100 pt-3 dark:border-stone-800 lg:border-t-0 lg:pt-0">
                    {/* Quantity Stepper */}
                    <div className="flex items-center gap-2">
                      <span className="text-[11px] text-stone-500 dark:text-stone-400">
                        الكمية:
                      </span>
                      <div className="inline-flex items-center rounded-xl border border-stone-200 bg-white dark:border-stone-700 dark:bg-stone-800">
                        <button
                          type="button"
                          onClick={() => onUpdateItemQty(item.id, Math.max(0, pur - 1))}
                          className="no-print p-1.5 text-stone-600 hover:text-stone-900 dark:text-stone-300 dark:hover:text-white"
                          title="إنقاص الكمية المشتراة"
                        >
                          <Minus className="h-3.5 w-3.5" />
                        </button>
                        <span className="min-w-[48px] px-2 text-center text-xs font-bold text-stone-800 dark:text-stone-100">
                          {pur} / {req}
                        </span>
                        <button
                          type="button"
                          onClick={() => onUpdateItemQty(item.id, pur + 1)}
                          className="no-print p-1.5 text-stone-600 hover:text-stone-900 dark:text-stone-300 dark:hover:text-white"
                          title="زيادة الكمية المشتراة"
                        >
                          <Plus className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </div>

                    {/* Price Info */}
                    <div className="flex items-center gap-4 text-xs">
                      <div className="text-left">
                        <div className="text-[10px] text-stone-400">المتوقع</div>
                        <div className="font-bold text-stone-700 dark:text-stone-200">
                          {formatEGP(item.estimatedPrice)}
                        </div>
                      </div>
                      <div className="text-left">
                        <div className="text-[10px] text-stone-400">الفعلي</div>
                        <div
                          className={`font-bold ${
                            Number(item.actualPrice) > 0
                              ? 'text-emerald-600 dark:text-emerald-400'
                              : 'text-stone-400'
                          }`}
                        >
                          {Number(item.actualPrice) > 0 ? formatEGP(item.actualPrice) : '—'}
                        </div>
                      </div>
                    </div>

                    {/* Actions */}
                    <div className="no-print flex items-center gap-1">
                      <button
                        type="button"
                        onClick={() => onEditItem(item)}
                        className="rounded-xl p-2 text-stone-500 transition hover:bg-stone-100 hover:text-stone-800 dark:text-stone-400 dark:hover:bg-stone-800 dark:hover:text-stone-100"
                        title="تعديل العنصر والسعر"
                      >
                        <Pencil className="h-4 w-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => onDeleteItem(item.id)}
                        className="rounded-xl p-2 text-stone-400 transition hover:bg-rose-50 hover:text-rose-600 dark:hover:bg-rose-950/50 dark:hover:text-rose-400"
                        title="حذف العنصر"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
