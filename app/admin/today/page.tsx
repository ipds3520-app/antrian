"use client"

import {
    Activity,
    CalendarDays,
    CheckCircle2,
    ClipboardList,
    Eye,
    Inbox,
    Loader2,
    RefreshCw,
    Search,
} from "lucide-react"
import Link from "next/link"
import { useCallback, useEffect, useMemo, useState } from "react"
import DataTable, { type TableColumn } from "react-data-table-component"
import { AppointmentDetailSheet } from "@/components/admin/appointment-detail-sheet"
import { StatCard } from "@/components/admin/stat-card"
import { StatusBadge } from "@/components/admin/status-badge"
import {
    PAGINATION_OPTIONS,
    ROWS_PER_PAGE_OPTIONS,
    TABLE_LOCALIZATION,
    TABLE_STYLES,
    TABLE_THEME,
} from "@/components/admin/table-config"
import { useTheme } from "@/components/theme-provider"
import { Button } from "@/components/ui/button"
import {
    Card,
    CardContent,
    CardDescription,
    CardHeader,
    CardTitle,
} from "@/components/ui/card"
import { formatDateId, toDateKey } from "@/lib/antrian"
import { apiRequest, handleApiError } from "@/lib/http"
import type { AppointmentDto } from "@/lib/types"
import { cn } from "@/lib/utils"

interface ListResponse {
    data: AppointmentDto[]
    pagination: {
        total: number
        limit: number
        offset: number
        hasMore: boolean
    }
}

const FETCH_PAGE_SIZE = 200
const MAX_ROWS = 1000
const AUTO_REFRESH_MS = 30000

export default function AdminTodayPage() {
    const { theme } = useTheme()
    const tableTheme = useMemo<Record<string, string>>(
        () => ({ ...TABLE_THEME, "--rdt-color-scheme": theme }),
        [theme],
    )

    const [today] = useState(() => toDateKey())
    const [entries, setEntries] = useState<AppointmentDto[]>([])
    const [loading, setLoading] = useState(true)
    const [error, setError] = useState("")
    const [updatedAt, setUpdatedAt] = useState<Date | null>(null)
    const [detailId, setDetailId] = useState<string | null>(null)

    const load = useCallback(
        async (showSpinner = true) => {
            if (showSpinner) setLoading(true)

            try {
                const collected: AppointmentDto[] = []
                let offset = 0

                while (offset < MAX_ROWS) {
                    const params = new URLSearchParams({
                        date: today,
                        limit: String(FETCH_PAGE_SIZE),
                        offset: String(offset),
                    })

                    const payload = await apiRequest<ListResponse>(
                        `/api/admin/appointments?${params.toString()}`,
                    )

                    collected.push(...payload.data)

                    if (
                        !payload.pagination.hasMore ||
                        payload.data.length === 0
                    ) {
                        break
                    }

                    offset += FETCH_PAGE_SIZE
                }

                setEntries(collected)
                setError("")
                setUpdatedAt(new Date())
            } catch (error) {
                setError(
                    handleApiError(error, () =>
                        window.location.assign("/auth/admin"),
                    ),
                )
            } finally {
                setLoading(false)
            }
        },
        [today],
    )

    useEffect(() => {
        load()
    }, [load])

    useEffect(() => {
        const interval = setInterval(() => load(false), AUTO_REFRESH_MS)
        return () => clearInterval(interval)
    }, [load])

    const columns = useMemo<TableColumn<AppointmentDto>[]>(() => {
        return [
            {
                id: "nomor",
                name: "No. Antrean",
                selector: (row) => row.queueNumber ?? 0,
                sortable: true,
                center: true,
                minWidth: "120px",
                cell: (row) => (
                    <span className="inline-flex min-w-12 items-center justify-center rounded-lg bg-primary/10 px-2.5 py-1 font-mono text-lg font-bold text-primary">
                        {String(row.queueNumber ?? "-").padStart(2, "0")}
                    </span>
                ),
            },
            {
                id: "waktu",
                name: "Waktu",
                selector: (row) => row.time,
                sortable: true,
                minWidth: "110px",
                cell: (row) => (
                    <span className="text-sm font-medium tabular-nums">
                        {row.time} WIB
                    </span>
                ),
            },
            {
                id: "layanan",
                name: "Layanan",
                selector: (row) => row.serviceLabel,
                sortable: true,
                filterable: true,
                filterType: "text",
                minWidth: "160px",
                cell: (row) => (
                    <span className="text-sm">{row.serviceLabel}</span>
                ),
            },
            {
                id: "pengguna",
                name: "Pengguna",
                selector: (row) =>
                    `${row.name} ${row.email} ${row.phone ?? ""}`,
                sortable: true,
                filterable: true,
                filterType: "text",
                grow: 1.4,
                minWidth: "240px",
                cell: (row) => (
                    <div className="py-1">
                        <div className="text-sm font-medium">{row.name}</div>
                        <div className="text-xs text-muted-foreground">
                            {row.email}
                        </div>
                        <div className="text-xs text-muted-foreground">
                            {row.phone ?? "-"}
                        </div>
                    </div>
                ),
            },
            {
                id: "status",
                name: "Status",
                selector: (row) =>
                    row.status === "selesai" ? "Selesai" : "Proses",
                sortable: true,
                filterable: true,
                filterType: "set",
                minWidth: "125px",
                cell: (row) => <StatusBadge status={row.status} />,
            },
            {
                id: "aksi",
                name: "Aksi",
                right: true,
                minWidth: "90px",
                cell: (row) => (
                    <Button
                        size="icon"
                        variant="ghost"
                        onClick={() => setDetailId(row.id)}
                        aria-label="Lihat detail"
                        title="Lihat detail"
                    >
                        <Eye className="size-4" />
                    </Button>
                ),
            },
        ]
    }, [])

    const detailEntry = useMemo(
        () =>
            detailId
                ? (entries.find((entry) => entry.id === detailId) ?? null)
                : null,
        [detailId, entries],
    )

    const totalSelesai = entries.filter(
        (entry) => entry.status === "selesai",
    ).length
    const totalProses = entries.length - totalSelesai

    return (
        <div className="space-y-6">
            <div className="flex flex-wrap items-start justify-between gap-4">
                <div className="space-y-1.5">
                    <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">
                        Antrean Hari Ini
                    </h1>
                    <p className="flex flex-wrap items-center gap-x-2 gap-y-1 text-sm text-muted-foreground">
                        <CalendarDays className="size-4" />
                        {formatDateId(today)}
                        {updatedAt && (
                            <span className="text-xs">
                                • Diperbarui{" "}
                                {new Intl.DateTimeFormat("id-ID", {
                                    hour: "2-digit",
                                    minute: "2-digit",
                                    second: "2-digit",
                                    hourCycle: "h23",
                                }).format(updatedAt)}{" "}
                                WIB
                            </span>
                        )}
                    </p>
                </div>
                <div className="flex flex-wrap gap-2">
                    <Button asChild variant="outline">
                        <Link href="/admin/dashboard">Kelola Pelayanan</Link>
                    </Button>
                    <Button
                        variant="outline"
                        size="icon"
                        onClick={() => load()}
                        disabled={loading}
                        aria-label="Muat ulang"
                        title="Muat ulang"
                    >
                        <RefreshCw
                            className={cn("size-4", loading && "animate-spin")}
                        />
                    </Button>
                </div>
            </div>

            {error && (
                <div
                    role="alert"
                    className="rounded-lg border border-destructive/20 bg-destructive/10 px-3 py-2.5 text-sm text-destructive"
                >
                    {error}
                </div>
            )}

            <div className="grid gap-4 sm:grid-cols-3">
                <StatCard
                    label="Total Antrean"
                    value={entries.length}
                    icon={ClipboardList}
                    hint={formatDateId(today)}
                />
                <StatCard
                    label="Proses"
                    value={totalProses}
                    icon={Activity}
                    accent="progress"
                />
                <StatCard
                    label="Selesai"
                    value={totalSelesai}
                    icon={CheckCircle2}
                    accent="completed"
                />
            </div>

            <Card className="admin-card border-0">
                <CardHeader className="pb-3">
                    <CardTitle className="flex items-center gap-2 text-base">
                        <Inbox className="size-4 text-primary" />
                        Daftar Antrean Pelayanan
                    </CardTitle>
                    <CardDescription>
                        Antrean pelayanan yang dijadwalkan untuk hari ini.
                        Diperbarui otomatis setiap 30 detik.
                    </CardDescription>
                </CardHeader>
                <CardContent>
                    <DataTable<AppointmentDto>
                        className="rdt-theme"
                        theme={tableTheme}
                        columns={columns}
                        data={entries}
                        keyField="id"
                        ariaLabel="Daftar antrean pelayanan hari ini"
                        pagination
                        paginationPerPage={10}
                        paginationRowsPerPageOptions={ROWS_PER_PAGE_OPTIONS}
                        paginationComponentOptions={PAGINATION_OPTIONS}
                        localization={TABLE_LOCALIZATION}
                        defaultSortFieldId="nomor"
                        defaultSortAsc
                        highlightOnHover
                        responsive
                        customStyles={TABLE_STYLES}
                        progressPending={loading}
                        progressComponent={
                            <span className="inline-flex items-center gap-2 py-8 text-sm text-muted-foreground">
                                <Loader2 className="size-4 animate-spin" />
                                Memuat antrean hari ini...
                            </span>
                        }
                        noDataComponent={
                            <div className="flex flex-col items-center gap-2 px-4 py-12 text-center">
                                <span className="flex size-11 items-center justify-center rounded-full bg-muted">
                                    <Search className="size-5 text-muted-foreground" />
                                </span>
                                <p className="text-sm font-medium">
                                    Belum ada antrean untuk hari ini.
                                </p>
                                <p className="text-xs text-muted-foreground">
                                    Antrean yang dijadwalkan hari ini akan
                                    tampil di sini.
                                </p>
                            </div>
                        }
                    />
                </CardContent>
            </Card>

            <AppointmentDetailSheet
                entry={detailEntry}
                open={detailEntry !== null}
                onOpenChange={(open) => {
                    if (!open) setDetailId(null)
                }}
                readOnly
            />
        </div>
    )
}
