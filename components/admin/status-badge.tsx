import type { AppointmentStatus } from "@/lib/types"
import { cn } from "@/lib/utils"

type StatusTone = "progress" | "completed" | "pending"

const STATUS_TONES: Record<StatusTone, { label: string; className: string }> = {
    progress: {
        label: "Proses",
        className:
            "border-status-progress-border bg-status-progress-bg text-status-progress",
    },
    completed: {
        label: "Selesai",
        className:
            "border-status-completed-border bg-status-completed-bg text-status-completed",
    },
    pending: {
        label: "Menunggu",
        className:
            "border-status-pending-border bg-status-pending-bg text-status-pending",
    },
}

function toneFor(status: AppointmentStatus | string): StatusTone {
    if (status === "proses") return "progress"
    if (status === "selesai") return "completed"
    return "pending"
}

export function StatusBadge({
    status,
    className,
}: {
    status: AppointmentStatus | string
    className?: string
}) {
    const tone = STATUS_TONES[toneFor(status)]

    return (
        <span
            className={cn(
                "inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-xs font-medium",
                tone.className,
                className,
            )}
        >
            <span className="size-1.5 rounded-full bg-current" />
            {tone.label}
        </span>
    )
}
