import { cn } from "@/lib/utils";

export function EmptyState({
  icon,
  title,
  description,
  action,
  className,
}: {
  icon?: React.ReactNode;
  title: string;
  description?: string;
  action?: React.ReactNode;
  className?: string;
}) {
  return (
    <div
      className={cn(
        "border-y border-border py-10 text-center",
        className
      )}
    >
      {icon && (
        <div className="mb-3 flex justify-center text-muted-foreground">
          {icon}
        </div>
      )}
      <div className="font-heading text-lg text-foreground">{title}</div>
      {description && (
        <p className="mx-auto mt-1 max-w-sm text-sm text-muted-foreground">
          {description}
        </p>
      )}
      {action && <div className="mt-4">{action}</div>}
    </div>
  );
}
