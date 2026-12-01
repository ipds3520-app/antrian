"use client"

import {
    CalendarDays,
    CheckCircle2,
    Circle,
    Clock3,
    Hash,
    Mail,
    Phone,
    RotateCcw,
    Trash2,
    UserRound,
} from "lucide-react"
import { StatusBadge } from "@/components/admin/status-badge"
import { Button } from "@/components/ui/button"
import {
    Sheet,
    SheetClose,
    SheetContent,
    SheetDescription,
    SheetFooter,
    SheetHeader,
    SheetTitle,
} from "@/components/ui/sheet"
import { APP_TIMEZONE, formatDateId } from "@/lib/antrian"
import type { AppointmentDto } from "@/lib/types"
import { cn } from "@/lib/utils"

interface AppointmentDetailSheetProps {
    entry: AppointmentDto | null
    open: boolean
    onOpenChange: (open: boolean) => void
    busy?: boolean
    readOnly?: boolean
    onToggleStatus?: (entry: AppointmentDto) => void
    onDelete?: (entry: AppointmentDto) => void
}

function formatDateTime(value: string | null): string {
    if (!value) return "Belum tersedia"

    return new Intl.DateTimeFormat("id-ID", {
        dateStyle: "medium",
        timeStyle: "short",
        timeZone: APP_TIMEZONE,
    }).format(new Date(value))
}

function DetailRow({
    icon: Icon,
    label,
    value,
}: {
    icon: typeof CalendarDays
    label: string
    value: string
}) {
    return (
        <div className="flex items-start gap-3">
            <span className="mt-0.5 flex size-8 shrink-0 items-center justify-center rounded-lg bg-muted text-muted-foreground">
                <Icon className="size-4" />
            </span>
            <div className="min-w-0">
                <p className="text-xs font-medium text-muted-foreground">
                    {label}
                </p>
                <p className="break-words text-sm font-medium">{value}</p>
            </div>
        </div>
    )
}

function TimelineStep({
    label,
    detail,
    state,
}: {
    label: string
    detail: string
    state: "done" | "current" | "upcoming"
}) {
    const Icon =
        state === "done" ? CheckCircle2 : state === "current" ? Clock3 : Circle

    return (
        <div className="relative flex gap-3 pb-5 last:pb-0">
            <span
                className={cn(
                    "relative z-10 flex size-8 shrink-0 items-center justify-center rounded-full border bg-card",
                    state === "done" &&
                        "border-status-completed-border text-status-completed",
                    state === "current" &&
                        "border-status-progress-border text-status-progress",
                    state === "upcoming" &&
                        "border-border text-muted-foreground",
                )}
            >
                <Icon className="size-4" />
            </span>
            <div className="min-w-0 pt-0.5">
                <p
                    className={cn(
                        "text-sm font-medium",
                        state === "upcoming" && "text-muted-foreground",
                    )}
                >
                    {label}
                </p>
                <p className="text-xs text-muted-foreground">{detail}</p>
            </div>
        </div>
    )
}

export function AppointmentDetailSheet({
    entry,
    open,
    onOpenChange,
    busy = false,
    readOnly = false,
    onToggleStatus,
    onDelete,
}: AppointmentDetailSheetProps) {
    const markingDone = entry?.status === "proses"

    return (
        <Sheet open={open} onOpenChange={onOpenChange}>
            <SheetContent>
                {entry ? (
                    <>
                        <SheetHeader className="border-b px-6 py-5 pr-14">
                            <div className="flex items-center gap-3">
                                <span className="flex size-12 shrink-0 items-center justify-center rounded-xl bg-primary/10 font-mono text-xl font-bold text-primary">
                                    {String(entry.queueNumber ?? "-").padStart(
                                        2,
                                        "0",
                                    )}
                                </span>
                                <div className="min-w-0">
                                    <SheetTitle>Detail Pelayanan</SheetTitle>
                                    <SheetDescription className="truncate">
                                        {entry.serviceLabel} ·{" "}
                                        {formatDateId(entry.bookedDate)}
                                    </SheetDescription>
                                </div>
                            </div>
                            <div className="pt-1">
                                <StatusBadge status={entry.status} />
                            </div>
                        </SheetHeader>

                        <div className="flex-1 space-y-6 overflow-y-auto px-6 py-5">
                            <section className="space-y-3">
                                <h3 className="text-xs font-semibold tracking-wide text-muted-foreground uppercase">
                                    Informasi Pelayanan
                                </h3>
                                <div className="grid gap-4 rounded-xl border bg-muted/25 p-4">
                                    <DetailRow
                                        icon={CalendarDays}
                                        label="Jadwal"
                                        value={`${formatDateId(entry.bookedDate)} · ${entry.time} WIB`}
                                    />
                                    <DetailRow
                                        icon={Hash}
                                        label="Nomor antrean"
                                        value={
                                            entry.queueNumber === null
                                                ? "Belum tersedia"
                                                : String(entry.queueNumber)
                                        }
                                    />
                                    <DetailRow
                                        icon={Clock3}
                                        label="Diajukan pada"
                                        value={formatDateTime(entry.createdAt)}
                                    />
                                </div>
                            </section>

                            <section className="space-y-3">
                                <h3 className="text-xs font-semibold tracking-wide text-muted-foreground uppercase">
                                    Data Pengguna
                                </h3>
                                <div className="grid gap-4 rounded-xl border bg-muted/25 p-4">
                                    <DetailRow
                                        icon={UserRound}
                                        label="Nama"
                                        value={entry.name}
                                    />
                                    <DetailRow
                                        icon={Mail}
                                        label="Email"
                                        value={entry.email}
                                    />
                                    <DetailRow
                                        icon={Phone}
                                        label="Telepon"
                                        value={entry.phone ?? "-"}
                                    />
                                </div>
                            </section>

                            <section className="space-y-3">
                                <div>
                                    <h3 className="text-xs font-semibold tracking-wide text-muted-foreground uppercase">
                                        Riwayat Status
                                    </h3>
                                    <p className="mt-1 text-xs text-muted-foreground">
                                        Disusun dari waktu pengajuan dan
                                        penyelesaian yang tersedia.
                                    </p>
                                </div>
                                <div className="rounded-xl border bg-muted/25 p-4">
                                    <TimelineStep
                                        label="Diajukan"
                                        detail={formatDateTime(entry.createdAt)}
                                        state="done"
                                    />
                                    <TimelineStep
                                        label="Diproses"
                                        detail={
                                            entry.status === "selesai"
                                                ? "Telah diproses sebelum selesai."
                                                : "Sedang ditangani saat ini."
                                        }
                                        state={
                                            entry.status === "selesai"
                                                ? "done"
                                                : "current"
                                        }
                                    />
                                    <TimelineStep
                                        label="Selesai"
                                        detail={
                                            entry.status === "selesai"
                                                ? formatDateTime(
                                                      entry.completedAt,
                                                  )
                                                : "Belum selesai."
                                        }
                                        state={
                                            entry.status === "selesai"
                                                ? "done"
                                                : "upcoming"
                                        }
                                    />
                                </div>
                            </section>
                        </div>

                        <SheetFooter className="border-t px-6 py-4">
                            {readOnly ? (
                                <SheetClose asChild>
                                    <Button type="button" variant="outline">
                                        Tutup
                                    </Button>
                                </SheetClose>
                            ) : (
                                <>
                                    <Button
                                        type="button"
                                        variant={
                                            markingDone ? "default" : "outline"
                                        }
                                        disabled={busy}
                                        onClick={() => onToggleStatus?.(entry)}
                                    >
                                        {markingDone ? (
                                            <CheckCircle2 className="size-4" />
                                        ) : (
                                            <RotateCcw className="size-4" />
                                        )}
                                        {markingDone
                                            ? "Tandai selesai"
                                            : "Kembalikan ke proses"}
                                    </Button>
                                    <Button
                                        type="button"
                                        variant="destructive"
                                        disabled={busy}
                                        onClick={() => onDelete?.(entry)}
                                    >
                                        <Trash2 className="size-4" />
                                        Hapus
                                    </Button>
                                </>
                            )}
                        </SheetFooter>
                    </>
                ) : null}
            </SheetContent>
        </Sheet>
    )
}
