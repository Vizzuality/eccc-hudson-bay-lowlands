import type { FC, PropsWithChildren } from "react";

const TooltipRow: FC<PropsWithChildren<{ title: string }>> = ({
  title,
  children,
}) => (
  <div className="flex items-center gap-2">
    <p className="w-[100px] shrink-0 text-sm font-bold leading-4 text-popover-foreground">
      {title}
    </p>
    <div className="flex min-w-0 flex-1 flex-col gap-3 break-words">
      {children}
    </div>
  </div>
);

export default TooltipRow;
