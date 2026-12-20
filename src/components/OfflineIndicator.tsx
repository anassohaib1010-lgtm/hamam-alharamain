import { WifiOff } from 'lucide-react';
import { useOnlineStatus } from '../hooks/useOnlineStatus';

export function OfflineIndicator() {
  const isOnline = useOnlineStatus();

  if (isOnline) return null;

  return (
    <div className="relative z-40 mx-4 mt-1 mb-1 rounded-xl border border-[#cfb066]/45 bg-[#2e240f]/95 px-3 py-1.5 flex items-center justify-center gap-2 text-[11.5px] font-semibold text-[#f3dfb0]">
      <WifiOff className="w-3.5 h-3.5 shrink-0" />
      <span>لا يوجد اتصال بالإنترنت — يتم عرض البيانات المحفوظة</span>
    </div>
  );
}
