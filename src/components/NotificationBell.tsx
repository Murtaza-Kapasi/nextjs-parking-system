"use client";

import { api } from "@/trpc/react";
import { useDispatch, useSelector } from "react-redux";
import { addNotification } from "@/app/store/slices/notificationsSlice";
import { Bell } from "lucide-react";
import { AppDispatch, RootState } from "@/app/store/store";

export default function NotificationBell() {
    const dispatch = useDispatch<AppDispatch>();
    const notifications = useSelector((state: RootState) => state.notification);

    api.notifications.onNotification.useSubscription(undefined, {
      onStarted: () => {
        console.log("🚀 Subscription started");
      },
      onData: (notif) => {
          console.log("🔔 Received notif:", notif);
          dispatch(addNotification(notif));
      },
      onError(err) {
          console.error("❌ Subscription error:", err);
      },
    });

  return (
    <div className="fixed bottom-4 right-4 z-50">
      <div className="relative">
        <Bell className="w-8 h-8 cursor-pointer" />
        {notifications.length > 0 && (
          <span className="absolute -top-1 -right-1 bg-red-600 text-white text-xs rounded-full px-1">
            {notifications.length}
          </span>
        )}
      </div>
    </div>
  );
}
