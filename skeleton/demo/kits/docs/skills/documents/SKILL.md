---
name: documents
description: Read, write and convert documents — Word, PDF, Excel, Markdown, HTML. Use when the user gives you a document or asks for one.
---

# Documents in this sandbox

Installed: **pandoc**, **poppler-utils** (`pdftotext`, `pdfinfo`, `pdftoppm`), Python with
**python-docx**, **openpyxl**, **pypdf**, **pdfminer.six**, **markdown**, and a CJK font.

## Quick tools

- `convert_document <input> <output>` — format chosen by extension (docx, md, html, txt, odt, rtf,
  epub; pdf to md/txt; xlsx to csv/md; csv to xlsx).
- `pdf_text <path>` — PDF text with layout.

## Writing documents

- Draft in Markdown (`/workspace/report.md`), then `convert_document` it to `.docx` or `.html`.
- For precise Word formatting (styles, tables, headers), use python-docx directly:

```python
from docx import Document
d = Document()
d.add_heading("季度报告", level=1)
d.add_paragraph("要点……")
t = d.add_table(rows=1, cols=2); t.rows[0].cells[0].text = "指标"; t.rows[0].cells[1].text = "数值"
d.save("/workspace/report.docx")
```

- Excel: `openpyxl` (formulas, formatting) or `pandas.DataFrame.to_excel`.
- PDF output: produce `.docx` or `.html`; there is no LaTeX engine here, so pandoc cannot make
  PDFs directly.

Always give the user the output path as a Markdown link, e.g. `[report.docx](/workspace/report.docx)`.
