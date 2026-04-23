// src/features/admin/components/NotificationBell.tsx

import { Bell } from "lucide-react";
import { Badge } from "@/components/ui/badge";

export default function NotificationBell({ count }: { count: number }) {
  return (
    <div className="relative p-2 cursor-pointer hover:bg-slate-100 rounded-full transition-colors">
      <Bell className="w-6 h-6 text-slate-600" />
      {count > 0 && (
        <Badge className="absolute -top-1 -right-1 bg-red-600 text-white w-5 h-5 flex items-center justify-center p-0 text-[10px] border-2 border-white">
          {count}
        </Badge>
      )}
    </div>
  );
}