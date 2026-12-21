"use client";

import { useReportWebVitals } from "next/web-vitals";
import { track } from "@/lib/analytics";

type ReportWebVitals = Parameters<typeof useReportWebVitals>[0];

const report: ReportWebVitals = (metric) => {
  if (!["LCP", "CLS", "INP"].includes(metric.name)) return;

  // A metric may arrive after the visitor navigates to a different page.
  const initialNavigation = performance.getEntriesByType("navigation")[0];
  const url = metric.navigationURL || initialNavigation?.name || window.location.href;
  const pagePath = new URL(url, window.location.origin).pathname;

  track("web_vital", {
    page_path: pagePath,
    metric: metric.name,
    value: metric.value,
    unit: metric.name === "CLS" ? "score" : "ms",
    rating: metric.rating,
    metric_id: metric.id,
    navigation_type: metric.navigationType,
  }, { beacon: true });
};

export function WebVitals() {
  useReportWebVitals(report);
  return null;
}
