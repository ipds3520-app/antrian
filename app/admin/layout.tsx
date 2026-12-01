import type { Metadata } from "next"
import { redirect } from "next/navigation"
import { AdminShell } from "@/components/admin/admin-shell"
import { getCurrentUser } from "@/lib/session"

export const metadata: Metadata = {
    title: {
        default: "Sistem Pelayanan Pengguna Data Statistik",
        template: "%s · Sistem Pelayanan Pengguna Data Statistik",
    },
}

export default async function AdminLayout({
    children,
}: {
    children: React.ReactNode
}) {
    const user = await getCurrentUser()

    if (!user) redirect("/auth/admin")
    if (user.role !== "admin") redirect("/")

    return (
        <AdminShell
            title="Sistem Pelayanan Pengguna Data Statistik"
            subtitle="Kelola data pelayanan pengguna"
            userName={user.name}
            homeHref="/admin/dashboard"
            logoutTo="/auth/admin"
        >
            {children}
        </AdminShell>
    )
}
