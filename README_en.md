# Список литературы МГТУ диссертации (Zotero CSL style)

Custom CSL style for Russian dissertation and VAK-style bibliographies in Zotero.

The style uses numeric in-text citations, for example `[1]`, and formats bibliography entries according to the examples checked in `outputs/reference_format_requirements/`.

## Files

- `russian-dissertation-vak.csl` - Zotero/CSL style file.
- `CSL样式检查模板.md` - local verification notes.
- `outputs/reference_format_requirements/参考文献格式需求汇总.xlsx` - reference-format requirements and checked examples.
- `outputs/reference_format_requirements/preview-summary.png` - summary preview.
- `outputs/reference_format_requirements/preview-examples.png` - target output examples.
- `outputs/reference_format_requirements/preview-checklist.png` - verification checklist.

## Zotero Installation

1. Download `russian-dissertation-vak.csl`.
2. In Zotero, open `Edit` -> `Settings` -> `Cite` -> `Styles`.
3. Click `+` and select `russian-dissertation-vak.csl`.
4. Select `Russian Dissertation VAK Bibliography Custom`.

## Zotero Metadata Rules

The style depends on complete and consistent Zotero metadata.

### Extra Field

In Zotero, the field named `Extra` is shown as `其他` in the Chinese interface. Add these markers when needed:

```text
Status: foreign
Reviewed Title: title-first
Number: xxxxxx
```

- `Status: foreign` marks English or other non-Russian items.
- `Reviewed Title: title-first` is used for items with four or more authors when the title must appear before the author.
- `Number: xxxxxx` can be used for an article number if Zotero's normal `Number` field is unavailable.

Example for an English journal article with four or more authors:

```text
Status: foreign
Reviewed Title: title-first
```

## General Rules

- Russian items: leave `Status` empty; recommended language is `ru`.
- English or non-Russian items: add `Status: foreign` in `Extra`.
- Items with four or more authors and title-first format: add `Reviewed Title: title-first` in `Extra`.
- Page ranges: use a normal hyphen, for example `273-280`.
- Article numbers: use Zotero `Number`, or add `Number: xxxxxx` in `Extra`.

## Patents

Use Zotero item type `Patent`.

Recommended fields:

- `Number` - patent number.
- `Jurisdiction` - for example `Российская Федерация` or `РФ`.
- `Section` - IPC code, for example `C12N 15/09`.
- `Publisher` - applicant or patent holder.
- `Call Number` - application number.
- `Filing Date` - application date.
- `Issue Date` - publication date.

## Theses

Use Zotero item type `Thesis`.

Recommended fields:

- `Author`
- `Title`
- `Type` / `Genre`
- `Place`
- `Date`
- `Number of Pages`

If `Genre` is empty, the style uses default thesis labels.

## Examples

Russian conference paper with more than three authors:

```text
Проблемы обеспечения надежности беспроводных сетей датчиков / А.Р.Д. Алалван [и др.] // Сборник научных работ X Всероссийской научной конференции. Ростов-на-Дону, Таганрог, 2021. Южный федеральный университет (Ростов-на-Дону), 2021. С. 273-280.
```

English journal article:

```text
Ma J., Sun S. Optimal Linear Filter for Systems With Random Delay and Packet Dropout Compensations // IEEE Access. 2020. Vol. 8. P. 145268-145277.
```

English journal article with more than three authors:

```text
Networked control systems: a survey of trends and techniques / X.M. Zhang [et al.] // IEEE/CAA Journal of Automatica Sinica. 2020. Vol. 7. No. 1. P. 1-17.
```

## Verification Status

Locally checked in Zotero:

- CSL/XML loading.
- Zotero style recognition.
- Numeric in-text citations, for example `[1]`.
- Russian and English journal formatting.
- Russian and English multi-author abbreviations: `[и др.]` and `[et al.]`.
- Title-first formatting through `Reviewed Title: title-first`.

Still recommended for further checking:

- Russian patents.
- Russian books.
- Russian theses.
- Complete Russian conference entries with event place/date and volume data.
- English conference entries.
- English theses.

## Note

This is a custom CSL style for dissertation bibliography preparation. It is not an official Zotero style. Output quality depends on complete Zotero metadata and correct use of the `Extra` field.
