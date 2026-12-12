"use client";

import { Download, Printer } from "lucide-react";

export function ReportTools({ tableId, filename }: { tableId: string; filename: string }) {
  const exportCsv = () => {
    const table = document.getElementById(tableId);
    if (!table) return;
    const rows = Array.from(table.querySelectorAll("tr"));
    const csv = rows
      .map((row) =>
        Array.from(row.querySelectorAll("th, td"))
          .map((cell) => {
            let text = cell.textContent?.replace(/\s+/g, " ").trim() ?? "";
            text = text.replace(/"/g, '""');
            return `"${text}"`;
          })
          .join(",")
      )
      .join("\n");
    const blob = new Blob(["\uFEFF" + csv], { type: "text/csv;charset=utf-8;" });
    const link = document.createElement("a");
    link.href = URL.createObjectURL(blob);
    link.download = `${filename}.csv`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(link.href);
  };

  const print = () => window.print();

  return (
    <div className="flex gap-2 print:hidden">
      <button onClick={exportCsv} className="btn-secondary text-xs px-3 py-1.5 flex items-center gap-1.5">
        <Download className="w-3.5 h-3.5" />
        Export CSV
      </button>
      <button onClick={print} className="btn-secondary text-xs px-3 py-1.5 flex items-center gap-1.5">
        <Printer className="w-3.5 h-3.5" />
        Print
      </button>
    </div>
  );
}
