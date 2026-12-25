import { useSyncExternalStore } from "react";
import { getSocket } from "@/lib/socket";

const subscribe = (onChange) => {
  const socket = getSocket();
  socket.on("connect", onChange);
  socket.on("disconnect", onChange);

  return () => {
    socket.off("connect", onChange);
    socket.off("disconnect", onChange);
  };
};

export function useSocketConnection() {
  return useSyncExternalStore(subscribe, () => getSocket().connected);
}
