import fs from "node:fs/promises";
import path from "node:path";
import { SpreadsheetFile, Workbook } from "@oai/artifact-tool";

const outputDir = path.resolve("outputs", "synthetic_experiment_reconstruction");
await fs.mkdir(outputDir, { recursive: true });

const sampleRateHz = 100;
const durationSeconds = 124;
const chartEndSeconds = 130;
const sampleCount = durationSeconds * sampleRateHz + 1;
const times = Array.from({ length: sampleCount }, (_, index) => index / sampleRateHz);

function createPchip(anchors) {
  const x = anchors.map(([time]) => time);
  const y = anchors.map(([, value]) => value);
  const h = x.slice(1).map((value, index) => value - x[index]);
  const delta = h.map((value, index) => (y[index + 1] - y[index]) / value);
  const slopes = new Array(x.length);
  slopes[0] = delta[0];
  slopes[slopes.length - 1] = delta.at(-1);
  for (let index = 1; index < x.length - 1; index += 1) {
    if (delta[index - 1] * delta[index] <= 0) {
      slopes[index] = 0;
    } else {
      const leftWeight = 2 * h[index] + h[index - 1];
      const rightWeight = h[index] + 2 * h[index - 1];
      slopes[index] = (leftWeight + rightWeight) / (
        leftWeight / delta[index - 1] + rightWeight / delta[index]
      );
    }
  }
  return (time) => {
    if (time <= x[0]) return y[0];
    if (time >= x.at(-1)) return y.at(-1);
    let upper = 1;
    while (x[upper] < time) upper += 1;
    const lower = upper - 1;
    const ratio = (time - x[lower]) / h[lower];
    const ratio2 = ratio * ratio;
    const ratio3 = ratio2 * ratio;
    return (
      (2 * ratio3 - 3 * ratio2 + 1) * y[lower]
      + (ratio3 - 2 * ratio2 + ratio) * h[lower] * slopes[lower]
      + (-2 * ratio3 + 3 * ratio2) * y[upper]
      + (ratio3 - ratio2) * h[lower] * slopes[upper]
    );
  };
}

function createRandom(seed) {
  let state = seed >>> 0;
  return () => {
    state = (1664525 * state + 1013904223) >>> 0;
    return state / 4294967296;
  };
}

function createCorrelatedNoise(length, seed, fastWeight = 0.35) {
  const random = createRandom(seed);
  let slow = 0;
  let fast = 0;
  return Array.from({ length }, () => {
    slow = 0.9985 * slow + 0.0015 * (random() * 2 - 1);
    fast = 0.965 * fast + 0.035 * (random() * 2 - 1);
    return slow * (1 - fastWeight) + fast * fastWeight;
  });
}

function round(value, digits = 6) {
  return Number(value.toFixed(digits));
}

const position6Trend = createPchip([
  [0, 0.004], [2, 0.019], [5, 0.029], [8, 0.045], [15, 0.049],
  [25, 0.048], [36, 0.046], [45, 0.053], [53, 0.071], [65, 0.075],
  [70, 0.079], [74, 0.091], [82, 0.092], [86, 0.096], [90, 0.100],
  [100, 0.098], [112, 0.096], [124, 0.093],
]);
const position4GapTrend = createPchip([
  [0, 0.003], [5, 0.010], [12, 0.014], [25, 0.011], [40, 0.008],
  [55, 0.007], [68, 0.008], [72, 0.054], [80, 0.055], [84, 0.056],
  [88, 0.081], [90, 0.145], [100, 0.139], [112, 0.128], [124, 0.119],
]);
const position2GapTrend = createPchip([
  [0, 0.003], [5, 0.011], [12, 0.015], [25, 0.010], [40, 0.007],
  [55, 0.006], [68, 0.005], [72, 0.010], [80, 0.008], [84, 0.007],
  [88, 0.012], [90, 0.030], [100, 0.034], [112, 0.036], [124, 0.038],
]);
const speed6Trend = createPchip([
  [0, 0.003], [1, 0.012], [2, 0.019], [4, 0.025], [6, 0.036],
  [8, 0.034], [12, 0.029], [20, 0.026], [32, 0.023], [42, 0.022],
  [52, 0.024], [65, 0.024], [69, 0.025], [72, 0.036], [80, 0.035],
  [84, 0.033], [88, 0.040], [90, 0.040], [100, 0.040], [112, 0.0395],
  [124, 0.039],
]);
const speed4GapTrend = createPchip([
  [0, 0.002], [3, 0.005], [6, 0.008], [10, 0.007], [20, 0.005],
  [40, 0.003], [65, 0.0015], [69, 0.002], [72, 0.014], [80, 0.013],
  [84, 0.014], [88, 0.025], [90, 0.034], [100, 0.033], [112, 0.030],
  [124, 0.029],
]);
const speed2GapTrend = createPchip([
  [0, 0.002], [3, 0.004], [6, 0.007], [10, 0.006], [20, 0.004],
  [40, 0.002], [65, 0.001], [72, 0.0015], [84, 0.0015], [88, 0.003],
  [90, 0.009], [100, 0.010], [124, 0.010],
]);
const commonPositionNoise = createCorrelatedNoise(sampleCount, 101);
const independentPositionNoise = createCorrelatedNoise(sampleCount, 211, 0.55);
const commonSpeedNoise = createCorrelatedNoise(sampleCount, 307);
const independentSpeedNoise = createCorrelatedNoise(sampleCount, 401, 0.55);

const rows = times.map((time, index) => {
  const startupPositionFactor = 1 + 2.2 * Math.exp(-time / 8);
  const startupSpeedFactor = 1 + 4.0 * Math.exp(-time / 7);
  const positionNoise = commonPositionNoise[index] * 0.0100 * startupPositionFactor;
  const speedNoise = commonSpeedNoise[index] * 0.0055 * startupSpeedFactor;
  const position6 = position6Trend(time) + positionNoise;
  const position4Gap = Math.max(0.002, position4GapTrend(time) + independentPositionNoise[index] * 0.0010);
  const position2Gap = Math.max(0.002, position2GapTrend(time) - independentPositionNoise[index] * 0.0006);
  const speed6 = speed6Trend(time) + speedNoise;
  const speed4Gap = Math.max(0.001, speed4GapTrend(time) + independentSpeedNoise[index] * 0.0006);
  const speed2Gap = Math.max(0.001, speed2GapTrend(time) - independentSpeedNoise[index] * 0.0004);
  const position4 = position6 + position4Gap;
  const position2 = position4 + position2Gap;
  const speed4 = speed6 + speed4Gap;
  const speed2 = speed4 + speed2Gap;
  return [
    round(time, 2),
    round(position2),
    round(position4),
    round(position6),
    round(speed2),
    round(speed4),
    round(speed6),
  ];
});

const headers = [
  "Time_s",
  "Position_RMSE_volume_2",
  "Position_RMSE_volume_4",
  "Position_RMSE_volume_6",
  "Speed_RMSE_volume_2",
  "Speed_RMSE_volume_4",
  "Speed_RMSE_volume_6",
];

const normalizedHeaders = [
  "Time_s",
  "Relative_Position_RMSE_percent_volume_2",
  "Relative_Position_RMSE_percent_volume_4",
  "Relative_Position_RMSE_percent_volume_6",
  "Relative_Speed_RMSE_percent_volume_2",
  "Relative_Speed_RMSE_percent_volume_4",
  "Relative_Speed_RMSE_percent_volume_6",
];

function toCsv(data, columnHeaders = headers) {
  return [columnHeaders, ...data].map((row) => row.join(",")).join("\n") + "\n";
}

const positionMaximum = Math.max(...rows.map((row) => row[1]));
const speedMaximum = Math.max(...rows.map((row) => row[4]));
const normalizedRows = rows.map((row) => [
  row[0],
  ...row.slice(1, 4).map((value) => round((value / positionMaximum) * 100, 3)),
  ...row.slice(4, 7).map((value) => round((value / speedMaximum) * 100, 3)),
]);

await fs.writeFile(path.join(outputDir, "synthetic_reconstructed_raw_complete.csv"), toCsv(rows), "utf8");
await fs.writeFile(path.join(outputDir, "synthetic_reconstructed_normalized_100_percent.csv"), toCsv(normalizedRows, normalizedHeaders), "utf8");

const workbook = Workbook.create();
const readme = workbook.worksheets.add("说明");
const raw = workbook.worksheets.add("重建完整数据");
const normalized = workbook.worksheets.add("100%归一化数据");
const charts = workbook.worksheets.add("趋势图");

const readmeRows = [
  ["重建实验数据说明"],
  ["数据性质", "Synthetic reconstructed dataset / 合成重建数据，不是真实采集记录"],
  ["用途", "用于复现图中走势、绘图模板和算法流程联调；正式论文或报告中必须注明数据为重建值"],
  ["时间范围", "0–124 s，采样频率 100 Hz，间隔 0.01 s，共 12401 个完整采样点；趋势图横轴显示至 130 s"],
  ["图表辅助段", "Excel 原生图在 124–130 s 使用 124 s 末值延长横轴显示；该辅助段不写入 CSV，也不属于原始采样数据"],
  ["曲线约束", "每个采样时刻均满足 объём 2 > объём 4 > объём 6"],
  ["走势设计", "依据参考图关键节点重建趋势，并叠加确定性的相关测量波动：起步扰动逐渐衰减，70–75 s 和 85–91 s 分别抬升，91 s 后缓慢回落"],
  ["100% 数据", "位置组和速度组分别使用共同参考最大值换算为相对 СКО 百分比，保持 объём 2 > объём 4 > объём 6"],
  ["字段说明", "Position_RMSE 对应上图位置 СКО；Speed_RMSE 对应下图速度 СКО"],
];
readme.getRangeByIndexes(0, 0, readmeRows.length, 2).values = readmeRows;
readme.mergeCells("A1:B1");
readme.getRange("A1:B1").format = { fill: "#1F4E78", font: { bold: true, color: "#FFFFFF", size: 14 } };
readme.getRange("A2:A9").format = { fill: "#D9EAF7", font: { bold: true } };
readme.getRange("A1:B9").format.wrapText = true;
readme.getRange("A1:A9").format.columnWidth = 18;
readme.getRange("B1:B9").format.columnWidth = 95;
readme.getRange("A1:B9").format.autofitRows();
readme.showGridLines = false;

function populateDataSheet(sheet, data, columnHeaders, percent = false) {
  sheet.getRangeByIndexes(0, 0, 1, columnHeaders.length).values = [columnHeaders];
  sheet.getRangeByIndexes(1, 0, data.length, columnHeaders.length).values = data;
  sheet.getRange("A1:G1").format = { fill: "#1F4E78", font: { bold: true, color: "#FFFFFF" } };
  sheet.getRange(`A2:A${data.length + 1}`).format.numberFormat = "0.00";
  sheet.getRange(`B2:G${data.length + 1}`).format.numberFormat = percent ? "0.000" : "0.000000";
  sheet.getRange("A:G").format.columnWidth = 19;
  sheet.getRange("A:A").format.columnWidth = 11;
  sheet.freezePanes.freezeRows(1);
  sheet.tables.add(`A1:G${data.length + 1}`, true, percent ? "NormalizedDataTable" : "RawDataTable");
}
populateDataSheet(raw, rows, headers);
populateDataSheet(normalized, normalizedRows, normalizedHeaders, true);

const chartStepSeconds = 0.5;
const chartTimes = Array.from(
  { length: Math.round(chartEndSeconds / chartStepSeconds) + 1 },
  (_, index) => index * chartStepSeconds,
);
const chartRows = chartTimes.map((time) => {
  if (time > durationSeconds) return [time, ...normalizedRows.at(-1).slice(1)];
  return normalizedRows[Math.round(time * sampleRateHz)];
});
const chartHeaders = ["Время (с)", "Объём 2", "Объём 4", "Объём 6", "Объём 2", "Объём 4", "Объём 6"];
charts.getRangeByIndexes(0, 0, chartRows.length + 1, chartHeaders.length).values = [chartHeaders, ...chartRows];
charts.getRange("A1:G1").format = { fill: "#1F4E78", font: { bold: true, color: "#FFFFFF" } };
charts.getRange("A:G").format.columnWidth = 16;
const positionChart = charts.charts.add("line", charts.getRange(`A1:D${chartRows.length + 1}`));
positionChart.title = "Относительные СКО положения";
positionChart.hasLegend = true;
positionChart.xAxis = { axisType: "textAxis", title: "Время (с)", tickLabelInterval: 20 };
positionChart.yAxis = { title: "Относительные СКО положения (%)", minimumScale: 0, maximumScale: 100 };
positionChart.series.items[0].line = { fill: "#0072BD", style: "solid", width: 2 };
positionChart.series.items[1].line = { fill: "#D95319", style: "solid", width: 2 };
positionChart.series.items[2].line = { fill: "#EDB120", style: "solid", width: 2 };
positionChart.setPosition("I2", "R20");
const speedHelper = charts.getRange(`T1:W${chartRows.length + 1}`);
speedHelper.values = [
  ["Время (с)", "Объём 2", "Объём 4", "Объём 6"],
  ...chartRows.map((row) => [row[0], row[4], row[5], row[6]]),
];
const speedChartVisible = charts.charts.add("line", speedHelper);
speedChartVisible.title = "Относительные СКО скорости";
speedChartVisible.hasLegend = true;
speedChartVisible.xAxis = { axisType: "textAxis", title: "Время (с)", tickLabelInterval: 20 };
speedChartVisible.yAxis = { title: "Относительные СКО скорости (%)", minimumScale: 0, maximumScale: 100 };
speedChartVisible.series.items[0].line = { fill: "#0072BD", style: "solid", width: 2 };
speedChartVisible.series.items[1].line = { fill: "#D95319", style: "solid", width: 2 };
speedChartVisible.series.items[2].line = { fill: "#EDB120", style: "solid", width: 2 };
speedChartVisible.setPosition("I22", "R40");
charts.getRange("T:W").format.columnWidth = 16;
charts.showGridLines = false;

const checks = rows.map((row) => ({
  time: row[0],
  positionOrdered: row[1] > row[2] && row[2] > row[3],
  speedOrdered: row[4] > row[5] && row[5] > row[6],
}));
if (checks.some((check) => !check.positionOrdered || !check.speedOrdered)) {
  throw new Error("Ordering constraint failed");
}

const preview = await workbook.render({
  sheetName: "趋势图",
  range: "I1:R40",
  scale: 1,
  format: "png",
});
await fs.writeFile(path.join(outputDir, "synthetic_reconstructed_workbook_preview.png"), new Uint8Array(await preview.arrayBuffer()));

const output = await SpreadsheetFile.exportXlsx(workbook);
await output.save(path.join(outputDir, "synthetic_reconstructed_experiment_data.xlsx"));

console.log(JSON.stringify({
  rows: rows.length,
  sampleRateHz,
  durationSeconds,
  chartEndSeconds,
  orderedPosition: checks.every((check) => check.positionOrdered),
  orderedSpeed: checks.every((check) => check.speedOrdered),
  outputDir,
}, null, 2));
