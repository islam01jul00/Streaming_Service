import { DropdownMenu } from "radix-ui";
import { cn } from "@/lib/utils";

export const Menu = DropdownMenu.Root;
export const MenuTrigger = DropdownMenu.Trigger;

export function MenuContent({ children }) {
  return (
    <DropdownMenu.Portal>
      <DropdownMenu.Content
        align="end"
        sideOffset={8}
        className="z-50 max-w-[min(22rem,calc(100vw-2rem))] min-w-60 wrap-anywhere rounded-xl border bg-popover p-1.5 shadow-[0_16px_40px_-12px_rgb(33_26_43/0.35)] data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=open]:animate-in data-[state=open]:fade-in-0"
      >
        {children}
      </DropdownMenu.Content>
    </DropdownMenu.Portal>
  );
}

export function MenuItem({ className, ...props }) {
  return (
    <DropdownMenu.Item
      className={cn(
        "flex min-h-11 cursor-pointer items-center gap-3 rounded-md px-3 outline-none data-highlighted:bg-tint data-highlighted:text-primary [&_svg]:size-5",
        className,
      )}
      {...props}
    />
  );
}

export function MenuLabel(props) {
  return <DropdownMenu.Label className="px-3 py-2" {...props} />;
}

export function MenuSeparator() {
  return <DropdownMenu.Separator className="my-1.5 h-px bg-border" />;
}
