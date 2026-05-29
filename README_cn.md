# Список литературы МГТУ диссертации (Zotero CSL style)

这是一个用于 Zotero 的自定义 CSL 样式，主要用于俄语博士/副博士论文参考文献列表，格式参考俄罗斯论文和 VAK 常见参考文献写法。

该样式使用正文数字引用，例如 `[1]`。参考文献输出效果可查看 `outputs/reference_format_requirements/` 中的检查表和预览图。

## 文件说明

- `russian-dissertation-vak.csl`：Zotero/CSL 样式文件。
- `CSL样式检查模板.md`：本地检查记录。
- `outputs/reference_format_requirements/参考文献格式需求汇总.xlsx`：格式需求和样例汇总表。
- `outputs/reference_format_requirements/preview-summary.png`：汇总预览图。
- `outputs/reference_format_requirements/preview-examples.png`：目标输出样例图。
- `outputs/reference_format_requirements/preview-checklist.png`：复核清单图。

## 在 Zotero 中安装

1. 下载 `russian-dissertation-vak.csl`。
2. 打开 Zotero：`编辑` -> `设置` -> `引用` -> `样式`。
3. 点击 `+`，选择 `russian-dissertation-vak.csl`。
4. 在样式列表中选择 `Russian Dissertation VAK Bibliography Custom`。

## Zotero 字段填写规则

这个样式依赖 Zotero 条目的字段。生成参考文献前，应先检查每条文献的元数据。

### “其他 / Extra” 字段

Zotero 中文界面中的 `其他` 字段，对应英文界面的 `Extra` 字段。需要时在其中逐行填写：

```text
Status: foreign
Reviewed Title: title-first
Number: xxxxxx
```

- `Status: foreign`：用于英文或其他非俄语文献。没有这一行时，样式会按俄语文献处理，可能输出 `Т.`、`№`、`С.`，而不是 `Vol.`、`No.`、`P.`。
- `Reviewed Title: title-first`：用于四位及以上作者、且要求“题名在前”的条目。输出时会变成“题名 / 第一作者 [и др.]”或“Title / First author [et al.]”。
- `Number: xxxxxx`：用于文章编号。如果 Zotero 的 `Number` 字段无法使用，可以在 `其他/Extra` 中这样填写。

英文多作者期刊的典型写法：

```text
Status: foreign
Reviewed Title: title-first
```

## 通用规则

- 俄语文献：`Status` 不填；建议 Zotero 语言填 `ru`。
- 英文/非俄语文献：必须在 `其他/Extra` 中添加 `Status: foreign`。
- 四位及以上作者且要求题名在前：在 `其他/Extra` 中添加 `Reviewed Title: title-first`。
- 页码范围：用普通连字符，例如 `273-280`。
- 文章编号：优先用 Zotero 的 `Number` 字段；必要时在 `其他/Extra` 中添加 `Number: xxxxxx`。

## 专利条目

Zotero 条目类型请选择 `Patent`。

建议填写：

- `Number`：专利号。
- `Jurisdiction`：例如 `Российская Федерация` 或 `РФ`。
- `Section`：IPC/МПК 分类号，例如 `C12N 15/09`。
- `Publisher`：申请人/专利权人。
- `Call Number`：申请号。
- `Filing Date`：申请日。
- `Issue Date`：公开/发布日期。

## 学位论文条目

Zotero 条目类型请选择 `Thesis`。

建议填写：

- `Author`
- `Title`
- `Type` / `Genre`
- `Place`
- `Date`
- `Number of Pages`

如果 `Genre` 为空，样式会使用默认论文类型标签。

## 示例

俄语会议，多于 3 位作者：

```text
Проблемы обеспечения надежности беспроводных сетей датчиков / А.Р.Д. Алалван [и др.] // Сборник научных работ X Всероссийской научной конференции. Ростов-на-Дону, Таганрог, 2021. Южный федеральный университет (Ростов-на-Дону), 2021. С. 273-280.
```

英文期刊：

```text
Ma J., Sun S. Optimal Linear Filter for Systems With Random Delay and Packet Dropout Compensations // IEEE Access. 2020. Vol. 8. P. 145268-145277.
```

英文期刊，多于 3 位作者：

```text
Networked control systems: a survey of trends and techniques / X.M. Zhang [et al.] // IEEE/CAA Journal of Automatica Sinica. 2020. Vol. 7. No. 1. P. 1-17.
```

## 已检查内容

目前已经本地检查：

- CSL/XML 可被 Zotero 加载。
- Zotero 可识别样式 ID。
- 正文数字引用输出为 `[1]`。
- 俄语和英文期刊格式通过。
- 俄语多作者 `[и др.]` 和英文多作者 `[et al.]` 可触发。
- `Reviewed Title: title-first` 可触发题名在前。

仍建议继续复核：

- 俄语专利。
- 俄语图书。
- 俄语学位论文。
- 带完整会议地点、日期、卷册信息的俄语会议。
- 英文会议。
- 英文学位论文。

## 说明

这是自定义 CSL 样式，不是 Zotero 官方样式。输出是否准确，主要取决于 Zotero 条目字段是否完整、语言标记是否正确、`其他/Extra` 字段是否按规则填写。
