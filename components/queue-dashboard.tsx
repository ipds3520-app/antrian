"use client"

import { CalendarDays, Inbox, ListOrdered, ShieldCheck } from "lucide-react"
import Link from "next/link"
import { useEffect, useState } from "react"
import { ThemeToggle } from "@/components/theme-toggle"
import { Button } from "@/components/ui/button"
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from "@/components/ui/table"
import { normalizeTimeKey, serviceLabel } from "@/lib/antrian"
import { cn } from "@/lib/utils"

interface AppointmentItem {
    id: string | number
    booked_date: string
    time: string
    service: string
    queue_number?: number | null
    status?: string | null
}

function StatCard({
    label,
    value,
    accent,
}: {
    label: string
    value: number
    accent?: boolean
}) {
    return (
        <div className="rounded-xl border bg-background/70 px-4 py-3 text-center backdrop-blur-sm">
            <p
                className={cn(
                    "font-mono text-2xl font-bold tabular-nums",
                    accent ? "text-primary" : "text-foreground",
                )}
            >
                {value}
            </p>
            <p className="mt-0.5 text-[11px] font-medium tracking-wide text-muted-foreground uppercase">
                {label}
            </p>
        </div>
    )
}

export function QueueDashboard() {
    const [appointments, setAppointments] = useState<AppointmentItem[]>([])
    const [loading, setLoading] = useState(true)
    const [time, setTime] = useState("")
    const [date, setDate] = useState("")

    useEffect(() => {
        function updateClock() {
            const now = new Date()
            setDate(
                new Intl.DateTimeFormat("id-ID", {
                    weekday: "long",
                    day: "numeric",
                    month: "long",
                    year: "numeric",
                }).format(now),
            )
            setTime(
                `${new Intl.DateTimeFormat("id-ID", {
                    hour: "2-digit",
                    minute: "2-digit",
                    second: "2-digit",
                    hourCycle: "h23",
                }).format(now)} WIB`,
            )
        }

        updateClock()
        const timer = setInterval(updateClock, 1000)
        return () => clearInterval(timer)
    }, [])

    useEffect(() => {
        async function loadData() {
            try {
                const res = await fetch("/api")
                if (res.ok) {
                    const body = await res.json()
                    setAppointments(
                        Array.isArray(body.appointments)
                            ? body.appointments
                            : [],
                    )
                }
            } catch (e) {
                console.error("Gagal memuat antrean", e)
            } finally {
                setLoading(false)
            }
        }

        loadData()
        const interval = setInterval(loadData, 30000)
        return () => clearInterval(interval)
    }, [])

    const selesai = appointments.filter(
        (item) => item.status?.toLowerCase() === "selesai",
    ).length
    const proses = appointments.length - selesai

    return (
        <div className="min-h-screen bg-background">
            <div className="pointer-events-none fixed inset-x-0 top-0 -z-10 h-80 bg-gradient-to-b from-primary/10 via-primary/5 to-transparent" />

            <header className="sticky top-0 z-20 border-b border-border/70 bg-background/80 backdrop-blur-md">
                <div className="mx-auto flex w-full max-w-6xl items-center justify-between gap-4 px-4 py-3">
                    <Link
                        href="/"
                        className="flex min-w-0 items-center gap-2.5"
                    >
                        <span className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-primary text-primary-foreground shadow-sm">
                            <ListOrdered className="size-5" />
                        </span>
                        <span className="min-w-0">
                            <span className="block truncate text-sm font-semibold leading-tight">
                                Antrean Layanan
                            </span>
                            <span className="block truncate text-xs text-muted-foreground">
                                Badan Pusat Statistik
                            </span>
                        </span>
                    </Link>

                    <div className="flex shrink-0 items-center gap-1.5">
                        <ThemeToggle />
                        <Button asChild variant="outline" size="sm">
                            <Link href="/auth/admin">
                                <ShieldCheck className="size-4" />
                                <span className="hidden sm:inline">
                                    Masuk Admin
                                </span>
                                <span className="sm:hidden">Admin</span>
                            </Link>
                        </Button>
                    </div>
                </div>
            </header>

            <main className="mx-auto w-full max-w-6xl px-4 py-8 sm:py-10">
                <section className="relative overflow-hidden rounded-2xl border bg-card p-6 shadow-sm sm:p-8">
                    <div className="pointer-events-none absolute -top-24 -right-16 size-64 rounded-full bg-primary/10 blur-3xl" />
                    <div className="relative flex flex-col gap-6 sm:flex-row sm:items-end sm:justify-between">
                        <div className="space-y-3">
                            <p className="inline-flex items-center gap-2 rounded-full border border-primary/20 bg-primary/5 px-3 py-1 text-xs font-medium text-primary">
                                <span className="relative flex size-2">
                                    <span className="absolute inline-flex size-full animate-ping rounded-full bg-primary/60 motion-reduce:animate-none" />
                                    <span className="relative inline-flex size-2 rounded-full bg-primary" />
                                </span>
                                Antrean langsung
                            </p>
                            <div className="space-y-1.5">
                                <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">
                                    Antrean Layanan Hari Ini
                                </h1>
                                <p className="flex flex-wrap items-center gap-x-2 gap-y-1 text-sm text-muted-foreground">
                                    <CalendarDays className="size-4" />
                                    {date
                                        ? `${date} • ${time}`
                                        : "Memuat waktu..."}
                                </p>
                            </div>
                        </div>

                        <div className="grid w-full grid-cols-3 gap-2 sm:w-auto sm:gap-3">
                            <StatCard
                                label="Total"
                                value={appointments.length}
                            />
                            <StatCard label="Proses" value={proses} accent />
                            <StatCard label="Selesai" value={selesai} />
                        </div>
                    </div>
                </section>

                <section className="mt-6 overflow-hidden rounded-2xl border bg-card shadow-sm">
                    <div className="flex flex-wrap items-center justify-between gap-2 border-b bg-muted/40 px-5 py-3.5">
                        <div>
                            <h2 className="text-sm font-semibold">
                                Daftar Antrean
                            </h2>
                            <p className="text-xs text-muted-foreground">
                                Diperbarui otomatis setiap 30 detik
                            </p>
                        </div>
                        <span className="text-xs font-medium text-muted-foreground">
                            {appointments.length} antrean
                        </span>
                    </div>

                    <Table>
                        <TableHeader>
                            <TableRow className="hover:bg-transparent">
                                <TableHead className="w-28 text-center">
                                    No. Antrean
                                </TableHead>
                                <TableHead className="w-28">Waktu</TableHead>
                                <TableHead>Layanan</TableHead>
                                <TableHead className="w-32 text-center">
                                    Status
                                </TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {loading ? (
                                <TableRow>
                                    <TableCell
                                        colSpan={4}
                                        className="h-40 text-center text-muted-foreground"
                                    >
                                        <span className="inline-flex items-center gap-2">
                                            <span className="size-4 animate-spin rounded-full border-2 border-primary/30 border-t-primary motion-reduce:animate-none" />
                                            Memuat data antrean...
                                        </span>
                                    </TableCell>
                                </TableRow>
                            ) : appointments.length === 0 ? (
                                <TableRow>
                                    <TableCell
                                        colSpan={4}
                                        className="h-40 text-center"
                                    >
                                        <div className="flex flex-col items-center gap-2 text-muted-foreground">
                                            <span className="flex size-11 items-center justify-center rounded-full bg-muted">
                                                <Inbox className="size-5" />
                                            </span>
                                            <p className="text-sm font-medium text-foreground">
                                                Belum ada antrean untuk hari
                                                ini.
                                            </p>
                                            <p className="text-xs">
                                                Silakan kembali lagi nanti.
                                            </p>
                                        </div>
                                    </TableCell>
                                </TableRow>
                            ) : (
                                appointments.map((item) => {
                                    const timeStr = normalizeTimeKey(
                                        String(item.time || "00:00"),
                                    )
                                    const isDone =
                                        item.status?.toLowerCase() === "selesai"

                                    return (
                                        <TableRow
                                            key={item.id}
                                            className="transition-colors"
                                        >
                                            <TableCell className="text-center">
                                                <span className="inline-flex min-w-14 items-center justify-center rounded-lg bg-primary/10 px-3 py-1.5 font-mono text-lg font-bold text-primary">
                                                    #
                                                    {String(
                                                        item.queue_number ??
                                                            "-",
                                                    ).padStart(2, "0")}
                                                </span>
                                            </TableCell>
                                            <TableCell className="font-medium tabular-nums">
                                                {timeStr} WIB
                                            </TableCell>
                                            <TableCell>
                                                {serviceLabel(item.service)}
                                            </TableCell>
                                            <TableCell className="text-center">
                                                <span
                                                    className={cn(
                                                        "inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-xs font-medium",
                                                        isDone
                                                            ? "border-emerald-200 bg-emerald-50 text-emerald-700 dark:border-emerald-900/70 dark:bg-emerald-950/60 dark:text-emerald-300"
                                                            : "border-primary/25 bg-primary/10 text-primary",
                                                    )}
                                                >
                                                    <span className="size-1.5 rounded-full bg-current" />
                                                    {isDone
                                                        ? "Selesai"
                                                        : "Proses"}
                                                </span>
                                            </TableCell>
                                        </TableRow>
                                    )
                                })
                            )}
                        </TableBody>
                    </Table>
                </section>

                <p className="mt-6 text-center text-xs text-muted-foreground">
                    Antrean ini diperbarui secara otomatis. Hubungi petugas
                    layanan jika nomor antrean Anda belum tampil.
                </p>
            </main>
        </div>
    )
}
