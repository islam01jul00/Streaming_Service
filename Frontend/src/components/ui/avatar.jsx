import { Avatar as AvatarPrimitive } from "radix-ui";
import { cn } from "@/lib/utils";

export function UserAvatar({ user, className }) {
  return (
    <AvatarPrimitive.Root
      className={cn(
        "flex size-10 shrink-0 overflow-hidden rounded-full bg-primary text-primary-foreground forced-colors:border",
        className,
      )}
    >
      <AvatarPrimitive.Image
        src={user.avatarUrl || undefined}
        alt=""
        className="size-full object-cover"
      />
      <AvatarPrimitive.Fallback className="grid size-full place-items-center font-bold">
        {(user.username || user.email)?.[0]?.toUpperCase()}
      </AvatarPrimitive.Fallback>
    </AvatarPrimitive.Root>
  );
}
