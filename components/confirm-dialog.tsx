"use client"

import { AlertTriangle, HelpCircle, Loader2 } from "lucide-react"
import { Button } from "@/components/ui/button"
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from "@/components/ui/dialog"
import { cn } from "@/lib/utils"

export interface ConfirmDialogProps {
    open: boolean
    onOpenChange: (open: boolean) => void
    title: string
    description?: React.ReactNode
    confirmLabel?: string
    cancelLabel?: string
    variant?: "primary" | "destructive"
    loading?: boolean
    onConfirm: () => void | Promise<void>
}

export function ConfirmDialog({
    open,
    onOpenChange,
    title,
    description,
    confirmLabel = "Konfirmasi",
    cancelLabel = "Batal",
    variant = "primary",
    loading = false,
    onConfirm,
}: ConfirmDialogProps) {
    const destructive = variant === "destructive"
    const Icon = destructive ? AlertTriangle : HelpCircle

    return (
        <Dialog
            open={open}
            onOpenChange={(next) => {
                if (!loading) onOpenChange(next)
            }}
        >
            <DialogContent
                className="admin-scope max-w-md gap-5 rounded-2xl border-border/70 bg-card p-6 shadow-2xl"
                onEscapeKeyDown={(event) => {
                    if (loading) event.preventDefault()
                }}
            >
                <DialogHeader className="gap-3 text-left sm:text-left">
                    <span
                        className={cn(
                            "flex size-11 items-center justify-center rounded-xl ring-1",
                            destructive
                                ? "bg-destructive/10 text-destructive ring-destructive/20"
                                : "bg-primary/10 text-primary ring-primary/20",
                        )}
                    >
                        <Icon className="size-5" />
                    </span>
                    <div className="space-y-1.5">
                        <DialogTitle className="text-lg font-semibold tracking-tight">
                            {title}
                        </DialogTitle>
                        <DialogDescription>
                            {description ??
                                "Tindakan ini memerlukan konfirmasi Anda."}
                        </DialogDescription>
                    </div>
                </DialogHeader>

                <DialogFooter className="gap-2 sm:gap-2">
                    <Button
                        type="button"
                        variant="outline"
                        disabled={loading}
                        onClick={() => onOpenChange(false)}
                    >
                        {cancelLabel}
                    </Button>
                    <Button
                        type="button"
                        variant={destructive ? "destructive" : "default"}
                        disabled={loading}
                        onClick={() => onConfirm()}
                    >
                        {loading && <Loader2 className="size-4 animate-spin" />}
                        {confirmLabel}
                    </Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    )
}
