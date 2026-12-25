"""Generate the portfolio PDF from public/resume.md (ReportLab + Carlito).

Install reportlab in a Python environment. Set CARLITO_DIR to the directory
containing Carlito Regular, Bold and Italic TTFs if not installed system-wide.
Run from any directory: python scripts/generate_resume.py
"""
from pathlib import Path
import os
import re
from html import escape
from reportlab.lib import colors
from reportlab.lib.enums import TA_CENTER
from reportlab.lib.pagesizes import letter
from reportlab.lib.styles import ParagraphStyle
from reportlab.pdfbase import pdfmetrics
from reportlab.pdfbase.ttfonts import TTFont
from reportlab.pdfgen import canvas
from reportlab.platypus import Paragraph

ROOT = Path(__file__).resolve().parent.parent
SOURCE = ROOT / "public" / "resume.md"
OUT = ROOT / "public" / "Jamal_Nadeem_Resume.pdf"

def font_files():
    locations = [Path(os.environ["CARLITO_DIR"])] if "CARLITO_DIR" in os.environ else [
        Path("/usr/share/fonts/truetype/artifacts/carlito"),
        Path("/usr/share/fonts/truetype/crosextra"),
        Path("/usr/share/fonts/truetype/carlito"),
        Path("C:/Windows/Fonts"),
    ]
    variants = {
        "Carlito": ["Carlito_400Regular.ttf", "Carlito-Regular.ttf", "Carlito.ttf"],
        "Carlito-Bold": ["Carlito_700Bold.ttf", "Carlito-Bold.ttf"],
        "Carlito-Italic": ["Carlito_400Regular_Italic.ttf", "Carlito-Italic.ttf"],
        "Carlito-BoldItalic": ["Carlito_700Bold_Italic.ttf", "Carlito-BoldItalic.ttf"],
    }
    for name, filenames in variants.items():
        file = next((d/f for d in locations for f in filenames if (d/f).is_file()), None)
        if not file:
            raise RuntimeError("Install Carlito fonts or set CARLITO_DIR to their directory")
        pdfmetrics.registerFont(TTFont(name, str(file)))
    pdfmetrics.registerFontFamily("Carlito", normal="Carlito", bold="Carlito-Bold", italic="Carlito-Italic", boldItalic="Carlito-BoldItalic")

def inline(text):
    text = escape(text)
    text = re.sub(r"\[([^\]]+)\]\((https://[^\s)]+)\)", r'<link href="\2" color="black"><u>\1</u></link>', text)
    return re.sub(r"\*\*(.+?)\*\*", r"<b>\1</b>", text)

def render(path, size):
    c = canvas.Canvas(str(path), pagesize=letter)
    c.setTitle("Jamal Nadeem | AI Automation & Full-Stack Engineer")
    c.setAuthor("Jamal Nadeem")
    width, height = letter
    left, right, bottom = 28, width-28, 22
    y = height-14
    body = ParagraphStyle("body", fontName="Carlito", fontSize=size, leading=size*1.17, spaceAfter=0)
    title = ParagraphStyle("title", parent=body, fontName="Carlito-Bold", fontSize=19, leading=22, alignment=TA_CENTER)
    contact = ParagraphStyle("contact", parent=body, fontSize=9.9, leading=12, alignment=TA_CENTER)
    section = ParagraphStyle("section", parent=body, fontName="Carlito-Bold", fontSize=10.9, leading=12)
    section_name = ""
    def draw(text, style=body, indent=0, gap=0):
        nonlocal y
        p=Paragraph(inline(text), style)
        _, h=p.wrap(right-left-indent, height)
        y-=h
        p.drawOn(c,left+indent,y)
        y-=gap
    for raw in SOURCE.read_text(encoding="utf-8").splitlines():
        line=raw.strip()
        if not line:
            continue
        if line.startswith("# "):
            draw(line[2:],title,gap=2)
        elif line.startswith("## "):
            section_name=line[3:]
            y-=6.1
            draw(section_name,section,gap=1)
            c.setStrokeColor(colors.black);c.setLineWidth(.45)
            c.line(left,y,right,y);y-=3
        elif line.startswith("+92 "):
            draw(line,contact,gap=1)
        elif line.startswith("**") and " | " in line and section_name in ("EDUCATION","WORK EXPERIENCE"):
            heading,date=line.rsplit(" | ",1)
            p=Paragraph(inline(heading),body); _, h=p.wrap(right-left-110,height)
            y-=h
            p.drawOn(c,left,y)
            c.setFont("Carlito-Bold",size);c.drawRightString(right,y+size*.15,date)
            y-=1.2
        elif line.startswith("- "):
            c.setFont("Carlito",size);c.drawString(left+2,y-size*.98,"•")
            draw(line[2:],body,indent=13)
        elif section_name=="EDUCATION":
            draw(line,ParagraphStyle("education",parent=body,fontName="Carlito-Italic"),gap=1.8)
        else:
            draw(line)
    if y < bottom:
        c.save()
        return False,y
    c.showPage(); c.save()
    return True,y

if __name__ == "__main__":
    font_files()
    tmp=OUT.with_suffix(".tmp.pdf")
    for size in (10.1,10.0,9.9,9.8,9.7,9.6,9.5):
        ok,y=render(tmp,size)
        if ok:
            tmp.replace(OUT)
            print(f"Generated one-page resume at {size:.1f} pt; bottom margin {y:.1f} pt")
            break
    else:
        tmp.unlink(missing_ok=True)
        raise RuntimeError("Resume no longer fits on one page; shorten content before regenerating")
