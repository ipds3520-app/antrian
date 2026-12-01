"use client"

import { LogIn, ShieldCheck } from "lucide-react"
import Link from "next/link"
import { useEffect, useState } from "react"
import { Button } from "@/components/ui/button"
import {
    Card,
    CardContent,
    CardDescription,
    CardFooter,
    CardHeader,
    CardTitle,
} from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { apiRequest, handleApiError } from "@/lib/http"

export function AdminLoginForm() {
    const [email, setEmail] = useState("")
    const [password, setPassword] = useState("")
    const [error, setError] = useState("")
    const [loading, setLoading] = useState(false)

    useEffect(() => {
        if (!error) return
        const timer = setTimeout(() => setError(""), 5000)
        return () => clearTimeout(timer)
    }, [error])

    async function handleSubmit(event: React.FormEvent) {
        event.preventDefault()
        setError("")
        setLoading(true)

        try {
            await apiRequest("/api/admin/auth/login", {
                method: "POST",
                body: JSON.stringify({ email, password }),
            })

            window.location.assign("/admin/dashboard")
        } catch (error) {
            setError(handleApiError(error))
        } finally {
            setLoading(false)
        }
    }

    return (
        <Card className="border-border/70 shadow-xl shadow-primary/10">
            <CardHeader className="space-y-2 pt-8 text-center">
                <span className="mx-auto flex size-12 items-center justify-center rounded-xl bg-primary/10 text-primary ring-1 ring-primary/20">
                    <ShieldCheck className="size-6" />
                </span>
                <CardTitle className="text-2xl tracking-tight">
                    Masuk Admin
                </CardTitle>
                <CardDescription>
                    Kelola data pelayanan pengguna. Gunakan akun admin yang
                    terdaftar.
                </CardDescription>
            </CardHeader>
            <form onSubmit={handleSubmit}>
                <CardContent className="space-y-4 pt-2">
                    {error && (
                        <div
                            role="alert"
                            className="rounded-lg bg-destructive/10 p-3 text-sm text-destructive"
                        >
                            {error}
                        </div>
                    )}
                    <div className="space-y-2">
                        <Label htmlFor="admin-email">Email</Label>
                        <Input
                            id="admin-email"
                            type="email"
                            autoComplete="username"
                            placeholder="admin@example.com"
                            value={email}
                            onChange={(event) => setEmail(event.target.value)}
                            required
                        />
                    </div>
                    <div className="space-y-2">
                        <Label htmlFor="admin-password">Password</Label>
                        <Input
                            id="admin-password"
                            type="password"
                            autoComplete="current-password"
                            placeholder="Password admin"
                            value={password}
                            onChange={(event) =>
                                setPassword(event.target.value)
                            }
                            required
                        />
                    </div>
                </CardContent>
                <CardFooter className="flex flex-col gap-2 pt-6 pb-8">
                    <Button type="submit" className="w-full" disabled={loading}>
                        <LogIn className="size-4" />
                        {loading ? "Masuk..." : "Masuk"}
                    </Button>
                    <Button
                        asChild
                        variant="ghost"
                        className="w-full text-muted-foreground"
                    >
                        <Link href="/">Kembali ke Halaman Antrean</Link>
                    </Button>
                </CardFooter>
            </form>
        </Card>
    )
}
