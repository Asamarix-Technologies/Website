import tempfile
from pathlib import Path
import csv
import zipfile
import shutil
import json
from xml.sax.saxutils import escape
from reportlab.lib import colors
from reportlab.lib.styles import ParagraphStyle
from reportlab.platypus import Paragraph
from reportlab.pdfgen import canvas
from openpyxl import Workbook
from openpyxl.styles import Font, Alignment
from openpyxl.worksheet.table import Table as XLTable, TableStyleInfo
from openpyxl.worksheet.datavalidation import DataValidation
from openpyxl.drawing.image import Image
from openpyxl.utils import get_column_letter as L

DOCS = Path(__file__).resolve().parent
ROOT = DOCS.parents[1]
out = ROOT
logo = str(ROOT / "public/assets/Asamarix_Logo.png")
groups = json.loads((DOCS / "records.json").read_text(encoding="utf-8"))
notice = "© Asamarix Technologies. Synthetic engagement. Original materials may be adapted for internal workflows. Redistribution requires permission. Referenced standards belong to their publishers."
ink = "#123353"
teal = "#146369"
muted = "#40596D"


def pdf(g):
    pages = g["tabs"]
    c = canvas.Canvas(
        str(out / "public/deliverables" / (g["slug"] + ".pdf")), pagesize=(612, 792)
    )
    c.setTitle(g["title"])
    c.setAuthor("Asamarix Technologies")

    def para(x, top, s, size=10, color=ink, w=505, bold=False):
        p = Paragraph(
            escape(s),
            ParagraphStyle(
                "p",
                fontName="Helvetica-Bold" if bold else "Helvetica",
                fontSize=size,
                leading=size * 1.36,
                textColor=colors.HexColor(color),
            ),
        )
        _, h = p.wrap(w, 700)
        p.drawOn(c, x, top - h)
        return top - h

    for n, (name, cols, rows, gate) in enumerate(pages):
        c.drawImage(logo, 42, 727, 76, 50, mask="auto", preserveAspectRatio=True)
        para(130, 760, "Asamarix Technologies", 12, bold=True)
        para(130, 741, g["service"], 9, muted)
        c.setStrokeColor(colors.HexColor("#CDDDE4"))
        c.line(49, 712, 563, 712)
        c.saveState()
        c.translate(19, 240)
        c.rotate(90)
        c.setFillColor(colors.HexColor("#9DB1BE"))
        c.setFont("Helvetica-Bold", 8)
        c.drawString(0, 0, "ASAMARIX TECHNOLOGIES   /   INTELLECTUAL PROPERTY")
        c.restoreState()
        y = (
            para(49, 694, "FIELD GUIDE   /   " + g["title"].upper(), 9, teal, bold=True)
            - 6
        )
        y = (
            para(
                49,
                y,
                name if name != "Mapping" else "REST to SOAP Mapping",
                28,
                bold=True,
            )
            - 11
        )
        y = para(49, y, g["scenario"] if n == 0 else gate, 11, muted) - 16
        # Show each worked record as a two-column reading card.
        for row in rows:
            y = para(49, y, row[0] + "   /   " + row[1], 13, teal, bold=True) - 4
            for j in range(2, len(cols), 2):
                heights = [
                    para(49 + 256 * k, y, cols[i] + "  •  " + row[i], 9.5, w=246)
                    for k, i in enumerate(range(j, min(j + 2, len(cols))))
                ]
                y = min(heights) - 3
            y -= 8
            c.setStrokeColor(colors.HexColor("#D6E2E7"))
            c.line(49, y + 4, 562, y + 4)
        c.setFillColor(colors.HexColor("#EAF3F5"))
        c.roundRect(44, y - 62, 524, 66, 5, fill=1, stroke=0)
        y = para(55, y - 3, "Decision and Evidence", 12, bold=True) - 4
        y = para(55, y, gate if n == 0 else g["decision"], 10, muted, w=487) - 25
        if n == 0:
            y = para(49, y, g["framework"], 9, teal)
            if g["link"]:
                para(49, y - 4, g["source"] + "  (reference)", 9, teal)
                c.linkURL(g["link"], (49, y - 20, 280, y - 3), relative=0)
        assert y > 64, (name, y)
        para(49, 53, notice, 7.4, muted, w=440)
        para(518, 50, f"{n + 1} / {len(pages)}", 9, teal)
        c.showPage()
    c.save()


def guide(g, path):
    text = (
        "# "
        + g["title"]
        + "\n\n"
        + notice
        + "\n\n"
        + g["scenario"]
        + "\n\n## Using the Kit\n\n1. Review the worked workbook and the matching PDF. Copy the blank workbook into your engagement workspace.\n2. Complete the Control sheet with the scope, approval owner and reporting period. Keep one row per record and give each record a stable ID. Add rows inside the Excel table.\n3. Import the UTF-8 CSV headers under imports/ into your tracker, or export individual workbook tables without the Control sheet. Map IDs as text. Use the ID as the update key within its record type. Keep evidence in an access-controlled system and store its reference in the tracker.\n4. Record actual outcomes, UTC timestamps and owner approval before closing a gate. The public examples contain fictional results.\n\n## Acceptance Criteria\n\n"
    )
    for name, cols, rows, gate in g["tabs"]:
        text += "- **" + name + "** — " + gate + "\n"
    text += "\n" + g["framework"] + "\n" + (g["link"] or "") + "\n"
    (path / "README.md").write_text(text)


def packbook(g, tmp):
    path = tmp / g["slug"]
    path.mkdir(exist_ok=True)
    (path / "imports").mkdir(exist_ok=True)
    guide(g, path)
    for example in [False, True]:
        wb = Workbook()
        control = wb.active
        control.title = "Control"
        control.sheet_view.showGridLines = False
        img = Image(logo)
        img.width = 120
        img.height = 80
        control.add_image(img, "E1")
        control.column_dimensions["A"].width = 27
        control.column_dimensions["B"].width = 78
        control.append(["Asamarix Technologies", g["title"]])
        control.append(
            ["Edition", "Synthetic example" if example else "Working template"]
        )
        for lab, val in [
            ("Scope", g["scenario"]),
            ("Decision", g["decision"]),
            ("Accountable owner", "Service owner"),
            ("Review period", "Pilot review"),
            ("Approval reference", "Pending review"),
        ]:
            control.append([lab, val if example else ""])
            control.row_dimensions[control.max_row].height = 38
        control.append(
            [
                "Workflow",
                "Update one row per record. Preserve original IDs and cross-references. Record reviewer and approval reference on this sheet.",
            ]
        )
        control.append(["Use and attribution", notice])
        for row in control:
            for cell in row:
                cell.alignment = Alignment(vertical="center", wrap_text=True)
                cell.font = Font(name="Calibri", bold=cell.column == 1, color="123353")
        control.row_dimensions[8].height = 46
        control.row_dimensions[9].height = 52
        for name, cols, rows, gate in g["tabs"]:
            extras = [
                label
                for label in ["Evidence reference", "Reviewer", "Reviewed UTC"]
                if not (label == "Evidence reference" and "Evidence" in cols)
            ]
            cols = list(cols) + extras
            rows = [list(row) + [""] * len(extras) for row in rows]
            ws = wb.create_sheet(name)
            ws.sheet_view.showGridLines = False
            ws.freeze_panes = "B2"
            ws.append(cols)
            for row in rows if example else [[None] * len(cols)]:
                ws.append(row)
            table = XLTable(
                displayName=name.replace(" ", "") + "Records",
                ref="A1:" + L(len(cols)) + str(ws.max_row),
            )
            table.tableStyleInfo = TableStyleInfo(
                name="TableStyleMedium2", showRowStripes=True
            )
            ws.add_table(table)
            for j, col in enumerate(cols, 1):
                ws.column_dimensions[L(j)].width = min(
                    62, max(17, len(col) + 4, max(len(r[j - 1]) for r in rows) * 0.78)
                )
            for row in ws:
                for cell in row:
                    cell.alignment = Alignment(wrap_text=True, vertical="center")
                ws.row_dimensions[row[0].row].height = 32 if row[0].row == 1 else 54
            if "Status" in cols:
                states = list(
                    dict.fromkeys(
                        [r[cols.index("Status")] for r in rows]
                        + [
                            "Planned",
                            "Open",
                            "Pending",
                            "Approved",
                            "Verified",
                            "Closed",
                            "Deferred",
                        ]
                    )
                )
                dv = DataValidation(
                    type="list", formula1='"' + ",".join(states) + '"', allow_blank=True
                )
                dv.showErrorMessage = True
                ws.add_data_validation(dv)
                letter = L(cols.index("Status") + 1)
                dv.add(f"{letter}2:{letter}5000")
            if not example:
                with (
                    path / "imports" / (name.lower().replace(" ", "-") + ".csv")
                ).open("w", newline="") as f:
                    csv.writer(f).writerow(cols)
            ws.oddFooter.left.text = "Asamarix Technologies | Internal workflow"
            ws.sheet_properties.pageSetUpPr.fitToPage = True
            ws.page_setup.orientation = "landscape"
            ws.page_setup.fitToWidth = 1
            ws.page_setup.fitToHeight = 0
            ws.print_title_rows = "1:1"
        wb.properties.creator = "Asamarix Technologies"
        wb.save(path / ("worked-example.xlsx" if example else "working-template.xlsx"))
    return path


def main():
    (ROOT / "public/deliverables").mkdir(parents=True, exist_ok=True)
    kits = ROOT / "public/workflow-kits"
    kits.mkdir(parents=True, exist_ok=True)
    with tempfile.TemporaryDirectory() as directory:
        for group in groups:
            pdf(group)
            path = packbook(group, Path(directory))
            if group["slug"] == "facilities-bridge":
                shutil.copytree(
                    DOCS / "contracts",
                    path / "contracts",
                    ignore=shutil.ignore_patterns("__pycache__", "*.pyc"),
                )
                with (path / "README.md").open("a", encoding="utf-8") as f:
                    f.write(
                        "\nFor contracts, an integration sequence and executable tests, open contracts/INTEGRATION.md.\n"
                    )
            with zipfile.ZipFile(
                kits / (group["slug"] + ".zip"), "w", zipfile.ZIP_DEFLATED
            ) as archive:
                for item in sorted(path.rglob("*")):
                    if item.is_file():
                        archive.write(item, item.relative_to(path))


if __name__ == "__main__":
    main()
