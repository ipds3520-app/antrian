"use client"

import { CalendarDays, ChevronLeft, ChevronRight } from "lucide-react"
import { useState } from "react"
import { Button } from "@/components/ui/button"
import {
    Dialog,
    DialogClose,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
    DialogTrigger,
} from "@/components/ui/dialog"
import { toDateKey } from "@/lib/antrian"
import { cn } from "@/lib/utils"

const MONTHS = [
    "Januari",
    "Februari",
    "Maret",
    "April",
    "Mei",
    "Juni",
    "Juli",
    "Agustus",
    "September",
    "Oktober",
    "November",
    "Desember",
]

const MONTHS_SHORT = [
    "Jan",
    "Feb",
    "Mar",
    "Apr",
    "Mei",
    "Jun",
    "Jul",
    "Agu",
    "Sep",
    "Okt",
    "Nov",
    "Des",
]

const WEEKDAYS = ["Sen", "Sel", "Rab", "Kam", "Jum", "Sab", "Min"]

function pad2(value: number): string {
    return String(value).padStart(2, "0")
}

function dateKey(year: number, monthIndex: number, day: number): string {
    return `${year}-${pad2(monthIndex + 1)}-${pad2(day)}`
}

function monthKey(year: number, monthIndex: number): string {
    return `${year}-${pad2(monthIndex + 1)}`
}

function parseDate(value: string) {
    const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value)
    if (!match) return null

    const year = Number(match[1])
    const monthIndex = Number(match[2]) - 1
    const day = Number(match[3])

    if (monthIndex < 0 || monthIndex > 11) return null
    if (day < 1 || day > daysInMonth(year, monthIndex)) return null

    return { year, monthIndex, day }
}

function parseMonth(value: string) {
    const match = /^(\d{4})-(\d{2})$/.exec(value)
    if (!match) return null

    const year = Number(match[1])
    const monthIndex = Number(match[2]) - 1

    if (monthIndex < 0 || monthIndex > 11) return null

    return { year, monthIndex }
}

function daysInMonth(year: number, monthIndex: number): number {
    return new Date(year, monthIndex + 1, 0).getDate()
}

function firstWeekdayOffset(year: number, monthIndex: number): number {
    const sundayFirst = new Date(year, monthIndex, 1).getDay()
    return (sundayFirst + 6) % 7
}

function todayParts(): { year: number; monthIndex: number; day: number } {
    const [year, month, day] = toDateKey().split("-").map(Number)
    return { year, monthIndex: month - 1, day }
}

function formatDateDisplay(value: string): string {
    const parsed = parseDate(value)
    if (!parsed) return ""

    return new Intl.DateTimeFormat("id-ID", {
        day: "2-digit",
        month: "short",
        year: "numeric",
    }).format(new Date(parsed.year, parsed.monthIndex, parsed.day))
}

function formatMonthDisplay(value: string): string {
    const parsed = parseMonth(value)
    if (!parsed) return ""

    return new Intl.DateTimeFormat("id-ID", {
        month: "long",
        year: "numeric",
    }).format(new Date(parsed.year, parsed.monthIndex, 1))
}

export interface DatePickerProps {
    id?: string
    value: string
    onChange: (value: string) => void
    mode?: "date" | "month"
    placeholder?: string
    clearable?: boolean
    ariaLabel?: string
    className?: string
}

export function DatePicker({
    id,
    value,
    onChange,
    mode = "date",
    placeholder,
    clearable = true,
    ariaLabel,
    className,
}: DatePickerProps) {
    const [open, setOpen] = useState(false)
    const [view, setView] = useState(() => {
        const parsed = mode === "date" ? parseDate(value) : parseMonth(value)
        if (parsed) {
            return { year: parsed.year, monthIndex: parsed.monthIndex }
        }

        const today = todayParts()
        return { year: today.year, monthIndex: today.monthIndex }
    })

    function handleOpenChange(nextOpen: boolean) {
        if (nextOpen) {
            const parsed =
                mode === "date" ? parseDate(value) : parseMonth(value)
            if (parsed) {
                setView({
                    year: parsed.year,
                    monthIndex: parsed.monthIndex,
                })
            } else {
                const today = todayParts()
                setView({ year: today.year, monthIndex: today.monthIndex })
            }
        }

        setOpen(nextOpen)
    }

    function moveMonth(offset: number) {
        setView((current) => {
            const next = new Date(current.year, current.monthIndex + offset, 1)
            return {
                year: next.getFullYear(),
                monthIndex: next.getMonth(),
            }
        })
    }

    function moveYear(offset: number) {
        setView((current) => ({
            year: current.year + offset,
            monthIndex: current.monthIndex,
        }))
    }

    const selectedDate = mode === "date" ? parseDate(value) : null
    const selectedMonth = mode === "month" ? parseMonth(value) : null
    const today = todayParts()

    const display =
        mode === "date" ? formatDateDisplay(value) : formatMonthDisplay(value)

    const offset = firstWeekdayOffset(view.year, view.monthIndex)
    const totalDays = daysInMonth(view.year, view.monthIndex)
    const cells: Array<number | null> = [
        ...Array<number | null>(offset).fill(null),
        ...Array.from({ length: totalDays }, (_, index) => index + 1),
    ]
    while (cells.length % 7 !== 0) cells.push(null)

    return (
        <Dialog open={open} onOpenChange={handleOpenChange}>
            <DialogTrigger asChild>
                <Button
                    id={id}
                    type="button"
                    variant="outline"
                    aria-label={ariaLabel}
                    className={cn(
                        "w-full justify-start gap-2 font-normal",
                        !display && "text-muted-foreground",
                        className,
                    )}
                >
                    <CalendarDays className="size-4 shrink-0" />
                    <span className="truncate">
                        {display ||
                            placeholder ||
                            (mode === "month"
                                ? "Pilih bulan"
                                : "Pilih tanggal")}
                    </span>
                </Button>
            </DialogTrigger>

            <DialogContent className="admin-scope max-w-[20rem] gap-3 bg-card">
                <DialogHeader>
                    <DialogTitle>
                        {mode === "month" ? "Pilih bulan" : "Pilih tanggal"}
                    </DialogTitle>
                    <DialogDescription>
                        Pilih periode pelayanan yang ingin ditampilkan.
                    </DialogDescription>
                </DialogHeader>

                <div className="flex items-center justify-between">
                    <Button
                        type="button"
                        variant="ghost"
                        size="icon"
                        aria-label={
                            mode === "month"
                                ? "Tahun sebelumnya"
                                : "Bulan sebelumnya"
                        }
                        onClick={() =>
                            mode === "month" ? moveYear(-1) : moveMonth(-1)
                        }
                    >
                        <ChevronLeft className="size-4" />
                    </Button>
                    <span className="text-sm font-semibold">
                        {mode === "month"
                            ? view.year
                            : `${MONTHS[view.monthIndex]} ${view.year}`}
                    </span>
                    <Button
                        type="button"
                        variant="ghost"
                        size="icon"
                        aria-label={
                            mode === "month"
                                ? "Tahun berikutnya"
                                : "Bulan berikutnya"
                        }
                        onClick={() =>
                            mode === "month" ? moveYear(1) : moveMonth(1)
                        }
                    >
                        <ChevronRight className="size-4" />
                    </Button>
                </div>

                {mode === "date" ? (
                    <div className="grid grid-cols-7 gap-1 text-center">
                        {WEEKDAYS.map((weekday) => (
                            <span
                                key={weekday}
                                className="py-1 text-[11px] font-medium text-muted-foreground"
                            >
                                {weekday}
                            </span>
                        ))}
                        {cells.map((day, index) => {
                            if (day === null) {
                                return (
                                    <span
                                        key={`empty-${view.year}-${view.monthIndex}-${index}`}
                                    />
                                )
                            }

                            const selected =
                                selectedDate?.year === view.year &&
                                selectedDate.monthIndex === view.monthIndex &&
                                selectedDate.day === day
                            const isToday =
                                today.year === view.year &&
                                today.monthIndex === view.monthIndex &&
                                today.day === day

                            return (
                                <button
                                    key={day}
                                    type="button"
                                    onClick={() => {
                                        onChange(
                                            dateKey(
                                                view.year,
                                                view.monthIndex,
                                                day,
                                            ),
                                        )
                                        setOpen(false)
                                    }}
                                    aria-label={`Pilih ${day} ${MONTHS[view.monthIndex]} ${view.year}`}
                                    aria-pressed={selected}
                                    className={cn(
                                        "mx-auto flex size-9 items-center justify-center rounded-lg text-sm transition-colors",
                                        selected
                                            ? "bg-primary font-semibold text-primary-foreground shadow-sm"
                                            : "text-foreground hover:bg-accent hover:text-accent-foreground",
                                        isToday &&
                                            !selected &&
                                            "font-semibold text-primary ring-1 ring-primary/40",
                                    )}
                                >
                                    {day}
                                </button>
                            )
                        })}
                    </div>
                ) : (
                    <div className="grid grid-cols-3 gap-2">
                        {MONTHS_SHORT.map((month, monthIndex) => {
                            const selected =
                                selectedMonth?.year === view.year &&
                                selectedMonth.monthIndex === monthIndex
                            const isCurrentMonth =
                                today.year === view.year &&
                                today.monthIndex === monthIndex

                            return (
                                <button
                                    key={month}
                                    type="button"
                                    onClick={() => {
                                        onChange(
                                            monthKey(view.year, monthIndex),
                                        )
                                        setOpen(false)
                                    }}
                                    aria-label={`Pilih ${MONTHS[monthIndex]} ${view.year}`}
                                    aria-pressed={selected}
                                    title={MONTHS[monthIndex]}
                                    className={cn(
                                        "rounded-lg px-2 py-2 text-sm transition-colors",
                                        selected
                                            ? "bg-primary font-semibold text-primary-foreground shadow-sm"
                                            : "text-foreground hover:bg-accent hover:text-accent-foreground",
                                        isCurrentMonth &&
                                            !selected &&
                                            "font-semibold text-primary ring-1 ring-primary/40",
                                    )}
                                >
                                    {month}
                                </button>
                            )
                        })}
                    </div>
                )}

                <DialogFooter className="flex-row items-center justify-between gap-2 sm:justify-between">
                    <div className="flex items-center gap-1">
                        <Button
                            type="button"
                            variant="ghost"
                            size="sm"
                            onClick={() => {
                                const current = todayParts()
                                if (mode === "month") {
                                    onChange(
                                        monthKey(
                                            current.year,
                                            current.monthIndex,
                                        ),
                                    )
                                } else {
                                    onChange(
                                        dateKey(
                                            current.year,
                                            current.monthIndex,
                                            current.day,
                                        ),
                                    )
                                }
                                setOpen(false)
                            }}
                        >
                            {mode === "month" ? "Bulan ini" : "Hari ini"}
                        </Button>
                        {clearable && value && (
                            <Button
                                type="button"
                                variant="ghost"
                                size="sm"
                                className="text-muted-foreground"
                                onClick={() => {
                                    onChange("")
                                    setOpen(false)
                                }}
                            >
                                Bersihkan
                            </Button>
                        )}
                    </div>
                    <DialogClose asChild>
                        <Button type="button" variant="outline" size="sm">
                            Tutup
                        </Button>
                    </DialogClose>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    )
}
