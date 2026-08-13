"use client";

import { useEffect, useRef } from "react";
import { createChart, CandlestickSeries, LineSeries, HistogramSeries, type IChartApi, ColorType } from "lightweight-charts";
import type { Candle, IndicatorSeries } from "@/lib/types";

interface Props {
  candles: Candle[];
  indicators?: IndicatorSeries;
  showVolume?: boolean;
  height?: number;
}

export default function CandlestickChart({ candles, indicators, showVolume = true, height = 420 }: Props) {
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
      timeScale: { borderColor: gridColor, timeVisible: false },
      rightPriceScale: { borderColor: gridColor },
      crosshair: { mode: 0 },
    });
    chartRef.current = chart;

    const candleSeries = chart.addSeries(CandlestickSeries, {
      upColor: "#16a34a",
      downColor: "#dc2626",
      borderVisible: false,
      wickUpColor: "#16a34a",
      wickDownColor: "#dc2626",
    });
    candleSeries.setData(
      candles.map((c) => ({ time: c.time, open: c.open, high: c.high, low: c.low, close: c.close }))
    );

    if (showVolume) {
      const volumeSeries = chart.addSeries(HistogramSeries, {
        priceFormat: { type: "volume" },
        priceScaleId: "volume",
      });
      volumeSeries.priceScale().applyOptions({ scaleMargins: { top: 0.85, bottom: 0 } });
      volumeSeries.setData(
        candles.map((c) => ({
          time: c.time,
          value: c.volume,
          color: c.close >= c.open ? "rgba(22,163,74,0.5)" : "rgba(220,38,38,0.5)",
        }))
      );
    }

    if (indicators) {
      const addLine = (values: (number | null)[], color: string) => {
        const series = chart.addSeries(LineSeries, { color, lineWidth: 2 });
        const data = candles
          .map((c, i) => ({ time: c.time, value: values[i] }))
          .filter((d): d is { time: string; value: number } => d.value != null);
        series.setData(data);
      };
      addLine(indicators.sma20, "#2563eb");
      addLine(indicators.sma50, "#f59e0b");
      addLine(indicators.sma200, "#a855f7");
    }

    chart.timeScale().fitContent();

    const handleResize = () => {
      if (containerRef.current) {
        chart.applyOptions({ width: containerRef.current.clientWidth });
      }
    };
    window.addEventListener("resize", handleResize);

    return () => {
      window.removeEventListener("resize", handleResize);
      chart.remove();
      chartRef.current = null;
    };
  }, [candles, indicators, showVolume, height]);

  return (
    <div className="w-full">
      <div ref={containerRef} className="w-full" />
      {indicators && (
        <div className="mt-2 flex flex-wrap gap-4 text-xs text-slate-500 dark:text-slate-400">
          <span className="flex items-center gap-1.5"><span className="h-0.5 w-4 bg-blue-600 inline-block" /> SMA 20</span>
          <span className="flex items-center gap-1.5"><span className="h-0.5 w-4 bg-amber-500 inline-block" /> SMA 50</span>
          <span className="flex items-center gap-1.5"><span className="h-0.5 w-4 bg-purple-500 inline-block" /> SMA 200</span>
        </div>
      )}
    </div>
  );
}
