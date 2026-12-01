import type { Localization, TableStyles } from "react-data-table-component"

export const ROWS_PER_PAGE_OPTIONS = [10, 25, 50, 100]

export const TABLE_THEME: Record<string, string> = {
    "--rdt-color-primary": "var(--table-primary)",
    "--rdt-color-text-primary": "var(--foreground)",
    "--rdt-color-text-secondary": "var(--muted-foreground)",
    "--rdt-color-text-disabled":
        "color-mix(in oklab, var(--muted-foreground) 45%, transparent)",
    "--rdt-color-bg": "var(--card)",
    "--rdt-color-header-bg": "var(--muted)",
    "--rdt-color-footer-bg": "var(--card)",
    "--rdt-color-context-bg": "var(--primary)",
    "--rdt-color-context-text": "var(--primary-foreground)",
    "--rdt-color-divider": "var(--border)",
    "--rdt-color-btn": "var(--muted-foreground)",
    "--rdt-color-btn-focus": "var(--accent)",
    "--rdt-color-btn-hover": "var(--accent)",
    "--rdt-color-btn-disabled":
        "color-mix(in oklab, var(--muted-foreground) 45%, transparent)",
    "--rdt-color-selected":
        "color-mix(in oklab, var(--primary) 14%, var(--card))",
    "--rdt-color-selected-text": "var(--foreground)",
    "--rdt-color-highlight":
        "color-mix(in oklab, var(--primary) 8%, var(--card))",
    "--rdt-color-highlight-text": "var(--foreground)",
    "--rdt-color-striped": "var(--muted)",
    "--rdt-color-striped-text": "var(--foreground)",
    "--rdt-color-scrollbar-thumb": "var(--border)",
    "--rdt-color-pin-border": "var(--border)",
    "--rdt-border-radius": "0.75rem",
    "--rdt-checkbox-size": "18px",
    "--rdt-row-height": "60px",
    "--rdt-header-height": "50px",
    "--rdt-cell-padding-x": "18px",
    "--rdt-font-size": "0.875rem",
    "--rdt-font-size-header": "0.7rem",
    "--rdt-icon-size": "18px",
}

export const TABLE_STYLES: TableStyles = {
    table: { style: { backgroundColor: "transparent" } },
    responsiveWrapper: {
        style: {
            backgroundColor: "var(--card)",
            border: "1px solid var(--border)",
            borderBottom: "none",
            borderTopLeftRadius: "1rem",
            borderTopRightRadius: "1rem",
        },
    },
    headRow: {
        style: {
            backgroundColor: "var(--muted)",
            borderBottom: "1px solid var(--border)",
            borderTopLeftRadius: "1rem",
            borderTopRightRadius: "1rem",
        },
    },
    headCells: {
        style: {
            fontSize: "0.7rem",
            fontWeight: 700,
            letterSpacing: "0.05em",
            textTransform: "uppercase",
            color: "var(--muted-foreground)",
        },
    },
    cells: {
        style: {
            paddingTop: "0.55rem",
            paddingBottom: "0.55rem",
        },
    },
    rows: {
        style: {
            minHeight: "60px",
        },
    },
    pagination: {
        style: {
            border: "1px solid var(--border)",
            borderBottomLeftRadius: "1rem",
            borderBottomRightRadius: "1rem",
            backgroundColor: "var(--card)",
            minHeight: "58px",
        },
    },
    noData: {
        style: {
            backgroundColor: "var(--card)",
        },
    },
}

export const TABLE_LOCALIZATION: Localization = {
    pagination: {
        navigationAriaLabel: "Navigasi halaman",
        firstPageAriaLabel: "Halaman pertama",
        previousPageAriaLabel: "Halaman sebelumnya",
        nextPageAriaLabel: "Halaman berikutnya",
        lastPageAriaLabel: "Halaman terakhir",
    },
    filter: {
        filterColumnAriaLabel: "Filter kolom",
        filterActiveAriaLabel: "Filter aktif",
        filterPanelAriaLabel: "Panel filter",
        operatorAriaLabel: "Operator",
        valuePlaceholder: "Ketik nilai...",
        valueAriaLabel: "Nilai filter",
        value2Placeholder: "Ketik nilai...",
        value2AriaLabel: "Nilai filter kedua",
        betweenSeparatorText: "sampai",
        removeConditionAriaLabel: "Hapus kondisi",
        addConditionAriaLabel: "Tambah kondisi",
        addConditionLabel: "Tambah kondisi",
        clearLabel: "Bersihkan",
        applyLabel: "Terapkan",
        andLabel: "DAN",
        orLabel: "ATAU",
        selectAllLabel: "Pilih semua",
        selectAllFilteredAriaLabel: "Pilih semua hasil filter",
        blanksLabel: "(kosong)",
        searchPlaceholder: "Cari...",
        searchAriaLabel: "Cari nilai",
        noMatchesText: "Tidak ada kecocokan",
        operators: {
            contains: "Mengandung",
            notContains: "Tidak mengandung",
            equals: "Sama dengan",
            notEquals: "Tidak sama dengan",
            startsWith: "Diawali",
            endsWith: "Diakhiri",
            blank: "Kosong",
            notBlank: "Tidak kosong",
        },
    },
}

export const PAGINATION_OPTIONS = {
    rowsPerPageText: "Baris per halaman",
    rangeSeparatorText: "dari",
    selectAllRowsItem: true,
    selectAllRowsItemText: "Semua",
}
