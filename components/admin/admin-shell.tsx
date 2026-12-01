"use client"

import { useState } from "react"
import { AdminSidebar } from "@/components/admin/admin-sidebar"
import { AppHeader } from "@/components/app-header"
import { cn } from "@/lib/utils"

export function AdminShell({
    title,
    subtitle,
    userName,
    homeHref,
    logoutTo,
    children,
}: {
    title: string
    subtitle?: string
    userName: string
    homeHref: string
    logoutTo: string
    children: React.ReactNode
}) {
    const [expanded, setExpanded] = useState(false)

    return (
        <div className="admin-scope min-h-screen bg-background text-foreground">
            <AdminSidebar
                expanded={expanded}
                onToggle={() => setExpanded((current) => !current)}
            />
            <div
                className={cn(
                    "flex min-h-screen flex-col transition-[padding-left] duration-300 ease-out",
                    expanded ? "md:pl-[268px]" : "md:pl-[108px]",
                )}
            >
                <AppHeader
                    title={title}
                    subtitle={subtitle}
                    userName={userName}
                    homeHref={homeHref}
                    logoutTo={logoutTo}
                />
                <main className="mx-auto w-full max-w-[1440px] flex-1 px-4 pt-6 pb-28 sm:px-6 lg:px-8 lg:pt-8 lg:pb-10">
                    {children}
                </main>
            </div>
        </div>
    )
}
