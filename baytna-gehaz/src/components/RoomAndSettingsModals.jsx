import {
  Copy,
  Download,
  FileSpreadsheet,
  Link2,
  Printer,
  RotateCcw,
  Trash2,
  Upload,
  X,
} from 'lucide-react';
import { useRef, useState } from 'react';
import {
  buildWhatsAppSummary,
  encodeStateToShareHash,
  exportToCSV,
  exportToJSON,
} from '../utils/storageAndExport';
import { RoomIcon } from './RoomIcon';
import { COLOR_STYLES, ICON_MAP } from './roomTheme';

export function RoomModal({ room, onClose, onSave, onDelete }) {
  const [form, setForm] = useState(() =>
    room
      ? {
          name: room.name || '',
          subtitle: room.subtitle || '',
          description: room.description || '',
          icon: room.icon || 'Home',
          color: room.color || 'amber',
        }
      : {
          name: '',
          subtitle: '',
          description: '',
          icon: 'Home',
          color: 'amber',
        }
  );

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!form.name.trim()) return;
    onSave({
      ...(room || {}),
      name: form.name.trim(),
      subtitle: form.subtitle.trim(),
      description: form.description.trim(),
      icon: form.icon,
      color: form.color,
    });
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-stone-950/60 p-4 backdrop-blur-xs">
      <div className="max-h-[90vh] w-full max-w-md overflow-y-auto rounded-3xl border border-stone-200 bg-white p-6 shadow-xl dark:border-stone-800 dark:bg-stone-900">
        <div className="flex items-center justify-between border-b border-stone-100 pb-4 dark:border-stone-800">
          <h3 className="text-lg font-extrabold text-stone-900 dark:text-stone-100">
            {room ? 'تعديل القسم / الغرفة' : 'إضافة قسم جديد للشقة'}
          </h3>
          <button
            type="button"
            onClick={onClose}
            className="rounded-xl p-1.5 text-stone-400 hover:bg-stone-100 dark:hover:bg-stone-800"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="mt-4 space-y-4">
          <div>
            <label className="mb-1 block text-xs font-bold text-stone-700 dark:text-stone-300">
              اسم القسم / الغرفة *
            </label>
            <input
              type="text"
              required
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              placeholder="مثال: أوضة المكتب / الدريسنج روم / حمام الضيوف"
              className="w-full rounded-xl border border-stone-200 bg-stone-50 px-3.5 py-2.5 text-sm text-stone-900 outline-none focus:border-amber-500 dark:border-stone-700 dark:bg-stone-800 dark:text-stone-100"
            />
          </div>

          <div>
            <label className="mb-1 block text-xs font-bold text-stone-700 dark:text-stone-300">
              وصف مختصر
            </label>
            <input
              type="text"
              value={form.subtitle}
              onChange={(e) => setForm({ ...form, subtitle: e.target.value })}
              placeholder="مثال: مكتب، كرسي، أرفف كتب..."
              className="w-full rounded-xl border border-stone-200 bg-stone-50 px-3.5 py-2.5 text-xs text-stone-800 outline-none focus:border-amber-500 dark:border-stone-700 dark:bg-stone-800 dark:text-stone-100"
            />
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-bold text-stone-700 dark:text-stone-300">
              الأيقونة
            </label>
            <div className="flex flex-wrap gap-2">
              {Object.keys(ICON_MAP).map((iconKey) => (
                <button
                  key={iconKey}
                  type="button"
                  onClick={() => setForm({ ...form, icon: iconKey })}
                  className={`flex h-10 w-10 items-center justify-center rounded-xl border transition ${
                    form.icon === iconKey
                      ? 'border-amber-500 bg-amber-50 text-amber-700 dark:bg-amber-950/60 dark:text-amber-300'
                      : 'border-stone-200 bg-stone-50 text-stone-600 dark:border-stone-700 dark:bg-stone-800 dark:text-stone-300'
                  }`}
                >
                  <RoomIcon name={iconKey} className="h-5 w-5" />
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-bold text-stone-700 dark:text-stone-300">
              اللون المميز
            </label>
            <div className="flex flex-wrap gap-2">
              {Object.keys(COLOR_STYLES).map((c) => (
                <button
                  key={c}
                  type="button"
                  onClick={() => setForm({ ...form, color: c })}
                  className={`h-8 w-8 rounded-full border-2 ${COLOR_STYLES[c].bar} ${
                    form.color === c ? 'ring-2 ring-stone-900 ring-offset-2 dark:ring-white' : 'border-transparent opacity-75'
                  }`}
                />
              ))}
            </div>
          </div>

          <div className="flex items-center justify-between border-t border-stone-100 pt-4 dark:border-stone-800">
            {room ? (
              <button
                type="button"
                onClick={() => onDelete(room.id)}
                className="inline-flex items-center gap-1 rounded-xl px-3 py-2 text-xs font-bold text-rose-600 hover:bg-rose-50 dark:text-rose-400 dark:hover:bg-rose-950/40"
              >
                <Trash2 className="h-4 w-4" />
                حذف القسم
              </button>
            ) : (
              <span />
            )}

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={onClose}
                className="rounded-xl border border-stone-200 px-4 py-2 text-xs font-bold text-stone-600 dark:border-stone-700 dark:text-stone-300"
              >
                إلغاء
              </button>
              <button
                type="submit"
                className="rounded-xl bg-stone-900 px-5 py-2 text-xs font-bold text-white dark:bg-amber-500 dark:text-stone-950"
              >
                {room ? 'حفظ' : 'إضافة القسم'}
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
}

export function SettingsModal({ coupleInfo, onClose, onSave, onResetDefaults }) {
  const [form, setForm] = useState(coupleInfo);
  const [confirmReset, setConfirmReset] = useState(false);

  const handleSubmit = (e) => {
    e.preventDefault();
    onSave({
      brideName: form.brideName.trim() || 'العروسة',
      groomName: form.groomName.trim() || 'العريس',
      apartmentName: form.apartmentName.trim() || 'شقتنا الجديدة',
      targetBudget: Math.max(0, Number(form.targetBudget) || 0),
    });
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-stone-950/60 p-4 backdrop-blur-xs">
      <div className="w-full max-w-md rounded-3xl border border-stone-200 bg-white p-6 shadow-xl dark:border-stone-800 dark:bg-stone-900">
        <div className="flex items-center justify-between border-b border-stone-100 pb-4 dark:border-stone-800">
          <h3 className="text-lg font-extrabold text-stone-900 dark:text-stone-100">
            إعدادات العرسان والميزانية
          </h3>
          <button
            type="button"
            onClick={onClose}
            className="rounded-xl p-1.5 text-stone-400 hover:bg-stone-100 dark:hover:bg-stone-800"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="mt-4 space-y-4">
          <div>
            <label className="mb-1 block text-xs font-bold text-stone-700 dark:text-stone-300">
              اسم الشقة / العنوان
            </label>
            <input
              type="text"
              value={form.apartmentName}
              onChange={(e) => setForm({ ...form, apartmentName: e.target.value })}
              className="w-full rounded-xl border border-stone-200 bg-stone-50 px-3.5 py-2.5 text-sm text-stone-900 outline-none focus:border-amber-500 dark:border-stone-700 dark:bg-stone-800 dark:text-stone-100"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="mb-1 block text-xs font-bold text-stone-700 dark:text-stone-300">
                اسم العروسة
              </label>
              <input
                type="text"
                value={form.brideName}
                onChange={(e) => setForm({ ...form, brideName: e.target.value })}
                className="w-full rounded-xl border border-stone-200 bg-stone-50 px-3.5 py-2.5 text-xs text-stone-900 outline-none focus:border-amber-500 dark:border-stone-700 dark:bg-stone-800 dark:text-stone-100"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-bold text-stone-700 dark:text-stone-300">
                اسم العريس
              </label>
              <input
                type="text"
                value={form.groomName}
                onChange={(e) => setForm({ ...form, groomName: e.target.value })}
                className="w-full rounded-xl border border-stone-200 bg-stone-50 px-3.5 py-2.5 text-xs text-stone-900 outline-none focus:border-amber-500 dark:border-stone-700 dark:bg-stone-800 dark:text-stone-100"
              />
            </div>
          </div>

          <div>
            <label className="mb-1 block text-xs font-bold text-stone-700 dark:text-stone-300">
              الميزانية المستهدفة للشقة بالكامل (ج.م)
            </label>
            <input
              type="number"
              min={0}
              value={form.targetBudget}
              onChange={(e) => setForm({ ...form, targetBudget: e.target.value })}
              className="w-full rounded-xl border border-stone-200 bg-stone-50 px-3.5 py-2.5 text-xs text-stone-900 outline-none focus:border-amber-500 dark:border-stone-700 dark:bg-stone-800 dark:text-stone-100"
            />
          </div>

          <div className="rounded-2xl border border-stone-200 bg-stone-50 p-3 dark:border-stone-800 dark:bg-stone-800/50">
            {!confirmReset ? (
              <button
                type="button"
                onClick={() => setConfirmReset(true)}
                className="inline-flex items-center gap-1.5 text-xs font-bold text-rose-600 hover:underline dark:text-rose-400"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                إعادة ضبط القائمة للوضع الافتراضي
              </button>
            ) : (
              <div className="space-y-2">
                <p className="text-xs font-semibold text-rose-700 dark:text-rose-300">
                  هل أنت متأكد؟ سيتم استعادة القائمة المصرية الافتراضية ومسح تعديلاتك الحالية.
                </p>
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={onResetDefaults}
                    className="rounded-lg bg-rose-600 px-3 py-1.5 text-xs font-bold text-white"
                  >
                    نعم، استعادة الافتراضي
                  </button>
                  <button
                    type="button"
                    onClick={() => setConfirmReset(false)}
                    className="rounded-lg border border-stone-300 px-3 py-1.5 text-xs font-bold text-stone-600 dark:border-stone-600 dark:text-stone-300"
                  >
                    تراجع
                  </button>
                </div>
              </div>
            )}
          </div>

          <div className="flex justify-end gap-2 border-t border-stone-100 pt-4 dark:border-stone-800">
            <button
              type="button"
              onClick={onClose}
              className="rounded-xl border border-stone-200 px-4 py-2 text-xs font-bold text-stone-600 dark:border-stone-700 dark:text-stone-300"
            >
              إلغاء
            </button>
            <button
              type="submit"
              className="rounded-xl bg-stone-900 px-5 py-2 text-xs font-bold text-white dark:bg-amber-500 dark:text-stone-950"
            >
              حفظ الإعدادات
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export function ShareExportModal({ state, onClose, onImportJSON, onShowToast }) {
  const fileInputRef = useRef(null);

  const handleCopyShareLink = async () => {
    try {
      const url = encodeStateToShareHash(state);
      await navigator.clipboard.writeText(url);
      onShowToast('تم نسخ رابط المشاركة! ابعته لشريكك لفتح نفس القائمة.');
    } catch {
      onShowToast('تعذر نسخ الرابط، يمكنك تصدير ملف النسخة الاحتياطية بدلاً من ذلك.');
    }
  };

  const handleCopyWhatsApp = async () => {
    try {
      const txt = buildWhatsAppSummary(state.rooms, state.items, state.coupleInfo, 'all');
      await navigator.clipboard.writeText(txt);
      onShowToast('تم نسخ ملخص النواقص جاهز للإرسال على واتساب!');
    } catch {
      onShowToast('تعذر النسخ التلقائي.');
    }
  };

  const handleFileChange = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (ev) => {
      try {
        const parsed = JSON.parse(ev.target.result);
        if (Array.isArray(parsed.rooms) && Array.isArray(parsed.items)) {
          onImportJSON(parsed);
          onClose();
        } else {
          onShowToast('الملف غير صالح — تأكد أنه ملف نسخة احتياطية من موقع بيتنا.');
        }
      } catch {
        onShowToast('حدث خطأ أثناء قراءة الملف.');
      }
    };
    reader.readAsText(file);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-stone-950/60 p-4 backdrop-blur-xs">
      <div className="w-full max-w-lg rounded-3xl border border-stone-200 bg-white p-6 shadow-xl dark:border-stone-800 dark:bg-stone-900">
        <div className="flex items-center justify-between border-b border-stone-100 pb-4 dark:border-stone-800">
          <h3 className="text-lg font-extrabold text-stone-900 dark:text-stone-100">
            مشاركة القائمة والتصدير والنسخ الاحتياطي
          </h3>
          <button
            type="button"
            onClick={onClose}
            className="rounded-xl p-1.5 text-stone-400 hover:bg-stone-100 dark:hover:bg-stone-800"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-2">
          <button
            type="button"
            onClick={handleCopyShareLink}
            className="flex items-start gap-3 rounded-2xl border border-amber-200 bg-amber-50/70 p-4 text-right transition hover:bg-amber-100/70 dark:border-amber-900/50 dark:bg-amber-950/30 dark:hover:bg-amber-950/50"
          >
            <Link2 className="mt-0.5 h-5 w-5 shrink-0 text-amber-700 dark:text-amber-400" />
            <div>
              <div className="text-xs font-extrabold text-stone-900 dark:text-stone-100">
                نسخ رابط المشاركة
              </div>
              <div className="mt-1 text-[11px] text-stone-600 dark:text-stone-400">
                لإرسال نسختك الحالية للعروسة أو العريس بضغطة واحدة
              </div>
            </div>
          </button>

          <button
            type="button"
            onClick={handleCopyWhatsApp}
            className="flex items-start gap-3 rounded-2xl border border-emerald-200 bg-emerald-50/70 p-4 text-right transition hover:bg-emerald-100/70 dark:border-emerald-900/50 dark:bg-emerald-950/30 dark:hover:bg-emerald-950/50"
          >
            <Copy className="mt-0.5 h-5 w-5 shrink-0 text-emerald-700 dark:text-emerald-400" />
            <div>
              <div className="text-xs font-extrabold text-stone-900 dark:text-stone-100">
                نسخ النواقص للواتساب
              </div>
              <div className="mt-1 text-[11px] text-stone-600 dark:text-stone-400">
                نص منسق بكل الغرف والحاجات اللي لسه ناقصة
              </div>
            </div>
          </button>

          <button
            type="button"
            onClick={() => {
              exportToCSV(state.rooms, state.items, state.coupleInfo);
              onShowToast('تم تنزيل ملف Excel (CSV) بنجاح!');
            }}
            className="flex items-start gap-3 rounded-2xl border border-stone-200 bg-stone-50 p-4 text-right transition hover:bg-stone-100 dark:border-stone-700 dark:bg-stone-800/70 dark:hover:bg-stone-800"
          >
            <FileSpreadsheet className="mt-0.5 h-5 w-5 shrink-0 text-emerald-600 dark:text-emerald-400" />
            <div>
              <div className="text-xs font-extrabold text-stone-900 dark:text-stone-100">
                تصدير ملف Excel
              </div>
              <div className="mt-1 text-[11px] text-stone-600 dark:text-stone-400">
                جدول شامل بكل الأسعار والكميات متوافق مع Excel
              </div>
            </div>
          </button>

          <button
            type="button"
            onClick={() => {
              onClose();
              setTimeout(() => window.print(), 150);
            }}
            className="flex items-start gap-3 rounded-2xl border border-stone-200 bg-stone-50 p-4 text-right transition hover:bg-stone-100 dark:border-stone-700 dark:bg-stone-800/70 dark:hover:bg-stone-800"
          >
            <Printer className="mt-0.5 h-5 w-5 shrink-0 text-sky-600 dark:text-sky-400" />
            <div>
              <div className="text-xs font-extrabold text-stone-900 dark:text-stone-100">
                طباعة أو حفظ PDF
              </div>
              <div className="mt-1 text-[11px] text-stone-600 dark:text-stone-400">
                تنسيق نظيف جاهز للطباعة أو الحفظ كملف PDF
              </div>
            </div>
          </button>

          <button
            type="button"
            onClick={() => {
              exportToJSON(state);
              onShowToast('تم حفظ النسخة الاحتياطية (JSON)!');
            }}
            className="flex items-start gap-3 rounded-2xl border border-stone-200 bg-stone-50 p-4 text-right transition hover:bg-stone-100 dark:border-stone-700 dark:bg-stone-800/70 dark:hover:bg-stone-800"
          >
            <Download className="mt-0.5 h-5 w-5 shrink-0 text-violet-600 dark:text-violet-400" />
            <div>
              <div className="text-xs font-extrabold text-stone-900 dark:text-stone-100">
                تصدير نسخة احتياطية
              </div>
              <div className="mt-1 text-[11px] text-stone-600 dark:text-stone-400">
                حفظ ملف JSON لاستعادته على أي جهاز آخر
              </div>
            </div>
          </button>

          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="flex items-start gap-3 rounded-2xl border border-stone-200 bg-stone-50 p-4 text-right transition hover:bg-stone-100 dark:border-stone-700 dark:bg-stone-800/70 dark:hover:bg-stone-800"
          >
            <Upload className="mt-0.5 h-5 w-5 shrink-0 text-orange-600 dark:text-orange-400" />
            <div>
              <div className="text-xs font-extrabold text-stone-900 dark:text-stone-100">
                استيراد نسخة احتياطية
              </div>
              <div className="mt-1 text-[11px] text-stone-600 dark:text-stone-400">
                رفع ملف JSON سابق لاستعادة قائمتكم
              </div>
            </div>
          </button>
          <input
            ref={fileInputRef}
            type="file"
            accept=".json,application/json"
            onChange={handleFileChange}
            className="hidden"
          />
        </div>
      </div>
    </div>
  );
}
