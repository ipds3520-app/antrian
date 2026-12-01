"use client"

import {
    Activity,
    AlertCircle,
    CheckCircle2,
    ClipboardList,
    Eye,
    Filter,
    Loader2,
    RefreshCw,
    RotateCcw,
    Search,
    Trash2,
    X,
} from "lucide-react"
import { useCallback, useEffect, useMemo, useRef, useState } from "react"
import DataTable, {
    type DataTableHandle,
    type TableColumn,
} from "react-data-table-component"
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
import { ConfirmDialog } from "@/components/confirm-dialog"
import { useTheme } from "@/components/theme-provider"
import { Button } from "@/components/ui/button"
import {
    Card,
    CardContent,
    CardDescription,
    CardHeader,
    CardTitle,
} from "@/components/ui/card"
import { DatePicker } from "@/components/ui/date-picker"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select"
import { formatDateId, SERVICES } from "@/lib/antrian"
import { ApiError, apiRequest, handleApiError } from "@/lib/http"
import type { AppointmentDto, AppointmentStatus } from "@/lib/types"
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

interface Filters {
    q: string
    service: string
    status: string
    from: string
    to: string
}

type PendingAction =
    | { type: "toggle-status"; entry: AppointmentDto }
    | { type: "delete"; entry: AppointmentDto }
    | { type: "bulk-status" }
    | { type: "bulk-delete" }

const EMPTY_FILTERS: Filters = {
    q: "",
    service: "all",
    status: "all",
    from: "",
    to: "",
}

const FETCH_PAGE_SIZE = 200
const MAX_ROWS = 5000
const ALERT_TIMEOUT_MS = 5000

function formatShortDate(dateKey: string): string {
    return new Intl.DateTimeFormat("id-ID", {
        day: "2-digit",
        month: "short",
        year: "numeric",
    }).format(new Date(`${dateKey}T00:00:00`))
}

export default function AdminDashboardPage() {
    const { theme } = useTheme()
    const tableTheme = useMemo<Record<string, string>>(
        () => ({ ...TABLE_THEME, "--rdt-color-scheme": theme }),
        [theme],
    )

    const [entries, setEntries] = useState<AppointmentDto[]>([])
    const [total, setTotal] = useState(0)
    const [truncated, setTruncated] = useState(false)
    const [filters, setFilters] = useState<Filters>(EMPTY_FILTERS)
    const [applied, setApplied] = useState<Filters>(EMPTY_FILTERS)
    const [loading, setLoading] = useState(true)
    const [error, setError] = useState("")
    const [notice, setNotice] = useState("")
    const [busyId, setBusyId] = useState<string | null>(null)
    const [selected, setSelected] = useState<AppointmentDto[]>([])
    const [bulkBusy, setBulkBusy] = useState(false)
    const [pendingAction, setPendingAction] = useState<PendingAction | null>(
        null,
    )
    const [confirmBusy, setConfirmBusy] = useState(false)
    const [detailId, setDetailId] = useState<string | null>(null)
    const tableRef = useRef<DataTableHandle>(null)

    const visibleEntries = useMemo(
        () =>
            applied.status === "all"
                ? entries
                : entries.filter((entry) => entry.status === applied.status),
        [applied.status, entries],
    )

    const detailEntry = useMemo(
        () =>
            detailId
                ? (entries.find((entry) => entry.id === detailId) ?? null)
                : null,
        [detailId, entries],
    )

    const load = useCallback(async () => {
        setLoading(true)
        try {
            const collected: AppointmentDto[] = []
            let offset = 0
            let count = 0

            while (offset < MAX_ROWS) {
                const params = new URLSearchParams({
                    limit: String(FETCH_PAGE_SIZE),
                    offset: String(offset),
                })

                if (applied.q.trim()) params.set("q", applied.q.trim())
                if (applied.service !== "all") {
                    params.set("service", applied.service)
                }
                if (applied.from) params.set("from", applied.from)
                if (applied.to) params.set("to", applied.to)

                const payload = await apiRequest<ListResponse>(
                    `/api/admin/appointments?${params.toString()}`,
                )

                collected.push(...payload.data)
                count = payload.pagination.total

                if (!payload.pagination.hasMore || payload.data.length === 0) {
                    break
                }

                offset += FETCH_PAGE_SIZE
            }

            setEntries(collected)
            setTotal(count)
            setTruncated(collected.length < count)
            setError("")
        } catch (error) {
            setError(
                handleApiError(error, () =>
                    window.location.assign("/auth/admin"),
                ),
            )
        } finally {
            setLoading(false)
        }
    }, [applied])

    useEffect(() => {
        load()
    }, [load])

    // Keep feedback brief: standard 5-second auto-dismiss for notices/errors.
    useEffect(() => {
        if (!notice) return
        const timer = setTimeout(() => setNotice(""), ALERT_TIMEOUT_MS)
        return () => clearTimeout(timer)
    }, [notice])

    useEffect(() => {
        if (!error) return
        const timer = setTimeout(() => setError(""), ALERT_TIMEOUT_MS)
        return () => clearTimeout(timer)
    }, [error])

    const clearSelection = useCallback(() => {
        tableRef.current?.clearSelectedRows()
        setSelected([])
    }, [])

    function applyFilters(event: React.FormEvent) {
        event.preventDefault()
        clearSelection()
        setApplied(filters)
    }

    function resetFilters() {
        clearSelection()
        setFilters(EMPTY_FILTERS)
        setApplied(EMPTY_FILTERS)
    }

    const remove = useCallback((appointment: AppointmentDto) => {
        setPendingAction({ type: "delete", entry: appointment })
    }, [])

    const toggleStatus = useCallback((appointment: AppointmentDto) => {
        setPendingAction({ type: "toggle-status", entry: appointment })
    }, [])

    function requestBulkUpdateStatus() {
        if (selected.length === 0 || bulkBusy) return
        setPendingAction({ type: "bulk-status" })
    }

    function requestBulkDelete() {
        if (selected.length === 0 || bulkBusy) return
        setPendingAction({ type: "bulk-delete" })
    }

    async function performRemove(appointment: AppointmentDto) {
        setBusyId(appointment.id)
        setNotice("")
        setError("")
        try {
            await apiRequest(`/api/admin/appointments/${appointment.id}`, {
                method: "DELETE",
            })
            setNotice("Pelayanan berhasil dihapus.")
            clearSelection()
            await load()
        } catch (error) {
            setError(
                handleApiError(error, () =>
                    window.location.assign("/auth/admin"),
                ),
            )
        } finally {
            setBusyId(null)
        }
    }

    async function performToggleStatus(appointment: AppointmentDto) {
        const nextStatus: AppointmentStatus =
            appointment.status === "proses" ? "selesai" : "proses"

        setBusyId(appointment.id)
        setNotice("")
        setError("")
        try {
            await apiRequest(`/api/admin/appointments/${appointment.id}`, {
                method: "PATCH",
                body: JSON.stringify({ status: nextStatus }),
            })
            setNotice(
                nextStatus === "selesai"
                    ? "Pelayanan ditandai selesai."
                    : "Pelayanan dikembalikan ke proses.",
            )
            await load()
        } catch (error) {
            setError(
                handleApiError(error, () =>
                    window.location.assign("/auth/admin"),
                ),
            )
        } finally {
            setBusyId(null)
        }
    }

    async function performBulkUpdateStatus() {
        if (selected.length === 0) return

        setBulkBusy(true)
        setNotice("")
        setError("")

        const results = await Promise.allSettled(
            selected.map((entry) =>
                apiRequest(`/api/admin/appointments/${entry.id}`, {
                    method: "PATCH",
                    body: JSON.stringify({
                        status:
                            entry.status === "proses" ? "selesai" : "proses",
                    }),
                }),
            ),
        )

        const failures = results.filter(
            (result): result is PromiseRejectedResult =>
                result.status === "rejected",
        )
        const succeeded = results.length - failures.length

        const unauthorized = failures.find(
            (failure) =>
                failure.reason instanceof ApiError &&
                failure.reason.status === 401,
        )
        if (unauthorized) {
            window.location.assign("/auth/admin")
            setBulkBusy(false)
            return
        }

        if (succeeded > 0) {
            setNotice(
                `${succeeded} pelayanan berhasil diperbarui.${failures.length > 0 ? ` ${failures.length} gagal diperbarui.` : ""}`,
            )
        }
        if (failures.length > 0) {
            setError(
                `${failures.length} pelayanan gagal diperbarui. Coba lagi.`,
            )
        }

        clearSelection()
        setBulkBusy(false)
        await load()
    }

    async function performBulkDelete() {
        if (selected.length === 0) return

        setBulkBusy(true)
        setNotice("")
        setError("")

        const results = await Promise.allSettled(
            selected.map((entry) =>
                apiRequest(`/api/admin/appointments/${entry.id}`, {
                    method: "DELETE",
                }),
            ),
        )

        const failures = results.filter(
            (result): result is PromiseRejectedResult =>
                result.status === "rejected",
        )
        const succeeded = results.length - failures.length

        const unauthorized = failures.find(
            (failure) =>
                failure.reason instanceof ApiError &&
                failure.reason.status === 401,
        )
        if (unauthorized) {
            window.location.assign("/auth/admin")
            setBulkBusy(false)
            return
        }

        if (succeeded > 0) {
            setNotice(
                `${succeeded} pelayanan berhasil dihapus.${failures.length > 0 ? ` ${failures.length} gagal dihapus.` : ""}`,
            )
        }
        if (failures.length > 0) {
            setError(`${failures.length} pelayanan gagal dihapus. Coba lagi.`)
        }

        clearSelection()
        setBulkBusy(false)
        await load()
    }

    async function handleConfirm() {
        if (!pendingAction || confirmBusy) return

        setConfirmBusy(true)
        try {
            if (pendingAction.type === "delete") {
                await performRemove(pendingAction.entry)
            } else if (pendingAction.type === "toggle-status") {
                await performToggleStatus(pendingAction.entry)
            } else if (pendingAction.type === "bulk-status") {
                await performBulkUpdateStatus()
            } else {
                await performBulkDelete()
            }
        } finally {
            setConfirmBusy(false)
            setPendingAction(null)
        }
    }

    const columns = useMemo<TableColumn<AppointmentDto>[]>(() => {
        return [
            {
                id: "jadwal",
                name: "Jadwal",
                selector: (row) => `${row.bookedDate} ${row.time}`,
                sortable: true,
                minWidth: "155px",
                cell: (row) => (
                    <div className="py-1">
                        <div className="text-sm font-medium">
                            {formatShortDate(row.bookedDate)}
                        </div>
                        <div className="text-xs text-muted-foreground">
                            {row.time} WIB
                        </div>
                    </div>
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
                minWidth: "230px",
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
                id: "layanan",
                name: "Layanan",
                selector: (row) => row.serviceLabel,
                sortable: true,
                filterable: true,
                filterType: "text",
                minWidth: "150px",
                cell: (row) => (
                    <span className="text-sm">{row.serviceLabel}</span>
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
                id: "nomor",
                name: "No. Antrean",
                selector: (row) => row.queueNumber ?? 0,
                sortable: true,
                right: true,
                minWidth: "110px",
                cell: (row) => (
                    <span className="inline-flex min-w-10 justify-center rounded-lg bg-primary/10 px-2 py-1 font-mono text-base font-bold text-primary">
                        {row.queueNumber ?? "-"}
                    </span>
                ),
            },
            {
                id: "aksi",
                name: "Aksi",
                right: true,
                minWidth: "210px",
                cell: (row) => (
                    <div className="flex items-center justify-end gap-1">
                        <Button
                            size="icon"
                            variant="ghost"
                            disabled={busyId === row.id || bulkBusy}
                            onClick={() => setDetailId(row.id)}
                            aria-label="Lihat detail"
                            title="Lihat detail"
                        >
                            <Eye className="size-4" />
                        </Button>
                        <Button
                            size="sm"
                            variant={
                                row.status === "proses" ? "default" : "outline"
                            }
                            disabled={busyId === row.id || bulkBusy}
                            onClick={() => toggleStatus(row)}
                        >
                            {row.status === "proses" ? (
                                <>
                                    <CheckCircle2 className="size-4" />
                                    Selesai
                                </>
                            ) : (
                                <>
                                    <RotateCcw className="size-4" />
                                    Proses
                                </>
                            )}
                        </Button>
                        <Button
                            size="icon"
                            variant="ghost"
                            className="text-destructive hover:bg-destructive/10 hover:text-destructive"
                            disabled={busyId === row.id || bulkBusy}
                            onClick={() => remove(row)}
                            aria-label="Hapus"
                            title="Hapus"
                        >
                            <Trash2 className="size-4" />
                        </Button>
                    </div>
                ),
            },
        ]
    }, [busyId, bulkBusy, toggleStatus, remove])

    const totalSelesai = visibleEntries.filter(
        (entry) => entry.status === "selesai",
    ).length
    const totalProses = visibleEntries.length - totalSelesai

    const selectedStatuses = new Set(selected.map((entry) => entry.status))
    const uniformSelectedStatus =
        selected.length > 0 && selectedStatuses.size === 1
            ? selected[0].status
            : null
    const bulkStatusLabel =
        uniformSelectedStatus === "proses"
            ? "Tandai selesai"
            : uniformSelectedStatus === "selesai"
              ? "Tandai proses"
              : "Ubah status"

    let confirmTitle = ""
    let confirmDescription: React.ReactNode = ""
    let confirmLabel = "Konfirmasi"
    let confirmVariant: "primary" | "destructive" = "primary"

    if (pendingAction?.type === "toggle-status") {
        const entry = pendingAction.entry
        const markingDone = entry.status === "proses"

        confirmTitle = markingDone
            ? "Tandai pelayanan selesai?"
            : "Kembalikan pelayanan ke proses?"
        confirmDescription = markingDone
            ? `Pelayanan ${entry.name} pada ${formatDateId(entry.bookedDate)} akan ditandai selesai.`
            : `Status selesai untuk pelayanan ${entry.name} pada ${formatDateId(entry.bookedDate)} akan dibatalkan dan dikembalikan ke proses.`
        confirmLabel = markingDone ? "Tandai selesai" : "Kembalikan"
    } else if (pendingAction?.type === "delete") {
        const entry = pendingAction.entry

        confirmTitle = "Hapus pelayanan?"
        confirmDescription = `Pelayanan ${entry.name} pada ${formatDateId(entry.bookedDate)} akan dihapus permanen. Tindakan ini tidak dapat dibatalkan.`
        confirmLabel = "Hapus"
        confirmVariant = "destructive"
    } else if (pendingAction?.type === "bulk-status") {
        confirmTitle = "Ubah status pelayanan terpilih?"

        if (uniformSelectedStatus === "proses") {
            confirmDescription = `${selected.length} pelayanan terpilih akan ditandai selesai.`
            confirmLabel = "Tandai selesai"
        } else if (uniformSelectedStatus === "selesai") {
            confirmDescription = `${selected.length} pelayanan terpilih akan dikembalikan ke proses.`
            confirmLabel = "Tandai proses"
        } else {
            confirmDescription = `${selected.length} pelayanan terpilih akan diubah statusnya: baris proses ditandai selesai, dan baris selesai dikembalikan ke proses.`
            confirmLabel = "Ubah status"
        }
    } else if (pendingAction?.type === "bulk-delete") {
        confirmTitle = `Hapus ${selected.length} pelayanan?`
        confirmDescription =
            "Semua pelayanan yang dipilih akan dihapus permanen. Tindakan ini tidak dapat dibatalkan."
        confirmLabel = "Hapus semua"
        confirmVariant = "destructive"
    }

    return (
        <div className="space-y-6">
            <div className="flex flex-wrap items-start justify-between gap-4">
                <div className="space-y-1.5">
                    <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">
                        Pelayanan
                    </h1>
                    <p className="max-w-2xl text-sm text-muted-foreground">
                        {total} pelayanan tersimpan dari semua tanggal. Cari,
                        filter, dan kelola permohonan pelayanan pengguna.
                        {truncated &&
                            ` Menampilkan ${entries.length} baris pertama; persempit filter untuk melihat sisanya.`}
                    </p>
                </div>
                <Button
                    variant="outline"
                    onClick={load}
                    disabled={loading}
                    aria-label="Muat ulang"
                >
                    <RefreshCw
                        className={cn("size-4", loading && "animate-spin")}
                    />
                    <span className="hidden sm:inline">Muat ulang</span>
                </Button>
            </div>

            {error && (
                <div
                    role="alert"
                    className="flex items-start gap-2 rounded-xl border border-destructive/20 bg-destructive/10 px-4 py-3 text-sm text-destructive"
                >
                    <AlertCircle className="mt-0.5 size-4 shrink-0" />
                    <span>{error}</span>
                </div>
            )}
            {notice && (
                <output className="flex items-start gap-2 rounded-xl border border-status-completed-border bg-status-completed-bg px-4 py-3 text-sm text-status-completed">
                    <CheckCircle2 className="mt-0.5 size-4 shrink-0" />
                    <span>{notice}</span>
                </output>
            )}

            <div className="grid gap-4 sm:grid-cols-3">
                <StatCard
                    label="Total Pelayanan"
                    value={visibleEntries.length}
                    icon={ClipboardList}
                    hint={
                        applied.status === "all"
                            ? `${total} pelayanan tersimpan`
                            : `${visibleEntries.length} dari ${entries.length} baris`
                    }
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
                        <Filter className="size-4 text-primary" />
                        Filter Data
                    </CardTitle>
                    <CardDescription>
                        Cari berdasarkan nama, email, atau nomor telepon, lalu
                        persempit dengan layanan, status, dan rentang tanggal.
                    </CardDescription>
                </CardHeader>
                <CardContent>
                    <form onSubmit={applyFilters} className="space-y-4">
                        <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-4">
                            <div className="space-y-1.5 md:col-span-2">
                                <Label
                                    htmlFor="filter-q"
                                    className="text-xs font-medium text-muted-foreground"
                                >
                                    Pencarian
                                </Label>
                                <div className="relative">
                                    <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
                                    <Input
                                        id="filter-q"
                                        className="pl-9"
                                        placeholder="Nama, email, telepon..."
                                        value={filters.q}
                                        onChange={(event) =>
                                            setFilters({
                                                ...filters,
                                                q: event.target.value,
                                            })
                                        }
                                    />
                                </div>
                            </div>

                            <div className="space-y-1.5">
                                <Label className="text-xs font-medium text-muted-foreground">
                                    Layanan
                                </Label>
                                <Select
                                    value={filters.service}
                                    onValueChange={(value) =>
                                        setFilters({
                                            ...filters,
                                            service: value,
                                        })
                                    }
                                >
                                    <SelectTrigger>
                                        <SelectValue placeholder="Layanan" />
                                    </SelectTrigger>
                                    <SelectContent className="admin-scope">
                                        <SelectItem value="all">
                                            Semua layanan
                                        </SelectItem>
                                        {SERVICES.map((service) => (
                                            <SelectItem
                                                key={service.value}
                                                value={service.value}
                                            >
                                                {service.label}
                                            </SelectItem>
                                        ))}
                                    </SelectContent>
                                </Select>
                            </div>

                            <div className="space-y-1.5">
                                <Label className="text-xs font-medium text-muted-foreground">
                                    Status
                                </Label>
                                <Select
                                    value={filters.status}
                                    onValueChange={(value) =>
                                        setFilters({
                                            ...filters,
                                            status: value,
                                        })
                                    }
                                >
                                    <SelectTrigger>
                                        <SelectValue placeholder="Status" />
                                    </SelectTrigger>
                                    <SelectContent className="admin-scope">
                                        <SelectItem value="all">
                                            Semua status
                                        </SelectItem>
                                        <SelectItem value="proses">
                                            Proses
                                        </SelectItem>
                                        <SelectItem value="selesai">
                                            Selesai
                                        </SelectItem>
                                    </SelectContent>
                                </Select>
                            </div>
                        </div>

                        <div className="grid items-end gap-3 sm:grid-cols-2 lg:grid-cols-4">
                            <div className="space-y-1.5">
                                <Label
                                    htmlFor="filter-from"
                                    className="text-xs font-medium text-muted-foreground"
                                >
                                    Dari
                                </Label>
                                <DatePicker
                                    id="filter-from"
                                    value={filters.from}
                                    onChange={(value) =>
                                        setFilters({
                                            ...filters,
                                            from: value,
                                        })
                                    }
                                    placeholder="Pilih tanggal"
                                    ariaLabel="Dari tanggal"
                                />
                            </div>

                            <div className="space-y-1.5">
                                <Label
                                    htmlFor="filter-to"
                                    className="text-xs font-medium text-muted-foreground"
                                >
                                    Sampai
                                </Label>
                                <DatePicker
                                    id="filter-to"
                                    value={filters.to}
                                    onChange={(value) =>
                                        setFilters({
                                            ...filters,
                                            to: value,
                                        })
                                    }
                                    placeholder="Pilih tanggal"
                                    ariaLabel="Sampai tanggal"
                                />
                            </div>

                            <div className="flex items-end gap-2 sm:col-span-2 lg:col-span-2">
                                <Button
                                    type="submit"
                                    className="flex-1 lg:flex-none"
                                    disabled={loading}
                                >
                                    Terapkan
                                </Button>
                                <Button
                                    type="button"
                                    variant="ghost"
                                    onClick={resetFilters}
                                    disabled={loading}
                                    className="flex-1 lg:flex-none"
                                >
                                    Reset
                                </Button>
                            </div>
                        </div>
                    </form>
                </CardContent>
            </Card>

            {selected.length > 0 && (
                <div className="flex flex-wrap items-center gap-2 rounded-xl border border-primary/20 bg-primary/5 px-4 py-3">
                    <span className="text-sm font-medium text-primary">
                        {selected.length} pelayanan dipilih
                    </span>
                    <div className="ml-auto flex flex-wrap items-center gap-2">
                        <Button
                            size="sm"
                            variant={
                                uniformSelectedStatus === "selesai"
                                    ? "outline"
                                    : "default"
                            }
                            disabled={bulkBusy || confirmBusy}
                            onClick={requestBulkUpdateStatus}
                        >
                            {uniformSelectedStatus === "selesai" ? (
                                <RotateCcw className="size-4" />
                            ) : (
                                <CheckCircle2 className="size-4" />
                            )}
                            {bulkStatusLabel}
                        </Button>
                        <Button
                            size="sm"
                            variant="destructive"
                            disabled={bulkBusy || confirmBusy}
                            onClick={requestBulkDelete}
                        >
                            <Trash2 className="size-4" />
                            Hapus
                        </Button>
                        <Button
                            size="icon"
                            variant="ghost"
                            disabled={bulkBusy}
                            onClick={clearSelection}
                            aria-label="Batalkan pilihan"
                            title="Batalkan pilihan"
                        >
                            <X className="size-4" />
                        </Button>
                    </div>
                </div>
            )}

            <DataTable<AppointmentDto>
                ref={tableRef}
                className="rdt-theme"
                theme={tableTheme}
                columns={columns}
                data={visibleEntries}
                keyField="id"
                ariaLabel="Daftar pelayanan"
                selectableRows
                selectableRowsHighlight
                onSelectedRowsChange={(state) =>
                    setSelected(state.selectedRows)
                }
                pagination
                paginationPerPage={10}
                paginationRowsPerPageOptions={ROWS_PER_PAGE_OPTIONS}
                paginationComponentOptions={PAGINATION_OPTIONS}
                localization={TABLE_LOCALIZATION}
                defaultSortFieldId="jadwal"
                defaultSortAsc={false}
                highlightOnHover
                responsive
                customStyles={TABLE_STYLES}
                progressPending={loading}
                progressComponent={
                    <span className="inline-flex items-center gap-2 py-8 text-sm text-muted-foreground">
                        <Loader2 className="size-4 animate-spin" />
                        Memuat data pelayanan...
                    </span>
                }
                noDataComponent={
                    <div className="flex flex-col items-center gap-2 px-4 py-12 text-center">
                        <span className="flex size-11 items-center justify-center rounded-full bg-muted">
                            <Search className="size-5 text-muted-foreground" />
                        </span>
                        <p className="text-sm font-medium">
                            Tidak ada pelayanan yang cocok.
                        </p>
                        <p className="text-xs text-muted-foreground">
                            Ubah kata kunci, status, atau rentang tanggal, lalu
                            terapkan kembali.
                        </p>
                    </div>
                }
            />

            <AppointmentDetailSheet
                entry={detailEntry}
                open={detailEntry !== null}
                onOpenChange={(open) => {
                    if (!open) setDetailId(null)
                }}
                busy={detailEntry ? busyId === detailEntry.id : false}
                onToggleStatus={toggleStatus}
                onDelete={remove}
            />

            <ConfirmDialog
                open={pendingAction !== null}
                onOpenChange={(open) => {
                    if (!open) setPendingAction(null)
                }}
                title={confirmTitle}
                description={confirmDescription}
                confirmLabel={confirmLabel}
                variant={confirmVariant}
                loading={confirmBusy}
                onConfirm={handleConfirm}
            />
        </div>
    )
}
