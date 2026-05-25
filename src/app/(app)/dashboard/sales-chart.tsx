"use client"

import { useMemo } from "react"
import { format, eachDayOfInterval, subDays } from "date-fns"
import { ptBR } from "date-fns/locale"
import {
  CartesianGrid,
  Legend,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts"

import { formatBRL } from "@/lib/format"

interface Row {
  total: number | string
  channel: "proprio" | "parceiro"
  created_at: string
}

export function SalesChart({ data }: { data: Row[] }) {
  const series = useMemo(() => {
    const days = eachDayOfInterval({
      start: subDays(new Date(), 29),
      end: new Date(),
    })

    const byDay = new Map<
      string,
      { date: string; proprio: number; parceiro: number; label: string }
    >()
    for (const day of days) {
      const key = format(day, "yyyy-MM-dd")
      byDay.set(key, {
        date: key,
        proprio: 0,
        parceiro: 0,
        label: format(day, "dd/MM"),
      })
    }

    for (const row of data) {
      const key = format(new Date(row.created_at), "yyyy-MM-dd")
      const bucket = byDay.get(key)
      if (!bucket) continue
      bucket[row.channel] += Number(row.total)
    }

    return Array.from(byDay.values())
  }, [data])

  return (
    <ResponsiveContainer width="100%" height="100%">
      <LineChart data={series}>
        <CartesianGrid strokeDasharray="3 3" className="stroke-border" />
        <XAxis
          dataKey="label"
          fontSize={11}
          interval="preserveStartEnd"
          tick={{ fill: "currentColor" }}
        />
        <YAxis
          fontSize={11}
          tickFormatter={(v) => `R$ ${Math.round(v).toLocaleString("pt-BR")}`}
          tick={{ fill: "currentColor" }}
        />
        <Tooltip
          formatter={(value) => formatBRL(Number(value))}
          labelFormatter={(label) => `Dia ${String(label)}`}
          contentStyle={{
            background: "hsl(var(--popover, 0 0% 100%))",
            border: "1px solid hsl(var(--border))",
            borderRadius: 6,
            fontSize: 12,
          }}
        />
        <Legend />
        <Line
          type="monotone"
          dataKey="proprio"
          name="Próprio"
          stroke="#10b981"
          strokeWidth={2}
          dot={false}
        />
        <Line
          type="monotone"
          dataKey="parceiro"
          name="Parceiro"
          stroke="#6366f1"
          strokeWidth={2}
          dot={false}
        />
      </LineChart>
    </ResponsiveContainer>
  )
}

// Re-export para suprimir warning sobre o locale ptBR não usado em runtime
export const _locale = ptBR
