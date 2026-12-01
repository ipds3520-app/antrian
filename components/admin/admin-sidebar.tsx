"use client"

import {
    CalendarDays,
    ClipboardList,
    FileSpreadsheet,
    LayoutDashboard,
    PanelLeftClose,
    PanelLeftOpen,
} from "lucide-react"
import Link from "next/link"
import { usePathname } from "next/navigation"
import { cn } from "@/lib/utils"

const NAV_ITEMS = [
    {
        href: "/admin/today",
        label: "Antrean Hari Ini",
        shortLabel: "Hari Ini",
        icon: CalendarDays,
    },
    {
        href: "/admin/dashboard",
        label: "Pelayanan",
        shortLabel: "Pelayanan",
        icon: ClipboardList,
    },
    {
        href: "/admin/reports",
        label: "Laporan",
        shortLabel: "Laporan",
        icon: FileSpreadsheet,
    },
] as const

function isActive(pathname: string, href: string) {
    return pathname === href || pathname.startsWith(`${href}/`)
}

export function AdminSidebar({
    expanded,
    onToggle,
}: {
    expanded: boolean
    onToggle: () => void
}) {
    const pathname = usePathname()

    return (
        <>
            <aside
                className={cn(
                    "fixed top-4 bottom-4 left-4 z-40 hidden flex-col overflow-hidden rounded-2xl border border-border/70 bg-card/90 shadow-xl backdrop-blur-xl transition-[width] duration-300 ease-out md:flex",
                    expanded ? "w-[236px]" : "w-[76px]",
                )}
            >
                <div
                    className={cn(
                        "flex h-16 shrink-0 items-center border-b border-border/60 px-3",
                        expanded ? "justify-between gap-2" : "justify-center",
                    )}
                >
                    <Link
                        href="/admin/dashboard"
                        aria-label="Sistem Pelayanan Pengguna Data Statistik"
                        className={cn(
                            "flex min-w-0 items-center gap-3 rounded-xl focus:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                            expanded ? "flex-1" : "justify-center",
                        )}
                    >
                        <span className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-primary text-primary-foreground shadow-sm">
                            <LayoutDashboard className="size-5" />
                        </span>
                        {expanded && (
                            <span className="min-w-0">
                                <span className="block truncate text-sm font-semibold leading-tight">
                                    BPS
                                </span>
                                <span className="block truncate text-[0.68rem] text-muted-foreground">
                                    Pelayanan Data
                                </span>
                            </span>
                        )}
                    </Link>

                    {expanded && (
                        <button
                            type="button"
                            aria-label="Ciutkan navigasi"
                            title="Ciutkan navigasi"
                            onClick={onToggle}
                            className="flex size-8 shrink-0 items-center justify-center rounded-lg text-muted-foreground transition-colors hover:bg-accent hover:text-accent-foreground focus:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                        >
                            <PanelLeftClose className="size-4" />
                        </button>
                    )}
                </div>

                {!expanded && (
                    <button
                        type="button"
                        aria-label="Perluas navigasi"
                        title="Perluas navigasi"
                        onClick={onToggle}
                        className="mx-auto mt-3 flex size-8 items-center justify-center rounded-lg text-muted-foreground transition-colors hover:bg-accent hover:text-accent-foreground focus:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                    >
                        <PanelLeftOpen className="size-4" />
                    </button>
                )}

                <nav
                    aria-label="Navigasi admin"
                    className={cn(
                        "mt-4 flex flex-1 flex-col gap-1.5",
                        expanded ? "px-3" : "items-center px-2",
                    )}
                >
                    {NAV_ITEMS.map((item) => {
                        const active = isActive(pathname, item.href)
                        const Icon = item.icon

                        return (
                            <Link
                                key={item.href}
                                href={item.href}
                                aria-current={active ? "page" : undefined}
                                aria-label={item.label}
                                title={expanded ? undefined : item.label}
                                className={cn(
                                    "group relative flex h-11 items-center rounded-xl transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                                    expanded
                                        ? "gap-3 px-3"
                                        : "w-11 justify-center",
                                    active
                                        ? "bg-primary/10 text-primary"
                                        : "text-muted-foreground hover:bg-muted hover:text-foreground",
                                )}
                            >
                                <Icon className="size-5 shrink-0" />
                                {expanded && (
                                    <span className="truncate text-sm font-medium">
                                        {item.label}
                                    </span>
                                )}
                                {active && (
                                    <span className="absolute left-0 h-6 w-1 rounded-r-full bg-primary" />
                                )}
                            </Link>
                        )
                    })}
                </nav>
            </aside>

            <nav
                aria-label="Navigasi admin"
                className="fixed right-3 bottom-3 left-3 z-40 rounded-2xl border border-border/70 bg-card/95 px-2 pt-2 pb-[calc(0.5rem+env(safe-area-inset-bottom))] shadow-xl backdrop-blur-xl md:hidden"
            >
                <div className="mx-auto flex max-w-md items-center justify-around">
                    {NAV_ITEMS.map((item) => {
                        const active = isActive(pathname, item.href)
                        const Icon = item.icon

                        return (
                            <Link
                                key={item.href}
                                href={item.href}
                                aria-current={active ? "page" : undefined}
                                className={cn(
                                    "flex min-w-20 flex-col items-center gap-1 rounded-lg px-2 py-1.5 text-[0.65rem] font-medium transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                                    active
                                        ? "text-primary"
                                        : "text-muted-foreground hover:text-foreground",
                                )}
                            >
                                <Icon
                                    className={cn(
                                        "size-5",
                                        active && "drop-shadow-sm",
                                    )}
                                />
                                {item.shortLabel}
                            </Link>
                        )
                    })}
                </div>
            </nav>
        </>
    )
}
