import {
  CheckCircle2,
  Home,
  LayoutGrid,
  ListChecks,
  Moon,
  Plus,
  Settings,
  Share2,
  Sun,
} from 'lucide-react';
import { useEffect, useState } from 'react';
import { DashboardOverview } from './components/DashboardOverview';
import { ItemModal } from './components/ItemModal';
import {
  RoomModal,
  SettingsModal,
  ShareExportModal,
} from './components/RoomAndSettingsModals';
import { RoomWorkspace } from './components/RoomWorkspace';
import {
  computeStats,
  decodeStateFromShareHash,
  formatEGP,
  getDefaultState,
  loadSavedState,
  saveState,
} from './utils/storageAndExport';

export default function App() {
  const [state, setState] = useState(() => loadSavedState());
  const [activeView, setActiveView] = useState('dashboard'); // 'dashboard' | 'room'
  const [selectedRoomId, setSelectedRoomId] = useState('kitchen'); // room.id or 'all'
  const [roomInitialFilter, setRoomInitialFilter] = useState('all');

  // Modals
  const [itemModalState, setItemModalState] = useState({
    open: false,
    item: null,
    defaultRoomId: 'kitchen',
  });
  const [roomModalState, setRoomModalState] = useState({ open: false, room: null });
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [shareOpen, setShareOpen] = useState(false);

  // Incoming shared link payload
  const [pendingShareData, setPendingShareData] = useState(() =>
    decodeStateFromShareHash(window.location.hash)
  );

  // Toast message
  const [toast, setToast] = useState(null);

  const showToast = (message) => {
    setToast(message);
  };

  useEffect(() => {
    if (!toast) return;
    const timer = setTimeout(() => setToast(null), 3500);
    return () => clearTimeout(timer);
  }, [toast]);

  // Persist state in localStorage
  useEffect(() => {
    saveState(state);
  }, [state]);

  // Apply dark mode class to <html>
  useEffect(() => {
    document.documentElement.classList.toggle('dark', Boolean(state.darkMode));
  }, [state.darkMode]);

  const handleOpenRoom = (roomId, initialFilter = 'all') => {
    setSelectedRoomId(roomId);
    setRoomInitialFilter(initialFilter);
    setActiveView('room');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSaveItem = (savedItem) => {
    setState((prev) => {
      const exists = prev.items.some((it) => it.id === savedItem.id);
      const nextItems = exists
        ? prev.items.map((it) => (it.id === savedItem.id ? savedItem : it))
        : [{ ...savedItem, id: `custom-${Date.now()}` }, ...prev.items];
      return { ...prev, items: nextItems };
    });
    setItemModalState({ open: false, item: null, defaultRoomId: 'kitchen' });
    showToast(savedItem.id ? 'تم حفظ تعديلات العنصر' : 'تمت إضافة العنصر بنجاح');
  };

  const handleDeleteItem = (itemId) => {
    setState((prev) => ({
      ...prev,
      items: prev.items.filter((it) => it.id !== itemId),
    }));
    showToast('تم حذف العنصر من القائمة');
  };

  const handleToggleItemDone = (itemId) => {
    setState((prev) => ({
      ...prev,
      items: prev.items.map((it) => {
        if (it.id !== itemId) return it;
        const req = Math.max(1, Number(it.requiredQty) || 1);
        const pur = Math.max(0, Number(it.purchasedQty) || 0);
        const nextPur = pur >= req ? 0 : req;
        return { ...it, purchasedQty: nextPur };
      }),
    }));
  };

  const handleUpdateItemQty = (itemId, nextPurchasedQty) => {
    setState((prev) => ({
      ...prev,
      items: prev.items.map((it) =>
        it.id === itemId ? { ...it, purchasedQty: Math.max(0, nextPurchasedQty) } : it
      ),
    }));
  };

  const handleSaveRoom = (savedRoom) => {
    setState((prev) => {
      const exists = prev.rooms.some((r) => r.id === savedRoom.id);
      if (exists) {
        return {
          ...prev,
          rooms: prev.rooms.map((r) => (r.id === savedRoom.id ? savedRoom : r)),
        };
      }
      const newRoom = { ...savedRoom, id: `room-${Date.now()}` };
      return { ...prev, rooms: [...prev.rooms, newRoom] };
    });
    setRoomModalState({ open: false, room: null });
    showToast(savedRoom.id ? 'تم تحديث بيانات القسم' : 'تمت إضافة القسم الجديد للشقة');
  };

  const handleDeleteRoom = (roomId) => {
    setState((prev) => ({
      ...prev,
      rooms: prev.rooms.filter((r) => r.id !== roomId),
      items: prev.items.filter((it) => it.roomId !== roomId),
    }));
    setRoomModalState({ open: false, room: null });
    setActiveView('dashboard');
    showToast('تم حذف القسم وعناصره');
  };

  const handleApplySharedLink = () => {
    if (!pendingShareData) return;
    setState((prev) => ({
      ...prev,
      rooms: pendingShareData.rooms,
      items: pendingShareData.items,
      coupleInfo: pendingShareData.coupleInfo || prev.coupleInfo,
    }));
    setPendingShareData(null);
    window.history.replaceState(null, '', window.location.pathname);
    showToast('تم تحميل القائمة المشتركة بنجاح!');
  };

  const handleDismissSharedLink = () => {
    setPendingShareData(null);
    window.history.replaceState(null, '', window.location.pathname);
  };

  const handleResetDefaults = () => {
    const fresh = getDefaultState();
    setState((prev) => ({ ...fresh, darkMode: prev.darkMode }));
    setSettingsOpen(false);
    setActiveView('dashboard');
    showToast('تمت استعادة قائمة الجهاز المصري الافتراضية');
  };

  const activeRoom =
    selectedRoomId === 'all'
      ? null
      : state.rooms.find((r) => r.id === selectedRoomId) || null;

  const globalStats = computeStats(state.items);

  return (
    <div className="min-h-screen bg-[#FAF7F2] text-stone-800 transition-colors dark:bg-stone-950 dark:text-stone-100">
      {/* Top Navbar */}
      <header className="no-print sticky top-0 z-30 border-b border-amber-200/60 bg-white/85 backdrop-blur-md dark:border-stone-800 dark:bg-stone-950/85">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3 px-4 py-3 sm:px-6">
          {/* Logo */}
          <button
            type="button"
            onClick={() => setActiveView('dashboard')}
            className="flex items-center gap-3 text-right"
          >
            <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-gradient-to-br from-amber-500 to-rose-500 text-white shadow-sm">
              <Home className="h-5 w-5" />
            </div>
            <div>
              <h1 className="text-base font-extrabold leading-tight text-stone-900 dark:text-stone-50 sm:text-lg">
                بيتنا
              </h1>
              <p className="text-[11px] font-medium text-stone-500 dark:text-stone-400">
                دليل جهاز العروسة والعريس المصري
              </p>
            </div>
          </button>

          {/* Center Nav Switch */}
          <nav className="flex items-center gap-1 rounded-2xl border border-stone-200/80 bg-stone-100/80 p-1 dark:border-stone-800 dark:bg-stone-900">
            <button
              type="button"
              onClick={() => setActiveView('dashboard')}
              className={`inline-flex items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-bold transition ${
                activeView === 'dashboard'
                  ? 'bg-white text-stone-900 shadow-xs dark:bg-stone-800 dark:text-stone-100'
                  : 'text-stone-600 hover:text-stone-900 dark:text-stone-400 dark:hover:text-stone-100'
              }`}
            >
              <LayoutGrid className="h-3.5 w-3.5" />
              أقسام الشقة
            </button>
            <button
              type="button"
              onClick={() => handleOpenRoom('all', 'all')}
              className={`inline-flex items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-bold transition ${
                activeView === 'room' && selectedRoomId === 'all'
                  ? 'bg-white text-stone-900 shadow-xs dark:bg-stone-800 dark:text-stone-100'
                  : 'text-stone-600 hover:text-stone-900 dark:text-stone-400 dark:hover:text-stone-100'
              }`}
            >
              <ListChecks className="h-3.5 w-3.5" />
              القائمة الشاملة
            </button>
          </nav>

          {/* Right Actions */}
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() =>
                setItemModalState({
                  open: true,
                  item: null,
                  defaultRoomId:
                    activeView === 'room' && selectedRoomId !== 'all'
                      ? selectedRoomId
                      : state.rooms[0]?.id || 'kitchen',
                })
              }
              className="inline-flex items-center gap-1.5 rounded-xl bg-stone-900 px-3 py-2 text-xs font-bold text-white shadow-xs transition hover:bg-stone-800 dark:bg-amber-500 dark:text-stone-950 dark:hover:bg-amber-400"
            >
              <Plus className="h-4 w-4" />
              <span className="hidden sm:inline">إضافة عنصر</span>
            </button>

            <button
              type="button"
              onClick={() => setShareOpen(true)}
              className="inline-flex items-center gap-1.5 rounded-xl border border-stone-200 bg-white px-3 py-2 text-xs font-bold text-stone-700 transition hover:bg-stone-50 dark:border-stone-800 dark:bg-stone-900 dark:text-stone-200 dark:hover:bg-stone-800"
              title="مشاركة وتصدير"
            >
              <Share2 className="h-4 w-4" />
              <span className="hidden md:inline">مشاركة وتصدير</span>
            </button>

            <button
              type="button"
              onClick={() => setSettingsOpen(true)}
              className="rounded-xl border border-stone-200 bg-white p-2 text-stone-600 transition hover:bg-stone-50 dark:border-stone-800 dark:bg-stone-900 dark:text-stone-300 dark:hover:bg-stone-800"
              title="الإعدادات"
            >
              <Settings className="h-4 w-4" />
            </button>

            <button
              type="button"
              onClick={() => setState((prev) => ({ ...prev, darkMode: !prev.darkMode }))}
              className="rounded-xl border border-stone-200 bg-white p-2 text-stone-600 transition hover:bg-stone-50 dark:border-stone-800 dark:bg-stone-900 dark:text-amber-400 dark:hover:bg-stone-800"
              title={state.darkMode ? 'الوضع النهاري' : 'الوضع الليلي'}
            >
              {state.darkMode ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
            </button>
          </div>
        </div>
      </header>

      {/* Print-only Header */}
      <div className="print-only mb-6 hidden border-b border-stone-300 pb-4">
        <h1 className="text-2xl font-extrabold">
          قائمة جهاز {state.coupleInfo.brideName} و {state.coupleInfo.groomName} —{' '}
          {state.coupleInfo.apartmentName}
        </h1>
        <p className="mt-1 text-sm text-stone-600">
          نسبة الإنجاز: {globalStats.completionPercent}% ({globalStats.completedCount} من{' '}
          {globalStats.totalItems}) | الإجمالي المتوقع: {formatEGP(globalStats.totalEstimated)} |
          المصروف الفعلي: {formatEGP(globalStats.totalActual)}
        </p>
      </div>

      {/* Main Content */}
      <main className="print-full mx-auto max-w-7xl px-4 py-6 sm:px-6 sm:py-8">
        {/* Shared Link Banner */}
        {pendingShareData && (
          <div className="no-print mb-6 flex flex-col items-start justify-between gap-3 rounded-2xl border border-amber-300 bg-amber-50 p-4 dark:border-amber-800 dark:bg-amber-950/40 sm:flex-row sm:items-center">
            <div>
              <p className="text-sm font-extrabold text-amber-900 dark:text-amber-200">
                وصلك رابط قائمة جهاز مشتركة!
              </p>
              <p className="text-xs text-amber-800 dark:text-amber-300">
                يمكنك تحميل القائمة المشتركة مكان القائمة الحالية على جهازك أو تجاهلها.
              </p>
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={handleApplySharedLink}
                className="rounded-xl bg-amber-600 px-4 py-2 text-xs font-bold text-white hover:bg-amber-700"
              >
                اعتماد القائمة المشتركة
              </button>
              <button
                type="button"
                onClick={handleDismissSharedLink}
                className="rounded-xl border border-amber-300 px-3 py-2 text-xs font-bold text-amber-800 dark:border-amber-700 dark:text-amber-300"
              >
                تجاهل
              </button>
            </div>
          </div>
        )}

        {activeView === 'dashboard' ? (
          <DashboardOverview
            rooms={state.rooms}
            items={state.items}
            coupleInfo={state.coupleInfo}
            onSelectRoom={(roomId) => handleOpenRoom(roomId, 'all')}
            onOpenAddRoom={() => setRoomModalState({ open: true, room: null })}
            onOpenSettings={() => setSettingsOpen(true)}
            onShowAllMissing={() => handleOpenRoom('all', 'missing_all')}
          />
        ) : (
          <RoomWorkspace
            key={`${selectedRoomId}-${roomInitialFilter}`}
            room={activeRoom}
            rooms={state.rooms}
            items={state.items}
            coupleInfo={state.coupleInfo}
            initialStatusFilter={roomInitialFilter}
            onBackToDashboard={() => setActiveView('dashboard')}
            onSelectRoom={(id) => handleOpenRoom(id, 'all')}
            onAddItem={(roomId) =>
              setItemModalState({
                open: true,
                item: null,
                defaultRoomId: roomId || state.rooms[0]?.id || 'kitchen',
              })
            }
            onEditItem={(item) =>
              setItemModalState({ open: true, item, defaultRoomId: item.roomId })
            }
            onDeleteItem={handleDeleteItem}
            onUpdateItemQty={handleUpdateItemQty}
            onToggleItemDone={handleToggleItemDone}
            onEditRoom={(r) => setRoomModalState({ open: true, room: r })}
            onShowToast={showToast}
          />
        )}
      </main>

      {/* Modals */}
      {itemModalState.open && (
        <ItemModal
          key={itemModalState.item?.id || `new-${itemModalState.defaultRoomId}`}
          item={itemModalState.item}
          defaultRoomId={itemModalState.defaultRoomId}
          rooms={state.rooms}
          coupleInfo={state.coupleInfo}
          onClose={() => setItemModalState({ open: false, item: null, defaultRoomId: 'kitchen' })}
          onSave={handleSaveItem}
        />
      )}

      {roomModalState.open && (
        <RoomModal
          key={roomModalState.room?.id || 'new-room'}
          room={roomModalState.room}
          onClose={() => setRoomModalState({ open: false, room: null })}
          onSave={handleSaveRoom}
          onDelete={handleDeleteRoom}
        />
      )}

      {settingsOpen && (
        <SettingsModal
          coupleInfo={state.coupleInfo}
          onClose={() => setSettingsOpen(false)}
          onSave={(coupleInfo) => {
            setState((prev) => ({ ...prev, coupleInfo }));
            setSettingsOpen(false);
            showToast('تم حفظ الإعدادات');
          }}
          onResetDefaults={handleResetDefaults}
        />
      )}

      {shareOpen && (
        <ShareExportModal
          state={state}
          onClose={() => setShareOpen(false)}
          onImportJSON={(parsed) => {
            setState((prev) => ({
              ...prev,
              rooms: parsed.rooms,
              items: parsed.items,
              coupleInfo: parsed.coupleInfo || prev.coupleInfo,
            }));
            showToast('تم استيراد النسخة الاحتياطية بنجاح!');
          }}
          onShowToast={showToast}
        />
      )}

      {/* Toast Notification */}
      {toast && (
        <div className="no-print fixed bottom-5 left-5 z-50 flex items-center gap-2 rounded-2xl bg-stone-900 px-4 py-3 text-xs font-bold text-white shadow-lg dark:bg-amber-500 dark:text-stone-950">
          <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-400 dark:text-stone-950" />
          <span>{toast}</span>
        </div>
      )}
    </div>
  );
}
