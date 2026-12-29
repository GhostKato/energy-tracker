import type { GroupSchedule, HourStatus } from "../types/schedule";

export interface ExportTableOptions {
  schedules: GroupSchedule[];
  regionLabel: string;
  dayTitle: string;
  dateLabel?: string;
  updatedAt?: string;
  isDark: boolean;
  selectedGroup?: string | null;
  currentHour?: number;
  isToday?: boolean;
  labels: {
    colGroup: string;
    updatedAt: string;
    legendYes: string;
    legendNo: string;
    legendFirst: string;
    legendSecond: string;
  };
  fileName: string;
}

function drawRoundedRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number,
) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.lineTo(x + w - r, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + r);
  ctx.lineTo(x + w, y + h - r);
  ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  ctx.lineTo(x + r, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - r);
  ctx.lineTo(x, y + r);
  ctx.quadraticCurveTo(x, y, x + r, y);
  ctx.closePath();
}

function drawBulbIcon(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  size: number,
  status: HourStatus,
) {
  ctx.save();
  ctx.translate(cx - size / 2, cy - size / 2);
  const scale = size / 24;
  ctx.scale(scale, scale);

  const bulbPath = new Path2D(
    "M9 21c0 .55.45 1 1 1h4c.55 0 1-.45 1-1v-1H9v1zm3-19C8.14 2 5 5.14 5 9c0 2.38 1.19 4.47 3 5.74V17c0 .55.45 1 1 1h6c.55 0 1-.45 1-1v-2.26c1.81-1.27 3-3.36 3-5.74 0-3.86-3.14-7-7-7z",
  );

  if (status === "no") {
    ctx.fillStyle = "rgba(255, 255, 255, 0.45)";
    ctx.fill(bulbPath);
    ctx.strokeStyle = "#f43f5e";
    ctx.lineWidth = 2.4;
    ctx.lineCap = "round";
    ctx.beginPath();
    ctx.moveTo(3, 3);
    ctx.lineTo(21, 21);
    ctx.stroke();
  } else {
    ctx.fillStyle = "#ffffff";
    ctx.fill(bulbPath);
  }

  ctx.restore();
}

function drawStatusCell(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  status: HourStatus,
) {
  const radius = 6;
  ctx.save();
  drawRoundedRect(ctx, x, y, w, h, radius);
  ctx.clip();

  if (status === "yes") {
    ctx.fillStyle = "#C9A227";
    ctx.fillRect(x, y, w, h);
  } else if (status === "no") {
    ctx.fillStyle = "#1e293b";
    ctx.fillRect(x, y, w, h);
  } else if (status === "first") {
    ctx.fillStyle = "#1e293b";
    ctx.fillRect(x, y, w / 2, h);
    ctx.fillStyle = "#C9A227";
    ctx.fillRect(x + w / 2, y, w / 2, h);
    ctx.fillStyle = "rgba(255, 255, 255, 0.25)";
    ctx.fillRect(x + w / 2 - 0.5, y, 1, h);
  } else if (status === "second") {
    ctx.fillStyle = "#C9A227";
    ctx.fillRect(x, y, w / 2, h);
    ctx.fillStyle = "#1e293b";
    ctx.fillRect(x + w / 2, y, w / 2, h);
    ctx.fillStyle = "rgba(255, 255, 255, 0.25)";
    ctx.fillRect(x + w / 2 - 0.5, y, 1, h);
  } else {
    ctx.fillStyle = "#e2e8f0";
    ctx.fillRect(x, y, w, h);
  }

  drawBulbIcon(ctx, x + w / 2, y + h / 2, Math.min(w, h) * 0.56, status);
  ctx.restore();
}

export function exportScheduleTableToPng(options: ExportTableOptions) {
  const {
    schedules,
    regionLabel,
    dayTitle,
    dateLabel,
    updatedAt,
    isDark,
    selectedGroup,
    currentHour,
    isToday,
    labels,
    fileName,
  } = options;

  const padding = 24;
  const topBannerHeight = 56;
  const groupColWidth = 74;
  const hourColWidth = 48;
  const tableHeaderHeight = 58;
  const rowHeight = 40;
  const legendHeight = 48;
  const outerRadius = 20;

  const tableWidth = groupColWidth + 24 * hourColWidth;
  const tableHeight =
    tableHeaderHeight + schedules.length * rowHeight + legendHeight;

  const canvasWidth = tableWidth + padding * 2;
  const canvasHeight = topBannerHeight + tableHeight + padding * 2;

  const dpr = 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvasWidth * dpr;
  canvas.height = canvasHeight * dpr;

  const ctx = canvas.getContext("2d");
  if (!ctx) return;
  ctx.scale(dpr, dpr);

  const palette = isDark
    ? {
        outerBg: "#020617",
        cardBg: "#0f172a",
        headerBg: "#090d16",
        groupHeaderBg: "#090d16",
        border: "#1e293b",
        rowDivider: "#1e293b",
        textPrimary: "#f8fafc",
        textSecondary: "#94a3b8",
        emeraldBg: "#059669",
        emeraldRowTint: "rgba(6, 78, 59, 0.55)",
      }
    : {
        outerBg: "#f1f5f9",
        cardBg: "#ffffff",
        headerBg: "#f8fafc",
        groupHeaderBg: "#f1f5f9",
        border: "#e2e8f0",
        rowDivider: "#f1f5f9",
        textPrimary: "#0f172a",
        textSecondary: "#475569",
        emeraldBg: "#059669",
        emeraldRowTint: "#a7f3d0",
      };

  ctx.save();
  drawRoundedRect(ctx, 0, 0, canvasWidth, canvasHeight, outerRadius);
  ctx.clip();

  // Внешний фон
  ctx.fillStyle = palette.outerBg;
  ctx.fillRect(0, 0, canvasWidth, canvasHeight);

  const titleY = padding + 24;
  ctx.font = "800 20px system-ui, -apple-system, sans-serif";
  ctx.fillStyle = palette.textPrimary;
  ctx.textAlign = "left";
  ctx.textBaseline = "middle";
  const mainTitle = `EnergyTracker • ${regionLabel} (${dayTitle}${dateLabel ? ` • ${dateLabel}` : ""})`;
  ctx.fillText(mainTitle, padding, titleY);

  if (updatedAt) {
    ctx.font = "600 13px system-ui, -apple-system, sans-serif";
    ctx.fillStyle = palette.textSecondary;
    ctx.textAlign = "right";
    ctx.fillText(
      `${labels.updatedAt}: ${updatedAt}`,
      canvasWidth - padding,
      titleY,
    );
  }

  const tableX = padding;
  const tableY = padding + topBannerHeight;

  ctx.save();
  drawRoundedRect(ctx, tableX, tableY, tableWidth, tableHeight, 12);
  ctx.fillStyle = palette.cardBg;
  ctx.fill();
  ctx.clip();

  ctx.fillStyle = palette.headerBg;
  ctx.fillRect(tableX, tableY, tableWidth, tableHeaderHeight);

  ctx.fillStyle = palette.groupHeaderBg;
  ctx.fillRect(tableX, tableY, groupColWidth, tableHeaderHeight);

  ctx.font = "700 12px system-ui, -apple-system, sans-serif";
  ctx.fillStyle = palette.textSecondary;
  ctx.textAlign = "left";
  ctx.textBaseline = "middle";
  ctx.fillText(labels.colGroup, tableX + 12, tableY + tableHeaderHeight / 2);

  ctx.strokeStyle = palette.border;
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(tableX + groupColWidth, tableY);
  ctx.lineTo(tableX + groupColWidth, tableY + tableHeight - legendHeight);
  ctx.stroke();

  for (let h = 0; h < 24; h++) {
    const colX = tableX + groupColWidth + h * hourColWidth;
    const isCurrentH = Boolean(isToday && currentHour === h);

    if (isCurrentH) {
      ctx.fillStyle = palette.emeraldBg;
      ctx.fillRect(colX, tableY, hourColWidth, tableHeaderHeight);
    }

    const label = `${String(h).padStart(2, "0")}-${String(h + 1).padStart(2, "0")}`;
    ctx.save();
    ctx.translate(colX + hourColWidth / 2, tableY + tableHeaderHeight / 2);
    ctx.rotate(-Math.PI / 4);
    ctx.font = "700 11px system-ui, -apple-system, sans-serif";
    ctx.fillStyle = isCurrentH ? "#ffffff" : palette.textSecondary;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(label, 0, 0);
    ctx.restore();

    if (h < 23) {
      ctx.strokeStyle = palette.border;
      ctx.beginPath();
      ctx.moveTo(colX + hourColWidth, tableY);
      ctx.lineTo(colX + hourColWidth, tableY + tableHeaderHeight);
      ctx.stroke();
    }
  }

  ctx.strokeStyle = palette.border;
  ctx.beginPath();
  ctx.moveTo(tableX, tableY + tableHeaderHeight);
  ctx.lineTo(tableX + tableWidth, tableY + tableHeaderHeight);
  ctx.stroke();

  schedules.forEach((group, rowIdx) => {
    const rowY = tableY + tableHeaderHeight + rowIdx * rowHeight;
    const isRowSelected = Boolean(isToday && selectedGroup === group.id);

    if (isRowSelected) {
      ctx.fillStyle = palette.emeraldRowTint;
      ctx.fillRect(tableX, rowY, tableWidth, rowHeight);
      ctx.fillStyle = palette.emeraldBg;
      ctx.fillRect(tableX, rowY, groupColWidth, rowHeight);
    }

    ctx.font = "800 13px system-ui, -apple-system, sans-serif";
    ctx.fillStyle = isRowSelected ? "#ffffff" : palette.textPrimary;
    ctx.textAlign = "left";
    ctx.textBaseline = "middle";
    ctx.fillText(group.id, tableX + 12, rowY + rowHeight / 2);

    for (let h = 0; h < 24; h++) {
      const colX = tableX + groupColWidth + h * hourColWidth;
      const isColSelected = Boolean(isToday && currentHour === h);

      if (isColSelected && !isRowSelected) {
        ctx.fillStyle = palette.emeraldRowTint;
        ctx.fillRect(colX, rowY, hourColWidth, rowHeight);
      }

      const st = group.hours[h] ?? "yes";
      drawStatusCell(
        ctx,
        colX + 4,
        rowY + 4,
        hourColWidth - 8,
        rowHeight - 8,
        st,
      );
    }

    ctx.strokeStyle = palette.rowDivider;
    ctx.beginPath();
    ctx.moveTo(tableX, rowY + rowHeight);
    ctx.lineTo(tableX + tableWidth, rowY + rowHeight);
    ctx.stroke();
  });

  const legendY = tableY + tableHeaderHeight + schedules.length * rowHeight;
  ctx.fillStyle = palette.headerBg;
  ctx.fillRect(tableX, legendY, tableWidth, legendHeight);

  ctx.strokeStyle = palette.border;
  ctx.beginPath();
  ctx.moveTo(tableX, legendY);
  ctx.lineTo(tableX + tableWidth, legendY);
  ctx.stroke();

  const legendItems: Array<{ status: HourStatus; text: string }> = [
    { status: "yes", text: labels.legendYes },
    { status: "first", text: labels.legendFirst },
    { status: "second", text: labels.legendSecond },
    { status: "no", text: labels.legendNo },
  ];

  let cursorX = tableX + 16;
  const iconSize = 22;
  ctx.font = "600 12px system-ui, -apple-system, sans-serif";
  ctx.textAlign = "left";
  ctx.textBaseline = "middle";

  for (const item of legendItems) {
    drawStatusCell(
      ctx,
      cursorX,
      legendY + (legendHeight - iconSize) / 2,
      iconSize,
      iconSize,
      item.status,
    );
    cursorX += iconSize + 8;
    ctx.fillStyle = palette.textSecondary;
    ctx.fillText(item.text, cursorX, legendY + legendHeight / 2);
    cursorX += ctx.measureText(item.text).width + 26;
  }

  ctx.restore();

  drawRoundedRect(ctx, tableX, tableY, tableWidth, tableHeight, 12);
  ctx.strokeStyle = palette.border;
  ctx.lineWidth = 1;
  ctx.stroke();

  drawRoundedRect(
    ctx,
    0.5,
    0.5,
    canvasWidth - 1,
    canvasHeight - 1,
    outerRadius,
  );
  ctx.strokeStyle = palette.border;
  ctx.lineWidth = 1;
  ctx.stroke();

  ctx.restore();

  canvas.toBlob(async (blob) => {
    if (!blob) return;

    const file = new File([blob], fileName, { type: "image/png" });
    const isMobile = /iPhone|iPad|iPod|Android/i.test(navigator.userAgent);

    if (
      isMobile &&
      typeof navigator.share === "function" &&
      navigator.canShare?.({ files: [file] })
    ) {
      try {
        await navigator.share({
          files: [file],
          title: fileName,
        });
        return;
      } catch (err: any) {
        if (err?.name === "AbortError") return;
      }
    }

    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.download = fileName;
    link.href = url;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    setTimeout(() => URL.revokeObjectURL(url), 10000);
  }, "image/png");
}
