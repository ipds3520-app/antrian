import type { LucideIcon } from "lucide-react"
import { Card, CardContent } from "@/components/ui/card"
import { cn } from "@/lib/utils"

export type StatAccent = "brand" | "progress" | "completed" | "pending"

const ACCENT_CLASSES: Record<StatAccent, string> = {
    brand: "bg-primary/10 text-primary ring-primary/15",
    progress:
        "bg-status-progress-bg text-status-progress ring-status-progress-border",
    completed:
        "bg-status-completed-bg text-status-completed ring-status-completed-border",
    pending:
        "bg-status-pending-bg text-status-pending ring-status-pending-border",
}

export function StatCard({
    label,
    value,
    icon: Icon,
    accent = "brand",
    hint,
}: {
    label: string
    value: number
    icon: LucideIcon
    accent?: StatAccent
    hint?: string
}) {
    return (
        <Card className="admin-card border-0">
            <CardContent className="flex items-start justify-between gap-4 p-5">
                <div className="min-w-0 space-y-1.5">
                    <p className="text-xs font-semibold tracking-wide text-muted-foreground uppercase">
                        {label}
                    </p>
                    <p className="font-mono text-3xl font-bold tabular-nums tracking-tight">
                        {value}
                    </p>
                    {hint && (
                        <p className="truncate text-xs text-muted-foreground">
                            {hint}
                        </p>
                    )}
                </div>
                <span
                    className={cn(
                        "flex size-10 shrink-0 items-center justify-center rounded-xl ring-1",
                        ACCENT_CLASSES[accent],
                    )}
                >
                    <Icon className="size-5" />
                </span>
            </CardContent>
        </Card>
    )
}
