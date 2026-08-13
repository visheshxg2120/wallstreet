"use client";

import { useEffect, useRef } from "react";
import { createChart, AreaSeries, type IChartApi, ColorType } from "lightweight-charts";
import type { FundNavPoint } from "@/lib/types";

export default function NavChart({ navHistory, height = 360 }: { navHistory: FundNavPoint[]; height?: number }) {
  const containerRef = useRef<HTMLDivElement>(null);
  const chartRef = useRef<IChartApi | null>(null);

  useEffect(() => {
    if (!containerRef.current) return;
    const isDark = typeof window !== "undefined" && window.matchMedia("(prefers-color-scheme: dark)").matches;
    const textColor = isDark ? "#cbd5e1" : "#334155";
    const gridColor = isDark ? "#1e293b" : "#e2e8f0";

    const chart = createChart(containerRef.current, {
      layout: { background: { type: ColorType.Solid, color: "transparent" }, textColor },
      grid: { vertLines: { color: gridColor }, horzLines: { color: gridColor } },
      width: containerRef.current.clientWidth,
      height,
      timeScale: { borderColor: gridColor },
      rightPriceScale: { borderColor: gridColor },
    });
    chartRef.current = chart;

    const series = chart.addSeries(AreaSeries, {
      lineColor: "#059669",
      topColor: "rgba(5,150,105,0.35)",
      bottomColor: "rgba(5,150,105,0.02)",
      lineWidth: 2,
    });
    series.setData(navHistory.map((p) => ({ time: p.date, value: p.nav })));
    chart.timeScale().fitContent();

    const handleResize = () => {
      if (containerRef.current) chart.applyOptions({ width: containerRef.current.clientWidth });
    };
    window.addEventListener("resize", handleResize);
    return () => {
      window.removeEventListener("resize", handleResize);
      chart.remove();
      chartRef.current = null;
    };
  }, [navHistory, height]);

  return <div ref={containerRef} className="w-full" />;
}
