import React from "react";
export default function StatusBadge({ status }){
  const map = {
    paid: "bg-emerald-500/15 border-emerald-500/30 text-emerald-200",
    unpaid: "bg-amber-500/15 border-amber-500/30 text-amber-200",
    overdue: "bg-rose-500/15 border-rose-500/30 text-rose-200",
  };
  return <span className={"px-2 py-1 rounded-full text-xs border "+(map[status]||map.unpaid)}>{status}</span>
}
