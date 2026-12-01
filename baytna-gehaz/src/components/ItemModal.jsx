import { X } from 'lucide-react';
import { useState } from 'react';

export function ItemModal({ item, defaultRoomId, rooms, coupleInfo, onClose, onSave }) {
  const [form, setForm] = useState(() =>
    item
      ? {
          name: item.name || '',
          roomId: item.roomId || defaultRoomId || rooms[0]?.id || 'kitchen',
          category: item.category || '',
          owner: item.owner || 'shared',
          priority: item.priority || 'essential',
          requiredQty: item.requiredQty ?? 1,
          purchasedQty: item.purchasedQty ?? 0,
          estimatedPrice: item.estimatedPrice ?? '',
          actualPrice: item.actualPrice ?? '',
          notes: item.notes || '',
          link: item.link || '',
          image: item.image || '',
        }
      : {
          name: '',
          roomId: defaultRoomId || rooms[0]?.id || 'kitchen',
          category: '',
          owner: 'shared',
          priority: 'essential',
          requiredQty: 1,
          purchasedQty: 0,
          estimatedPrice: '',
          actualPrice: '',
          notes: '',
          link: '',
          image: '',
        }
  );

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!form.name.trim()) return;
    onSave({
      ...(item || {}),
      name: form.name.trim(),
      roomId: form.roomId,
      category: form.category.trim(),
      owner: form.owner,
      priority: form.priority,
      requiredQty: Math.max(1, Number(form.requiredQty) || 1),
      purchasedQty: Math.max(0, Number(form.purchasedQty) || 0),
      estimatedPrice: Math.max(0, Number(form.estimatedPrice) || 0),
      actualPrice: Math.max(0, Number(form.actualPrice) || 0),
      notes: form.notes.trim(),
      link: form.link.trim(),
      image: form.image.trim(),
    });
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-stone-950/60 p-4 backdrop-blur-xs">
      <div className="max-h-[92vh] w-full max-w-xl overflow-y-auto rounded-3xl border border-stone-200 bg-white p-6 shadow-xl dark:border-stone-800 dark:bg-stone-900">
        <div className="flex items-center justify-between border-b border-stone-100 pb-4 dark:border-stone-800">
          <h3 className="text-lg font-extrabold text-stone-900 dark:text-stone-100">
            {item ? 'تعديل العنصر' : 'إضافة عنصر جديد للجهاز'}
          </h3>
          <button
            type="button"
            onClick={onClose}
            className="rounded-xl p-1.5 text-stone-400 hover:bg-stone-100 hover:text-stone-700 dark:hover:bg-stone-800"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="mt-4 space-y-4">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="sm:col-span-2">
              <label className="mb-1 block text-xs font-bold text-stone-700 dark:text-stone-300">
                اسم الغرض / الجهاز *
              </label>
              <input
                type="text"
                required
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                placeholder="مثال: طقم حلل جرانيت / غسالة أطباق..."
                className="w-full rounded-xl border border-stone-200 bg-stone-50 px-3.5 py-2.5 text-sm text-stone-900 outline-none focus:border-amber-500 focus:bg-white dark:border-stone-700 dark:bg-stone-800 dark:text-stone-100"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-bold text-stone-700 dark:text-stone-300">
                القسم / الغرفة
              </label>
              <select
                value={form.roomId}
                onChange={(e) => setForm({ ...form, roomId: e.target.value })}
                className="w-full rounded-xl border border-stone-200 bg-stone-50 px-3 py-2.5 text-xs font-semibold text-stone-800 outline-none focus:border-amber-500 dark:border-stone-700 dark:bg-stone-800 dark:text-stone-100"
              >
                {rooms.map((r) => (
                  <option key={r.id} value={r.id}>
                    {r.name}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="mb-1 block text-xs font-bold text-stone-700 dark:text-stone-300">
                التصنيف الفرعي
              </label>
              <input
                type="text"
                value={form.category}
                onChange={(e) => setForm({ ...form, category: e.target.value })}
                placeholder="مثال: أثاث / مفروشات / رفايع..."
                className="w-full rounded-xl border border-stone-200 bg-stone-50 px-3 py-2.5 text-xs text-stone-800 outline-none focus:border-amber-500 dark:border-stone-700 dark:bg-stone-800 dark:text-stone-100"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-bold text-stone-700 dark:text-stone-300">
                المسؤولية
              </label>
              <select
                value={form.owner}
                onChange={(e) => setForm({ ...form, owner: e.target.value })}
                className="w-full rounded-xl border border-stone-200 bg-stone-50 px-3 py-2.5 text-xs font-semibold text-stone-800 outline-none focus:border-amber-500 dark:border-stone-700 dark:bg-stone-800 dark:text-stone-100"
              >
                <option value="bride">على {coupleInfo?.brideName || 'العروسة'}</option>
                <option value="groom">على {coupleInfo?.groomName || 'العريس'}</option>
                <option value="shared">مشترك</option>
              </select>
            </div>

            <div>
              <label className="mb-1 block text-xs font-bold text-stone-700 dark:text-stone-300">
                الأولوية
              </label>
              <select
                value={form.priority}
                onChange={(e) => setForm({ ...form, priority: e.target.value })}
                className="w-full rounded-xl border border-stone-200 bg-stone-50 px-3 py-2.5 text-xs font-semibold text-stone-800 outline-none focus:border-amber-500 dark:border-stone-700 dark:bg-stone-800 dark:text-stone-100"
              >
                <option value="essential">أساسي جداً</option>
                <option value="important">مهم</option>
                <option value="luxury">كماليات</option>
              </select>
            </div>

            <div>
              <label className="mb-1 block text-xs font-bold text-stone-700 dark:text-stone-300">
                الكمية المطلوبة
              </label>
              <input
                type="number"
                min={1}
                value={form.requiredQty}
                onChange={(e) => setForm({ ...form, requiredQty: e.target.value })}
                className="w-full rounded-xl border border-stone-200 bg-stone-50 px-3 py-2.5 text-xs text-stone-800 outline-none focus:border-amber-500 dark:border-stone-700 dark:bg-stone-800 dark:text-stone-100"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-bold text-stone-700 dark:text-stone-300">
                الكمية المشتراة حتى الآن
              </label>
              <input
                type="number"
                min={0}
                value={form.purchasedQty}
                onChange={(e) => setForm({ ...form, purchasedQty: e.target.value })}
                className="w-full rounded-xl border border-stone-200 bg-stone-50 px-3 py-2.5 text-xs text-stone-800 outline-none focus:border-amber-500 dark:border-stone-700 dark:bg-stone-800 dark:text-stone-100"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-bold text-stone-700 dark:text-stone-300">
                السعر المتوقع (ج.م)
              </label>
              <input
                type="number"
                min={0}
                value={form.estimatedPrice}
                onChange={(e) => setForm({ ...form, estimatedPrice: e.target.value })}
                placeholder="0"
                className="w-full rounded-xl border border-stone-200 bg-stone-50 px-3 py-2.5 text-xs text-stone-800 outline-none focus:border-amber-500 dark:border-stone-700 dark:bg-stone-800 dark:text-stone-100"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-bold text-stone-700 dark:text-stone-300">
                السعر الفعلي المدفوع (ج.م)
              </label>
              <input
                type="number"
                min={0}
                value={form.actualPrice}
                onChange={(e) => setForm({ ...form, actualPrice: e.target.value })}
                placeholder="0"
                className="w-full rounded-xl border border-stone-200 bg-stone-50 px-3 py-2.5 text-xs text-stone-800 outline-none focus:border-amber-500 dark:border-stone-700 dark:bg-stone-800 dark:text-stone-100"
              />
            </div>

            <div className="sm:col-span-2">
              <label className="mb-1 block text-xs font-bold text-stone-700 dark:text-stone-300">
                ملاحظات أو مواصفات
              </label>
              <textarea
                rows={2}
                value={form.notes}
                onChange={(e) => setForm({ ...form, notes: e.target.value })}
                placeholder="مثال: اللون المطلوب، المقاس بالسنتيمتر، اسم المحل أو الماركة..."
                className="w-full rounded-xl border border-stone-200 bg-stone-50 px-3.5 py-2.5 text-xs text-stone-800 outline-none focus:border-amber-500 dark:border-stone-700 dark:bg-stone-800 dark:text-stone-100"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-bold text-stone-700 dark:text-stone-300">
                رابط المنتج (اختياري)
              </label>
              <input
                type="url"
                value={form.link}
                onChange={(e) => setForm({ ...form, link: e.target.value })}
                placeholder="https://..."
                dir="ltr"
                className="w-full rounded-xl border border-stone-200 bg-stone-50 px-3 py-2.5 text-xs text-stone-800 outline-none focus:border-amber-500 dark:border-stone-700 dark:bg-stone-800 dark:text-stone-100"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-bold text-stone-700 dark:text-stone-300">
                رابط صورة المنتج (اختياري)
              </label>
              <input
                type="url"
                value={form.image}
                onChange={(e) => setForm({ ...form, image: e.target.value })}
                placeholder="https://..."
                dir="ltr"
                className="w-full rounded-xl border border-stone-200 bg-stone-50 px-3 py-2.5 text-xs text-stone-800 outline-none focus:border-amber-500 dark:border-stone-700 dark:bg-stone-800 dark:text-stone-100"
              />
            </div>
          </div>

          <div className="flex items-center justify-end gap-2 border-t border-stone-100 pt-4 dark:border-stone-800">
            <button
              type="button"
              onClick={onClose}
              className="rounded-xl border border-stone-200 px-4 py-2 text-xs font-bold text-stone-600 hover:bg-stone-50 dark:border-stone-700 dark:text-stone-300 dark:hover:bg-stone-800"
            >
              إلغاء
            </button>
            <button
              type="submit"
              className="rounded-xl bg-stone-900 px-5 py-2 text-xs font-bold text-white hover:bg-stone-800 dark:bg-amber-500 dark:text-stone-950 dark:hover:bg-amber-400"
            >
              {item ? 'حفظ التعديلات' : 'إضافة للقائمة'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
