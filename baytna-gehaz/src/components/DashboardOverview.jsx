import {
  AlertCircle,
  ArrowLeft,
  CheckCircle2,
  Heart,
  Plus,
  Settings2,
  Users,
  Wallet,
} from 'lucide-react';
import { computeStats, formatEGP } from '../utils/storageAndExport';
import { RoomIcon } from './RoomIcon';
import { COLOR_STYLES } from './roomTheme';

export function DashboardOverview({
  rooms,
  items,
  coupleInfo,
  onSelectRoom,
  onOpenAddRoom,
  onOpenSettings,
  onShowAllMissing,
}) {
  const globalStats = computeStats(items);
  const targetBudget = Number(coupleInfo?.targetBudget) || 0;
  const budgetDiff = targetBudget - globalStats.totalEstimated;

  const ownerCards = [
    {
      key: 'bride',
      label: coupleInfo?.brideName || 'العروسة',
      color: 'rose',
      accent: 'from-rose-500/15 to-pink-500/5 border-rose-200/80 dark:border-rose-900/50',
      bar: 'bg-rose-500',
      badge: 'text-rose-700 dark:text-rose-300',
    },
    {
      key: 'groom',
      label: coupleInfo?.groomName || 'العريس',
      color: 'sky',
      accent: 'from-sky-500/15 to-blue-500/5 border-sky-200/80 dark:border-sky-900/50',
      bar: 'bg-sky-500',
      badge: 'text-sky-700 dark:text-sky-300',
    },
    {
      key: 'shared',
      label: 'حاجات مشتركة',
      color: 'amber',
      accent: 'from-amber-500/15 to-orange-500/5 border-amber-200/80 dark:border-amber-900/50',
      bar: 'bg-amber-500',
      badge: 'text-amber-700 dark:text-amber-300',
    },
  ];

  return (
    <div className="space-y-6">
      {/* Hero Summary Card */}
      <section className="relative overflow-hidden rounded-3xl border border-amber-200/70 bg-gradient-to-br from-[#FFF9F2] via-white to-[#FDF3EA] p-6 shadow-sm dark:border-stone-800 dark:from-stone-900 dark:via-stone-900 dark:to-stone-950 sm:p-8">
        <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-center">
          <div className="space-y-3">
            <div className="inline-flex items-center gap-2 rounded-full border border-rose-200/80 bg-rose-50 px-3.5 py-1 text-xs font-semibold text-rose-700 dark:border-rose-900/60 dark:bg-rose-950/50 dark:text-rose-300">
              <Heart className="h-3.5 w-3.5 fill-current" />
              <span>
                {coupleInfo?.brideName || 'العروسة'} & {coupleInfo?.groomName || 'العريس'}
              </span>
            </div>
            <div className="flex flex-wrap items-center gap-3">
              <h2 className="text-2xl font-extrabold text-stone-900 dark:text-stone-50 sm:text-3xl">
                {coupleInfo?.apartmentName || 'شقتنا الجديدة'}
              </h2>
              <button
                type="button"
                onClick={onOpenSettings}
                className="inline-flex items-center gap-1.5 rounded-xl border border-stone-200 bg-white/80 px-2.5 py-1 text-xs font-medium text-stone-600 transition hover:bg-stone-100 dark:border-stone-700 dark:bg-stone-800 dark:text-stone-300 dark:hover:bg-stone-700"
              >
                <Settings2 className="h-3.5 w-3.5" />
                تعديل الأسماء والميزانية
              </button>
            </div>
            <p className="max-w-2xl text-sm leading-relaxed text-stone-600 dark:text-stone-400">
              تابعوا كل غرض ناقص في الشقة أوضة بأوضة، وقسّموا الميزانية والمسؤوليات بسهولة عشان تجهيز بيتكم يكون منظم ومريح بدون نسيان أي تفاصيل.
            </p>
          </div>

          {/* Big Completion Ring / Card */}
          <div className="flex shrink-0 items-center gap-5 rounded-2xl border border-stone-200/80 bg-white/90 p-5 shadow-sm backdrop-blur dark:border-stone-800 dark:bg-stone-900/80">
            <div className="relative flex h-20 w-20 items-center justify-center">
              <svg className="h-20 w-20 -rotate-90" viewBox="0 0 80 80">
                <circle
                  cx="40"
                  cy="40"
                  r="34"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="8"
                  className="text-stone-200 dark:text-stone-800"
                />
                <circle
                  cx="40"
                  cy="40"
                  r="34"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="8"
                  strokeLinecap="round"
                  strokeDasharray={2 * Math.PI * 34}
                  strokeDashoffset={2 * Math.PI * 34 * (1 - globalStats.completionPercent / 100)}
                  className="text-emerald-500 transition-all duration-500"
                />
              </svg>
              <span className="absolute text-lg font-extrabold text-stone-900 dark:text-stone-100">
                {globalStats.completionPercent}%
              </span>
            </div>
            <div className="space-y-1">
              <div className="text-xs font-medium text-stone-500 dark:text-stone-400">
                نسبة تجهيز الشقة
              </div>
              <div className="text-lg font-bold text-stone-900 dark:text-stone-100">
                {globalStats.completedCount} من {globalStats.totalItems} عنصر
              </div>
              <button
                type="button"
                onClick={onShowAllMissing}
                className="inline-flex items-center gap-1 text-xs font-semibold text-amber-700 hover:underline dark:text-amber-400"
              >
                عرض كل النواقص ({globalStats.missingCount + globalStats.partialCount})
                <ArrowLeft className="h-3 w-3" />
              </button>
            </div>
          </div>
        </div>

        {/* Top KPI Strip */}
        <div className="mt-6 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
          <div className="rounded-2xl border border-stone-200/70 bg-white/80 p-4 dark:border-stone-800 dark:bg-stone-900/70">
            <div className="flex items-center justify-between text-xs text-stone-500 dark:text-stone-400">
              <span>عناصر ناقصة حالياً</span>
              <AlertCircle className="h-4 w-4 text-amber-500" />
            </div>
            <div className="mt-1.5 text-2xl font-extrabold text-stone-900 dark:text-stone-100">
              {globalStats.missingCount + globalStats.partialCount}
            </div>
            <div className="mt-1 text-xs text-stone-500 dark:text-stone-400">
              منهم {globalStats.partialCount} مكتمل جزئياً
            </div>
          </div>

          <div className="rounded-2xl border border-stone-200/70 bg-white/80 p-4 dark:border-stone-800 dark:bg-stone-900/70">
            <div className="flex items-center justify-between text-xs text-stone-500 dark:text-stone-400">
              <span>تم شراؤه وتجهيزه</span>
              <CheckCircle2 className="h-4 w-4 text-emerald-500" />
            </div>
            <div className="mt-1.5 text-2xl font-extrabold text-emerald-600 dark:text-emerald-400">
              {globalStats.completedCount}
            </div>
            <div className="mt-1 text-xs text-stone-500 dark:text-stone-400">
              عبر {rooms.length} أقسام في الشقة
            </div>
          </div>

          <div className="rounded-2xl border border-stone-200/70 bg-white/80 p-4 dark:border-stone-800 dark:bg-stone-900/70">
            <div className="flex items-center justify-between text-xs text-stone-500 dark:text-stone-400">
              <span>المصروف الفعلي حتى الآن</span>
              <Wallet className="h-4 w-4 text-sky-500" />
            </div>
            <div className="mt-1.5 text-2xl font-extrabold text-stone-900 dark:text-stone-100">
              {formatEGP(globalStats.totalActual)}
            </div>
            <div className="mt-1 text-xs text-stone-500 dark:text-stone-400">
              من إجمالي متوقع {formatEGP(globalStats.totalEstimated)}
            </div>
          </div>

          <div className="rounded-2xl border border-stone-200/70 bg-white/80 p-4 dark:border-stone-800 dark:bg-stone-900/70">
            <div className="flex items-center justify-between text-xs text-stone-500 dark:text-stone-400">
              <span>المتبقي التقريبي للنواقص</span>
              <Wallet className="h-4 w-4 text-rose-500" />
            </div>
            <div className="mt-1.5 text-2xl font-extrabold text-rose-600 dark:text-rose-400">
              {formatEGP(globalStats.remainingEstimated)}
            </div>
            <div className="mt-1 text-xs text-stone-500 dark:text-stone-400">
              {targetBudget > 0
                ? budgetDiff >= 0
                  ? `ضمن الميزانية (وفر ${formatEGP(budgetDiff)})`
                  : `أعلى من المستهدف بـ ${formatEGP(Math.abs(budgetDiff))}`
                : 'حدد ميزانية مستهدفة للمقارنة'}
            </div>
          </div>
        </div>
      </section>

      {/* Bride vs Groom vs Shared Breakdown */}
      <section className="space-y-3">
        <div className="flex items-center gap-2 text-sm font-bold text-stone-800 dark:text-stone-200">
          <Users className="h-4 w-4 text-amber-600 dark:text-amber-400" />
          <h3>توزيع الجهاز والمسؤولية</h3>
        </div>
        <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
          {ownerCards.map((card) => {
            const o = globalStats.byOwner[card.key];
            const pct = o.count > 0 ? Math.round((o.completed / o.count) * 100) : 0;
            return (
              <div
                key={card.key}
                className={`rounded-2xl border bg-gradient-to-br p-4 shadow-xs ${card.accent}`}
              >
                <div className="flex items-center justify-between">
                  <span className={`text-sm font-bold ${card.badge}`}>{card.label}</span>
                  <span className="text-xs font-semibold text-stone-600 dark:text-stone-300">
                    {o.completed} / {o.count} عنصر ({pct}%)
                  </span>
                </div>
                <div className="mt-2.5 h-2 w-full overflow-hidden rounded-full bg-white/80 dark:bg-stone-800">
                  <div
                    className={`h-full rounded-full transition-all duration-500 ${card.bar}`}
                    style={{ width: `${pct}%` }}
                  />
                </div>
                <div className="mt-3 flex items-center justify-between text-xs text-stone-600 dark:text-stone-400">
                  <span>المتوقع: {formatEGP(o.estimated)}</span>
                  <span>المدفوع: {formatEGP(o.actual)}</span>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Apartment Sections Grid */}
      <section className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h3 className="text-lg font-extrabold text-stone-900 dark:text-stone-100">
              أقسام وغرف الشقة
            </h3>
            <p className="text-xs text-stone-500 dark:text-stone-400">
              اضغط على أي قسم أو غرفة لمتابعة النواقص والأسعار وإضافة عناصر جديدة
            </p>
          </div>
          <button
            type="button"
            onClick={onOpenAddRoom}
            className="inline-flex items-center gap-1.5 rounded-xl bg-stone-900 px-4 py-2 text-xs font-bold text-white shadow-xs transition hover:bg-stone-800 dark:bg-amber-500 dark:text-stone-950 dark:hover:bg-amber-400"
          >
            <Plus className="h-4 w-4" />
            إضافة قسم جديد
          </button>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {rooms.map((room) => {
            const roomItems = items.filter((it) => it.roomId === room.id);
            const stats = computeStats(roomItems);
            const missingInRoom = stats.missingCount + stats.partialCount;
            const style = COLOR_STYLES[room.color] || COLOR_STYLES.amber;

            return (
              <button
                key={room.id}
                type="button"
                onClick={() => onSelectRoom(room.id)}
                className="group flex flex-col justify-between rounded-2xl border border-stone-200/90 bg-white p-5 text-right shadow-xs transition duration-200 hover:-translate-y-0.5 hover:border-amber-300 hover:shadow-md dark:border-stone-800 dark:bg-stone-900 dark:hover:border-amber-700"
              >
                <div>
                  <div className="flex items-start justify-between gap-3">
                    <div className={`flex h-12 w-12 items-center justify-center rounded-2xl ${style.iconBg}`}>
                      <RoomIcon name={room.icon} className="h-6 w-6" />
                    </div>
                    {missingInRoom === 0 && stats.totalItems > 0 ? (
                      <span className="inline-flex items-center gap-1 rounded-full bg-emerald-100 px-2.5 py-1 text-[11px] font-bold text-emerald-700 dark:bg-emerald-950/70 dark:text-emerald-300">
                        <CheckCircle2 className="h-3.5 w-3.5" />
                        مكتملة بالكامل
                      </span>
                    ) : (
                      <span className="inline-flex items-center rounded-full bg-amber-100/90 px-2.5 py-1 text-[11px] font-bold text-amber-800 dark:bg-amber-950/60 dark:text-amber-300">
                        ناقص {missingInRoom} {missingInRoom === 1 ? 'عنصر' : 'عناصر'}
                      </span>
                    )}
                  </div>

                  <h4 className="mt-4 text-base font-extrabold text-stone-900 group-hover:text-amber-700 dark:text-stone-100 dark:group-hover:text-amber-400">
                    {room.name}
                  </h4>
                  <p className="mt-1 line-clamp-2 text-xs text-stone-500 dark:text-stone-400">
                    {room.subtitle || room.description}
                  </p>
                </div>

                <div className="mt-5 space-y-2.5 border-t border-stone-100 pt-3.5 dark:border-stone-800">
                  <div className="flex items-center justify-between text-xs font-semibold">
                    <span className="text-stone-600 dark:text-stone-300">
                      تم {stats.completedCount} من {stats.totalItems}
                    </span>
                    <span className={style.text}>{stats.completionPercent}%</span>
                  </div>
                  <div className="h-2 w-full overflow-hidden rounded-full bg-stone-100 dark:bg-stone-800">
                    <div
                      className={`h-full rounded-full transition-all duration-500 ${style.bar}`}
                      style={{ width: `${stats.completionPercent}%` }}
                    />
                  </div>
                  <div className="flex items-center justify-between text-[11px] text-stone-500 dark:text-stone-400">
                    <span>المتبقي: {formatEGP(stats.remainingEstimated)}</span>
                    <span className="inline-flex items-center gap-1 font-semibold text-stone-700 group-hover:text-amber-700 dark:text-stone-300 dark:group-hover:text-amber-400">
                      فتح القسم
                      <ArrowLeft className="h-3 w-3 transition-transform group-hover:-translate-x-0.5" />
                    </span>
                  </div>
                </div>
              </button>
            );
          })}

          {/* Add Custom Room Card */}
          <button
            type="button"
            onClick={onOpenAddRoom}
            className="flex min-h-[220px] flex-col items-center justify-center gap-3 rounded-2xl border-2 border-dashed border-stone-300 bg-stone-50/60 p-6 text-center transition hover:border-amber-400 hover:bg-amber-50/40 dark:border-stone-700 dark:bg-stone-900/40 dark:hover:border-amber-600 dark:hover:bg-stone-900"
          >
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-stone-200/80 text-stone-600 dark:bg-stone-800 dark:text-stone-300">
              <Plus className="h-6 w-6" />
            </div>
            <div>
              <div className="text-sm font-bold text-stone-800 dark:text-stone-200">
                إضافة قسم أو أوضة جديدة
              </div>
              <div className="mt-1 text-xs text-stone-500 dark:text-stone-400">
                مثل: أوضة المكتب، الدريسنج روم، حمام الضيوف...
              </div>
            </div>
          </button>
        </div>
      </section>
    </div>
  );
}
