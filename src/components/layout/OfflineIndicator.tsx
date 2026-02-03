import { useState, useEffect } from "react";
import { Wifi, WifiOff, CloudOff, RefreshCw, AlertCircle } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { offlineCache, syncWorker } from "@/stores/offline-store";
import { toast } from "sonner";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";

export function OfflineIndicator() {
  const [isOnline, setIsOnline] = useState(navigator.onLine);
  const [pendingCount, setPendingCount] = useState(0);
  const [isSyncing, setIsSyncing] = useState(false);
  const [lastSync, setLastSync] = useState<string | null>(null);

  useEffect(() => {
    const handleOnline = () => setIsOnline(true);
    const handleOffline = () => setIsOnline(false);

    window.addEventListener("online", handleOnline);
    window.addEventListener("offline", handleOffline);

    // Check pending orders count
    const checkPending = async () => {
      const orders = await offlineCache.getUnsyncedOrders();
      setPendingCount(orders.length);
      const syncTime = await offlineCache.getLastSyncTime();
      setLastSync(syncTime);
    };

    checkPending();
    const interval = setInterval(checkPending, 5000);

    return () => {
      window.removeEventListener("online", handleOnline);
      window.removeEventListener("offline", handleOffline);
      clearInterval(interval);
    };
  }, []);

  const handleManualSync = async () => {
    if (!isOnline) {
      toast.error("Cannot sync - you are offline");
      return;
    }

    setIsSyncing(true);
    try {
      await offlineCache.syncAll();
      await syncWorker.syncOfflineOrders();
      const orders = await offlineCache.getUnsyncedOrders();
      setPendingCount(orders.length);
      toast.success("Sync complete!");
    } catch (err) {
      toast.error("Sync failed");
    } finally {
      setIsSyncing(false);
    }
  };

  const formatLastSync = () => {
    if (!lastSync) return "Never";
    const diff = Date.now() - new Date(lastSync).getTime();
    const minutes = Math.floor(diff / 60000);
    if (minutes < 1) return "Just now";
    if (minutes < 60) return `${minutes}m ago`;
    const hours = Math.floor(minutes / 60);
    if (hours < 24) return `${hours}h ago`;
    return new Date(lastSync).toLocaleDateString();
  };

  return (
    <TooltipProvider>
      <div className="flex items-center gap-2">
        {/* Connection Status */}
        <Tooltip>
          <TooltipTrigger asChild>
            <Badge
              variant="outline"
              className={
                isOnline
                  ? "h-7 px-3 border-green-200 dark:border-green-500/40 text-green-600 dark:text-green-400 bg-green-50 dark:bg-green-500/10"
                  : "h-7 px-3 border-orange-200 dark:border-orange-500/40 text-orange-600 dark:text-orange-400 bg-orange-50 dark:bg-orange-500/10"
              }
            >
              {isOnline ? (
                <>
                  <Wifi className="w-3 h-3 mr-1.5" />
                  Online
                </>
              ) : (
                <>
                  <WifiOff className="w-3 h-3 mr-1.5" />
                  Offline
                </>
              )}
            </Badge>
          </TooltipTrigger>
          <TooltipContent>
            <p>Last synced: {formatLastSync()}</p>
          </TooltipContent>
        </Tooltip>

        {/* Pending Orders Badge */}
        {pendingCount > 0 && (
          <Tooltip>
            <TooltipTrigger asChild>
              <Badge
                variant="outline"
                className="h-7 px-3 border-yellow-200 dark:border-yellow-500/40 text-yellow-600 dark:text-yellow-400 bg-yellow-50 dark:bg-yellow-500/10"
              >
                <CloudOff className="w-3 h-3 mr-1.5" />
                {pendingCount} pending
              </Badge>
            </TooltipTrigger>
            <TooltipContent>
              <p>
                {pendingCount} order{pendingCount > 1 ? "s" : ""} waiting to
                sync
              </p>
            </TooltipContent>
          </Tooltip>
        )}

        {/* Manual Sync Button */}
        {isOnline && (
          <Tooltip>
            <TooltipTrigger asChild>
              <Button
                variant="ghost"
                size="icon"
                className="w-8 h-8"
                onClick={handleManualSync}
                disabled={isSyncing}
              >
                <RefreshCw
                  className={`w-4 h-4 ${isSyncing ? "animate-spin" : ""}`}
                />
              </Button>
            </TooltipTrigger>
            <TooltipContent>
              <p>Sync now</p>
            </TooltipContent>
          </Tooltip>
        )}
      </div>
    </TooltipProvider>
  );
}

// Offline banner for prominent display
export function OfflineBanner() {
  const [isOnline, setIsOnline] = useState(navigator.onLine);

  useEffect(() => {
    const handleOnline = () => setIsOnline(true);
    const handleOffline = () => setIsOnline(false);

    window.addEventListener("online", handleOnline);
    window.addEventListener("offline", handleOffline);

    return () => {
      window.removeEventListener("online", handleOnline);
      window.removeEventListener("offline", handleOffline);
    };
  }, []);

  if (isOnline) return null;

  return (
    <div className="fixed top-0 left-0 right-0 z-[100] bg-orange-500 text-white py-2 px-4 flex items-center justify-center gap-2 text-sm font-medium">
      <WifiOff className="w-4 h-4" />
      You are offline. Changes will be saved locally and synced when you're back
      online.
    </div>
  );
}

// Sync conflicts indicator
export function SyncConflictsIndicator() {
  const [conflictCount, setConflictCount] = useState(0);

  useEffect(() => {
    const checkConflicts = async () => {
      const conflicts = await offlineCache.getUnresolvedConflicts();
      setConflictCount(conflicts.length);
    };

    checkConflicts();
    const interval = setInterval(checkConflicts, 10000);
    return () => clearInterval(interval);
  }, []);

  if (conflictCount === 0) return null;

  return (
    <TooltipProvider>
      <Tooltip>
        <TooltipTrigger asChild>
          <Badge
            variant="outline"
            className="h-7 px-3 border-red-200 dark:border-red-500/40 text-red-600 dark:text-red-400 bg-red-50 dark:bg-red-500/10 cursor-pointer"
          >
            <AlertCircle className="w-3 h-3 mr-1.5" />
            {conflictCount} conflict{conflictCount > 1 ? "s" : ""}
          </Badge>
        </TooltipTrigger>
        <TooltipContent>
          <p>Click to resolve sync conflicts</p>
        </TooltipContent>
      </Tooltip>
    </TooltipProvider>
  );
}
