"""Dashboard Streamlit: Paper Artificial Intelligence Paling Berpengaruh Lintas Bidang Akademik.

Halaman, gaya, dan grafiknya sama persis dengan versi web. Streamlit hanya membungkus halaman
itu (folder web/) bersama datanya (folder data/), lalu menampilkannya satu layar penuh.

Menjalankan:  streamlit run app.py
"""
import json
import re
from pathlib import Path

import streamlit as st
import streamlit.components.v1 as components

AKAR = Path(__file__).parent
WEB = AKAR / "web"
DATA = AKAR / "data"
JUDUL = "Paper AI Paling Berpengaruh Lintas Bidang Akademik"

st.set_page_config(page_title=JUDUL, page_icon="📊", layout="wide", initial_sidebar_state="collapsed")

# Hilangkan bingkai bawaan Streamlit agar yang terlihat hanya dashboard-nya.
st.markdown(
    """
    <style>
      header[data-testid="stHeader"], footer, #MainMenu, [data-testid="stToolbar"],
      [data-testid="stDecoration"], [data-testid="stStatusWidget"] {display:none !important}
      .stApp {background:#0F3540}
      .block-container, [data-testid="stMainBlockContainer"] {padding:0 !important; max-width:100% !important}
      [data-testid="stVerticalBlock"] {gap:0 !important}
      iframe {display:block; width:100% !important; height:100vh !important; border:0}
    </style>
    """,
    unsafe_allow_html=True,
)

# Pengganti variabel tampilan yang di claude.ai disediakan oleh halaman induk.
TEMA = """
:root{--font-anthropic-sans:"Segoe UI",system-ui,-apple-system,"Helvetica Neue",Arial,sans-serif;
--font-anthropic-serif:Georgia,"Times New Roman",serif;--cds-font-size-body:15px;
--cds-font-size-caption:12.5px;--cds-font-size-heading:16px}
html,body{margin:0;background:#0F3540}
.dash-select{appearance:none;-webkit-appearance:none;padding:8px 34px 8px 12px;cursor:pointer;
background-image:linear-gradient(45deg,transparent 50%,#A9C1BE 50%),linear-gradient(135deg,#A9C1BE 50%,transparent 50%);
background-position:calc(100% - 18px) 55%,calc(100% - 13px) 55%;background-size:5px 5px;background-repeat:no-repeat}
"""


def aman(teks: str) -> str:
    """Cegah teks di dalam <script> menutup tag lebih awal."""
    return re.sub(r"</(script)", r"<\\/\1", teks, flags=re.IGNORECASE)


def baca(nama: str) -> str:
    return (WEB / nama).read_text(encoding="utf-8-sig")


@st.cache_data(show_spinner=False)
def susun_halaman() -> str:
    data = {p.stem: p.read_text(encoding="utf-8-sig") for p in sorted(DATA.glob("*.csv"))}
    isi = baca("index.html")
    isi = isi.replace('<link rel="stylesheet" href="gaya.css">', "<style>" + baca("gaya.css") + "</style>")
    isi = re.sub(
        r'<script src="(\w+\.js)"></script>',
        lambda m: "<script>" + aman(baca(m.group(1))) + "</script>",
        isi,
    )
    return (
        '<!DOCTYPE html><html lang="id"><head><meta charset="utf-8">'
        '<meta name="viewport" content="width=device-width,initial-scale=1">'
        "<style>" + TEMA + "</style>"
        "<script>" + aman(baca("d3.min.js")) + "</script>"
        "<script>window.__DATA=" + aman(json.dumps(data, ensure_ascii=False)) + ";</script>"
        "<script>" + aman(baca("jembatan.js")) + "</script>"
        '</head><body><div id="dash-root">' + isi + "</div>"
        "<script>window.__mulai()</script></body></html>"
    )


if hasattr(st, "iframe"):  # Streamlit versi baru
    st.iframe(susun_halaman(), height=900)
else:  # Streamlit versi lama
    components.html(susun_halaman(), height=900, scrolling=True)
