import fs from "node:fs/promises";
import path from "node:path";
import { SpreadsheetFile, Workbook } from "@oai/artifact-tool";

const outputDir = path.resolve("outputs/reference_format_requirements");
const outputPath = path.join(outputDir, "参考文献格式需求汇总.xlsx");

const requirements = [
  {
    no: 1,
    category: "俄语专利",
    zoteroType: "Patent",
    languageRule: "俄语条目：Status 留空；建议 Language=ru",
    trigger: "无特殊多作者触发；专利字段必须完整",
    order: "Патент № + 专利号 + 管辖/类别；题名 / 作者；申请人/专利权人；申请号；申请日；发布日期",
    punctuation: "以句点分段；题名与作者用“ / ”；专利内部信息用分号“;”分隔",
    labels: "Патент №；заявитель и патентообладатель；№；заявл.；опубл.",
    requiredFields: "Number, Jurisdiction, Title, Author, Publisher, Call Number, Filing Date, Issue Date",
    example: "Патент № RU 2561252 C1. Селективный навигационный комплекс / К.А. Неусыпин, А.В. Пролетарский; № 2014104281/28; опубл. 2015.",
    status: "待复核",
    notes: "检查模板显示条目已匹配，但还需继续核对专利号、申请号、发布日期、作者顺序。",
  },
  {
    no: 2,
    category: "俄语会议，多于 3 位作者",
    zoteroType: "Conference Paper",
    languageRule: "俄语条目：Status 留空",
    trigger: "Extra 添加 Reviewed Title: title-first",
    order: "题名 / 第一作者 [и др.] // 会议集名。会议地点/日期。出版者，年份。页码",
    punctuation: "题名与作者用“ / ”；来源前用“ // ”；页码前缀前句点分隔",
    labels: "[и др.]；С.",
    requiredFields: "Title, Author, Container Title, Event Place/Date, Publisher, Issued, Pages",
    example: "Проблемы обеспечения надежности беспроводных сетей датчиков / А.Р.Д. Алалван [и др.] // Сборник научных работ X Всероссийской научной конференции. Ростов-на-Дону, Таганрог, 2021. Южный федеральный университет (Ростов-на-Дону), 2021. С. 273-280.",
    status: "通过",
    notes: "Zotero + CSL 实测输出已与目标样例一致。",
  },
  {
    no: 3,
    category: "俄语图书",
    zoteroType: "Book",
    languageRule: "俄语条目：Status 留空；建议 Language=ru",
    trigger: "普通作者在前格式",
    order: "作者。题名。出版地: 出版社。年份。总页数",
    punctuation: "作者与题名之间空格；出版地与出版社用冒号；各段用句点",
    labels: "总页数用“с.”",
    requiredFields: "Author, Title, Publisher Place, Publisher, Issued, Number of Pages",
    example: "Пупков К.А., Неусыпин К.А. Вопросы теории и реализации систем управления и навигации. М.: Биоинформ. 1997. 368 с.",
    status: "待复核",
    notes: "需匹配 Zotero 条目后与目标样例继续比对。",
  },
  {
    no: 4,
    category: "俄语期刊，多于 3 位作者",
    zoteroType: "Journal Article",
    languageRule: "俄语条目：Status 留空",
    trigger: "Extra 添加 Reviewed Title: title-first",
    order: "题名 / 第一作者 [и др.] // 期刊名。年份。期号。页码",
    punctuation: "题名与作者用“ / ”；来源前用“ // ”；各来源字段以句点分隔",
    labels: "[и др.]；№；С.",
    requiredFields: "Title, Author, Journal Title, Issued, Issue, Pages",
    example: "Разработка надежного алгоритма совместного позиционирования ведущих-ведомых беспилотных воздушных судов на основе относительного оценивания состояния / Ч. Ван [и др.] // Авиакосмическое приборостроение. 2025. №12. С. 14-27.",
    status: "结构通过",
    notes: "结构已通过；是否完全符合目标样例取决于 Zotero 元数据是否为目标条目。",
  },
  {
    no: 5,
    category: "俄语毕业论文",
    zoteroType: "Thesis",
    languageRule: "俄语条目：Status 留空",
    trigger: "普通作者在前格式；Genre 可覆盖论文类型",
    order: "作者。题名: 论文类型。地点。年份。总页数",
    punctuation: "题名与论文类型用冒号；地点、年份、页数用句点分隔",
    labels: "默认 genre：диссертация；总页数用“с.”",
    requiredFields: "Author, Title, Genre, Publisher Place, Issued, Number of Pages",
    example: "Чжан Л. Алгоритмы коррекции с повышенными характеристиками наблюдаемости и управляемости для навигационного комплекса летательных аппаратов авианосного базирования: диссертация на соискание ученой степени кандидата технических наук. Москва. 2022. 114 с.",
    status: "待复核",
    notes: "需匹配 Zotero 条目后继续渲染比对。",
  },
  {
    no: 6,
    category: "俄语期刊",
    zoteroType: "Journal Article",
    languageRule: "俄语条目：Status 留空",
    trigger: "普通作者在前格式",
    order: "作者。题名 // 期刊名。年份。期号。页码",
    punctuation: "来源前用“ // ”；年份、期号、页码用句点分隔",
    labels: "№；С.",
    requiredFields: "Author, Title, Journal Title, Issued, Issue, Pages",
    example: "Чэнь Х. Метод оптимальной оценки состояния системы с дискретным запаздыванием на входе без временной метки // Авиакосмическое приборостроение. 2026. №5. С. 16-23.",
    status: "待复核",
    notes: "结构要求明确，仍建议用目标条目做一次 Zotero 输出比对。",
  },
  {
    no: 7,
    category: "俄语会议",
    zoteroType: "Conference Paper",
    languageRule: "俄语条目：Status 留空",
    trigger: "普通作者在前格式",
    order: "作者。题名 // 会议集名: 说明/会议名（地点，日期）。卷册。出版地: 出版社，年份。页码",
    punctuation: "来源前用“ // ”；会议题名说明用冒号；出版地与出版社用冒号",
    labels: "В 2 т.；Т.；С.",
    requiredFields: "Author, Title, Container Title, Event, Event Place/Date, Number of Volumes, Volume, Publisher Place, Publisher, Issued, Pages",
    example: "Чэнь Х., Ван Ч., Неусыпин К.А. Коррекция навигационной системы на основе самообучающегося кубатурного фильтра Калмана с использованием квадратного управления // Будущее машиностроения России: Сборник докладов XVII Всероссийская конференция молодых ученых и специалистов (с международным участием) (Москва, 24–27 сентября 2024 г.). В 2 т. Т. 2. М.: Издательство МГТУ им. Баумана, 2025. С. 173-176.",
    status: "待复核",
    notes: "重点核对会议地点日期、卷册和出版信息是否从 Zotero 字段完整输出。",
  },
  {
    no: 8,
    category: "英文会议，多于 3 位作者",
    zoteroType: "Conference Paper",
    languageRule: "英文/非俄语条目：Extra 添加 Status: foreign",
    trigger: "Extra 同时添加 Reviewed Title: title-first",
    order: "Title / First author [et al.] // Conference proceedings. Year. Pages",
    punctuation: "Title 与作者用“ / ”；来源前用“ // ”；字段以句点分隔",
    labels: "[et al.]；P.",
    requiredFields: "Title, Author, Proceedings/Conference Title, Issued, Pages",
    example: "A Quality Evaluation Algorithm of Target Tracking Model Based on Observability / Z. Wang [et al.] // Proceedings of the 31st Saint Petersburg International Conference on Integrated Navigation Systems (Collection of plenary and poster paper. Saint-Petersburg, 2024). 2024. P. 52-55.",
    status: "待复核",
    notes: "需确认 Status: foreign 已设置，否则会误走俄语标签。",
  },
  {
    no: 9,
    category: "英文会议",
    zoteroType: "Conference Paper",
    languageRule: "英文/非俄语条目：Extra 添加 Status: foreign",
    trigger: "普通作者在前格式",
    order: "Author. Title // Conference name. Year. Pages",
    punctuation: "来源前用“ // ”；年份、页码用句点分隔",
    labels: "P.",
    requiredFields: "Author, Title, Conference/Proceedings Title, Issued, Pages",
    example: "Chen H., Wang Zh., Selezneva M.S. UWB-INS Cooperative Navigation System for Multiple UGVs under Packet Delay and Loss // Intelligent Transportation Engineering: Proceedings of the 10th International Conference (ICITE 2025). 2026. P. 10-20.",
    status: "待复核",
    notes: "需匹配 Zotero 条目后比对会议名、年份和页码。",
  },
  {
    no: 10,
    category: "英文期刊",
    zoteroType: "Journal Article",
    languageRule: "英文/非俄语条目：Extra 添加 Status: foreign",
    trigger: "普通作者在前格式",
    order: "Author. Title // Journal. Year. Volume. Pages",
    punctuation: "来源前用“ // ”；期刊、年份、卷、页码用句点分隔",
    labels: "Vol.；P.",
    requiredFields: "Author, Title, Journal Title, Issued, Volume, Pages",
    example: "Ma J., Sun S. Optimal Linear Filter for Systems With Random Delay and Packet Dropout Compensations // IEEE Access. 2020. Vol. 8. P. 145268-145277.",
    status: "通过",
    notes: "Zotero + CSL 实测输出已与目标样例一致。",
  },
  {
    no: 11,
    category: "英文期刊，多于 3 位作者",
    zoteroType: "Journal Article",
    languageRule: "英文/非俄语条目：Extra 添加 Status: foreign",
    trigger: "Extra 同时添加 Reviewed Title: title-first",
    order: "Title / First author [et al.] // Journal. Year. Volume. Issue. Pages",
    punctuation: "Title 与作者用“ / ”；来源前用“ // ”；卷期页以句点分隔",
    labels: "[et al.]；Vol.；No.；P.",
    requiredFields: "Title, Author, Journal Title, Issued, Volume, Issue, Pages",
    example: "Multisensor distributed weighted Kalman filter fusion with network delays, stochastic uncertainties, autocorrelated, and cross-correlated noises / Z. Xing [et al.] // IEEE Transactions on Systems, Man, and Cybernetics: Systems. 2016. Vol. 48. No. 5. P. 716-726.",
    status: "结构通过",
    notes: "结构已通过；Status: foreign 与 Reviewed Title: title-first 可触发英文 [et al.] 和题名在前。",
  },
  {
    no: 12,
    category: "英文毕业论文",
    zoteroType: "Thesis",
    languageRule: "英文/非俄语条目：Extra 添加 Status: foreign",
    trigger: "Genre 为空时默认输出 PhD Thesis",
    order: "Author. Title: PhD Thesis. Place. Year. Total pages",
    punctuation: "题名与论文类型用冒号；地点、年份、页数用句点分隔",
    labels: "PhD Thesis；P.",
    requiredFields: "Author, Title, Genre, Publisher Place, Issued, Number of Pages",
    example: "Nilsson J. Real-time control systems with delays: PhD Thesis. Lund. 1998. 142 P.",
    status: "待复核",
    notes: "条目已匹配，但需继续核对 PhD Thesis、地点、年份、总页数。",
  },
];

const checklist = [
  ["XML 可解析", "通过", "Zotero 已成功加载样式"],
  ["Zotero 可识别样式 ID", "通过", "russian-dissertation-vak-custom"],
  ["正文数字引用", "通过", "正文引用输出 [1]；多引用按 citation-number 排序"],
  ["俄语会议多作者", "通过", "已与目标样例一致"],
  ["英文期刊", "通过", "已与目标样例一致"],
  ["英文多作者 [et al.]", "通过", "Status: foreign + Reviewed Title: title-first"],
  ["俄语多作者 [и др.]", "通过", "Reviewed Title: title-first"],
  ["专利", "待复核", "需继续渲染比对专利号、申请号、发布日期、作者顺序"],
  ["俄语图书", "待复核", "需匹配 Zotero 条目后比对"],
  ["俄语毕业论文", "待复核", "需匹配 Zotero 条目后比对"],
  ["俄语会议完整会议地点日期", "待复核", "需匹配目标条目后比对"],
  ["英文会议", "待复核", "需匹配目标条目后比对"],
  ["英文毕业论文", "待复核", "条目已匹配，需继续渲染比对"],
];

const conventions = [
  ["正文引用", "数字制，输出为 [1]；参考文献条目编号形如“1. ”"],
  ["排序", "先按语言分组：俄语/无 Status 在前，Status: foreign 条目在后；组内按可见作者或题名排序"],
  ["英文判定", "英文/非俄语条目必须在 Extra 中添加 Status: foreign"],
  ["多作者题名在前", "四位及以上作者条目在 Extra 中添加 Reviewed Title: title-first"],
  ["页码范围", "Pages 中使用普通连字符，例如 273-280"],
  ["英文标签", "卷 Vol.；期 No.；页 P.；多作者 [et al.]"],
  ["俄语标签", "卷 Т.；期 №；页 С.；多作者 [и др.]"],
  ["文章编号", "使用 Zotero Number，或 Extra 中 Number: xxxxxx"],
  ["专利字段", "Patent 类型；Number、Jurisdiction、Section、Publisher、Call Number、Filing Date、Issue Date 尽量完整"],
  ["数据质量风险", "单字段姓名、缺少 Status: foreign、缺少 Reviewed Title: title-first、会议/专利/论文字段缺失都会导致输出偏离目标格式"],
];

const workbook = Workbook.create();
const summary = workbook.worksheets.add("格式需求汇总");
const checks = workbook.worksheets.add("复核清单");
const examples = workbook.worksheets.add("样例输出");

for (const sheet of [summary, checks, examples]) {
  sheet.showGridLines = false;
}

summary.getRange("A1:L1").merge();
summary.getRange("A1").values = [["参考文献格式需求汇总"]];
summary.getRange("A2:L2").merge();
summary.getRange("A2").values = [[
  "依据 russian-dissertation-vak.csl、CSL样式检查模板.md、俄语文献.docx 整理；用于 Zotero/CSL 回归检查与录入规范核对。",
]];

const summaryHeaders = [
  "编号",
  "类别",
  "Zotero 类型",
  "语言判定",
  "触发字段",
  "输出顺序",
  "标点/连接规则",
  "关键标签",
  "必填/建议字段",
  "目标样例",
  "状态",
  "备注",
];
summary.getRange("A4:L4").values = [summaryHeaders];
summary.getRangeByIndexes(4, 0, requirements.length, summaryHeaders.length).values = requirements.map((row) => [
  row.no,
  row.category,
  row.zoteroType,
  row.languageRule,
  row.trigger,
  row.order,
  row.punctuation,
  row.labels,
  row.requiredFields,
  row.example,
  row.status,
  row.notes,
]);
summary.tables.add(`A4:L${requirements.length + 4}`, true, "ReferenceRequirements");
summary.freezePanes.freezeRows(4);

checks.getRange("A1:F1").merge();
checks.getRange("A1").values = [["复核清单与通用规则"]];
checks.getRange("A3:C3").values = [["检查项", "状态", "备注"]];
checks.getRangeByIndexes(3, 0, checklist.length, 3).values = checklist;
checks.tables.add(`A3:C${checklist.length + 3}`, true, "ReviewChecklist");

checks.getRange("E3:F3").values = [["规则", "要求"]];
checks.getRangeByIndexes(3, 4, conventions.length, 2).values = conventions;
checks.tables.add(`E3:F${conventions.length + 3}`, true, "GeneralConventions");
checks.freezePanes.freezeRows(3);

examples.getRange("A1:E1").merge();
examples.getRange("A1").values = [["目标样例输出"]];
examples.getRange("A3:E3").values = [["编号", "类别", "目标样例", "关键核对点", "状态"]];
examples.getRangeByIndexes(3, 0, requirements.length, 5).values = requirements.map((row) => [
  row.no,
  row.category,
  row.example,
  `${row.order}；${row.labels}`,
  row.status,
]);
examples.tables.add(`A3:E${requirements.length + 3}`, true, "TargetExamples");
examples.freezePanes.freezeRows(3);

const titleFormat = {
  fill: "#1F4E78",
  font: { bold: true, color: "#FFFFFF", size: 16 },
  horizontalAlignment: "center",
  verticalAlignment: "middle",
};
const subtitleFormat = {
  fill: "#EAF2F8",
  font: { color: "#17365D", italic: true },
  horizontalAlignment: "left",
  verticalAlignment: "middle",
  wrapText: true,
};
const headerFormat = {
  fill: "#5B9BD5",
  font: { bold: true, color: "#FFFFFF" },
  horizontalAlignment: "center",
  verticalAlignment: "middle",
  wrapText: true,
};
const bodyFormat = {
  font: { size: 10, color: "#1F1F1F" },
  verticalAlignment: "top",
  wrapText: true,
};

summary.getRange("A1:L1").format = titleFormat;
summary.getRange("A2:L2").format = subtitleFormat;
summary.getRange("A4:L4").format = headerFormat;
summary.getRange(`A5:L${requirements.length + 4}`).format = bodyFormat;

checks.getRange("A1:F1").format = titleFormat;
checks.getRange("A3:C3").format = headerFormat;
checks.getRange("E3:F3").format = headerFormat;
checks.getRange(`A4:C${checklist.length + 3}`).format = bodyFormat;
checks.getRange(`E4:F${conventions.length + 3}`).format = bodyFormat;

examples.getRange("A1:E1").format = titleFormat;
examples.getRange("A3:E3").format = headerFormat;
examples.getRange(`A4:E${requirements.length + 3}`).format = bodyFormat;

summary.getRange("A:A").format.columnWidthPx = 55;
summary.getRange("B:B").format.columnWidthPx = 160;
summary.getRange("C:C").format.columnWidthPx = 125;
summary.getRange("D:E").format.columnWidthPx = 205;
summary.getRange("F:I").format.columnWidthPx = 260;
summary.getRange("J:J").format.columnWidthPx = 420;
summary.getRange("K:K").format.columnWidthPx = 90;
summary.getRange("L:L").format.columnWidthPx = 260;
summary.getRange("A1:A2").format.rowHeightPx = 30;
summary.getRange(`A5:L${requirements.length + 4}`).format.rowHeightPx = 92;

checks.getRange("A:A").format.columnWidthPx = 210;
checks.getRange("B:B").format.columnWidthPx = 95;
checks.getRange("C:C").format.columnWidthPx = 330;
checks.getRange("D:D").format.columnWidthPx = 24;
checks.getRange("E:E").format.columnWidthPx = 150;
checks.getRange("F:F").format.columnWidthPx = 430;
checks.getRange(`A4:F${Math.max(checklist.length, conventions.length) + 3}`).format.rowHeightPx = 44;

examples.getRange("A:A").format.columnWidthPx = 55;
examples.getRange("B:B").format.columnWidthPx = 170;
examples.getRange("C:C").format.columnWidthPx = 620;
examples.getRange("D:D").format.columnWidthPx = 310;
examples.getRange("E:E").format.columnWidthPx = 95;
examples.getRange(`A4:E${requirements.length + 3}`).format.rowHeightPx = 78;

summary.getRange(`K5:K${requirements.length + 4}`).dataValidation = {
  rule: { type: "list", values: ["通过", "结构通过", "待复核"] },
};
checks.getRange(`B4:B${checklist.length + 3}`).dataValidation = {
  rule: { type: "list", values: ["通过", "结构通过", "待复核"] },
};
examples.getRange(`E4:E${requirements.length + 3}`).dataValidation = {
  rule: { type: "list", values: ["通过", "结构通过", "待复核"] },
};

for (const range of [
  summary.getRange(`K5:K${requirements.length + 4}`),
  checks.getRange(`B4:B${checklist.length + 3}`),
  examples.getRange(`E4:E${requirements.length + 3}`),
]) {
  range.conditionalFormats.add("containsText", {
    text: "通过",
    format: { fill: "#E2F0D9", font: { color: "#375623", bold: true } },
  });
  range.conditionalFormats.add("containsText", {
    text: "结构通过",
    format: { fill: "#FFF2CC", font: { color: "#7F6000", bold: true } },
  });
  range.conditionalFormats.add("containsText", {
    text: "待复核",
    format: { fill: "#FCE4D6", font: { color: "#9E480E", bold: true } },
  });
}

summary.getRange("A5:A16").format.horizontalAlignment = "center";
summary.getRange("K5:K16").format.horizontalAlignment = "center";
checks.getRange("B4:B16").format.horizontalAlignment = "center";
examples.getRange("A4:A15").format.horizontalAlignment = "center";
examples.getRange("E4:E15").format.horizontalAlignment = "center";

await fs.mkdir(outputDir, { recursive: true });

for (const [sheetName, fileName] of [
  ["格式需求汇总", "preview-summary.png"],
  ["复核清单", "preview-checklist.png"],
  ["样例输出", "preview-examples.png"],
]) {
  const preview = await workbook.render({ sheetName, autoCrop: "all", scale: 1, format: "png" });
  await fs.writeFile(path.join(outputDir, fileName), new Uint8Array(await preview.arrayBuffer()));
}

const inspectSummary = await workbook.inspect({
  kind: "table",
  range: "格式需求汇总!A4:L16",
  include: "values,formulas",
  tableMaxRows: 14,
  tableMaxCols: 12,
  tableMaxCellChars: 120,
});
console.log(inspectSummary.ndjson);

const errors = await workbook.inspect({
  kind: "match",
  searchTerm: "#REF!|#DIV/0!|#VALUE!|#NAME\\?|#N/A",
  options: { useRegex: true, maxResults: 50 },
  summary: "final formula error scan",
});
console.log(errors.ndjson);

const output = await SpreadsheetFile.exportXlsx(workbook);
await output.save(outputPath);
console.log(outputPath);
