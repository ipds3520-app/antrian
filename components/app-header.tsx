"use client"

import {
    Bell,
    ChevronDown,
    LayoutDashboard,
    LogOut,
    ShieldCheck,
} from "lucide-react"
import Link from "next/link"
import { useEffect, useRef, useState } from "react"
import { ConfirmDialog } from "@/components/confirm-dialog"
import { ThemeToggle } from "@/components/theme-toggle"
import { Button } from "@/components/ui/button"
import { cn } from "@/lib/utils"

function initialsFor(name: string): string {
    const parts = name.trim().split(/\s+/).filter(Boolean)
    if (parts.length === 0) return "A"

    return parts
        .slice(0, 2)
        .map((part) => part[0])
        .join("")
        .toUpperCase()
}

export function AppHeader({
    title,
    subtitle,
    userName,
    homeHref,
    logoutTo,
}: {
    title: string
    subtitle?: string
    userName: string
    homeHref: string
    logoutTo: string
}) {
    const [signOutOpen, setSignOutOpen] = useState(false)
    const [signingOut, setSigningOut] = useState(false)
    const [notificationsOpen, setNotificationsOpen] = useState(false)
    const [profileOpen, setProfileOpen] = useState(false)
    const notificationsRef = useRef<HTMLDivElement>(null)
    const profileRef = useRef<HTMLDivElement>(null)

    useEffect(() => {
        function handlePointerDown(event: PointerEvent) {
            const target = event.target as Node

            if (!notificationsRef.current?.contains(target)) {
                setNotificationsOpen(false)
            }
            if (!profileRef.current?.contains(target)) {
                setProfileOpen(false)
            }
        }

        function handleKeyDown(event: KeyboardEvent) {
            if (event.key === "Escape") {
                setNotificationsOpen(false)
                setProfileOpen(false)
            }
        }

        document.addEventListener("pointerdown", handlePointerDown)
        document.addEventListener("keydown", handleKeyDown)

        return () => {
            document.removeEventListener("pointerdown", handlePointerDown)
            document.removeEventListener("keydown", handleKeyDown)
        }
    }, [])

    async function handleSignOut() {
        setSigningOut(true)
        await fetch("/api/auth/session", { method: "DELETE" }).catch(() => null)
        window.location.assign(logoutTo)
    }

    return (
        <>
            <header className="sticky top-0 z-30 border-b border-border/60 bg-background/80 backdrop-blur-xl">
                <div className="mx-auto flex h-16 w-full max-w-[1440px] items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
                    <div className="flex min-w-0 items-center gap-3">
                        <Link
                            href={homeHref}
                            aria-hidden
                            tabIndex={-1}
                            className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-primary text-primary-foreground shadow-sm md:hidden"
                        >
                            <LayoutDashboard className="size-5" />
                        </Link>
                        <div className="min-w-0">
                            <Link
                                href={homeHref}
                                className="block truncate text-sm font-semibold leading-tight tracking-tight sm:text-[0.95rem]"
                            >
                                {title}
                            </Link>
                            {subtitle && (
                                <p className="hidden truncate text-xs text-muted-foreground sm:block">
                                    {subtitle}
                                </p>
                            )}
                        </div>
                    </div>

                    <div className="flex shrink-0 items-center gap-1">
                        <div ref={notificationsRef} className="relative">
                            <Button
                                variant="ghost"
                                size="icon"
                                aria-label="Notifikasi"
                                aria-expanded={notificationsOpen}
                                aria-haspopup="dialog"
                                onClick={() => {
                                    setNotificationsOpen((open) => !open)
                                    setProfileOpen(false)
                                }}
                            >
                                <Bell className="size-4" />
                            </Button>
                            {notificationsOpen && (
                                <div
                                    role="dialog"
                                    aria-label="Notifikasi"
                                    className="absolute top-full right-0 mt-2 w-72 rounded-xl border bg-popover p-4 text-popover-foreground shadow-xl"
                                >
                                    <p className="text-sm font-semibold">
                                        Notifikasi
                                    </p>
                                    <p className="mt-2 text-sm text-muted-foreground">
                                        Belum ada notifikasi baru.
                                    </p>
                                </div>
                            )}
                        </div>

                        <ThemeToggle />

                        <div ref={profileRef} className="relative ml-0.5">
                            <button
                                type="button"
                                aria-label="Menu profil admin"
                                aria-expanded={profileOpen}
                                aria-haspopup="menu"
                                onClick={() => {
                                    setProfileOpen((open) => !open)
                                    setNotificationsOpen(false)
                                }}
                                className="flex items-center gap-2 rounded-xl p-1 pr-2 transition-colors hover:bg-accent focus:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                            >
                                <span className="flex size-8 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-xs font-bold text-primary">
                                    {initialsFor(userName)}
                                </span>
                                <span className="hidden min-w-0 text-left lg:block">
                                    <span className="block max-w-36 truncate text-xs font-semibold">
                                        {userName}
                                    </span>
                                    <span className="block text-[0.65rem] text-muted-foreground">
                                        Administrator
                                    </span>
                                </span>
                                <ChevronDown
                                    className={cn(
                                        "hidden size-3.5 text-muted-foreground transition-transform lg:block",
                                        profileOpen && "rotate-180",
                                    )}
                                />
                            </button>

                            {profileOpen && (
                                <div
                                    role="menu"
                                    aria-label="Menu profil"
                                    className="absolute top-full right-0 mt-2 w-64 overflow-hidden rounded-xl border bg-popover text-popover-foreground shadow-xl"
                                >
                                    <div className="border-b px-4 py-3">
                                        <p className="truncate text-sm font-semibold">
                                            {userName}
                                        </p>
                                        <p className="mt-1 flex items-center gap-1.5 text-xs text-muted-foreground">
                                            <ShieldCheck className="size-3.5" />
                                            Administrator
                                        </p>
                                    </div>
                                    <button
                                        type="button"
                                        role="menuitem"
                                        onClick={() => {
                                            setProfileOpen(false)
                                            setSignOutOpen(true)
                                        }}
                                        className="flex w-full items-center gap-2 px-4 py-3 text-left text-sm font-medium text-destructive transition-colors hover:bg-destructive/10 focus:outline-none focus-visible:bg-destructive/10"
                                    >
                                        <LogOut className="size-4" />
                                        Keluar
                                    </button>
                                </div>
                            )}
                        </div>
                    </div>
                </div>
            </header>

            <ConfirmDialog
                open={signOutOpen}
                onOpenChange={setSignOutOpen}
                title="Keluar dari akun?"
                description="Anda akan keluar dari sesi admin ini dan perlu masuk kembali untuk mengelola pelayanan."
                confirmLabel="Keluar"
                cancelLabel="Batal"
                variant="destructive"
                loading={signingOut}
                onConfirm={handleSignOut}
            />
        </>
    )
}
