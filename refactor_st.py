import os
import re

files_to_process = [
    "data_loader.py",
    "data_processing.py",
    "plotting.py",
    "report_pdf.py"
]

def refactor_file(filepath):
    with open(filepath, "r", encoding="utf-8") as f:
        content = f.read()

    # 1. Replace import streamlit as st with our shim
    content = re.sub(
        r"import streamlit as st",
        "import functools\nimport logging\nfrom thread_state import st",
        content
    )

    # 2. Replace @st.cache_data(...) with @functools.lru_cache(maxsize=32)
    content = re.sub(
        r"@st\.cache_data\([^)]*\)",
        "@functools.lru_cache(maxsize=32)",
        content
    )

    # 3. Replace @st.cache_resource(...) with @functools.lru_cache(maxsize=32)
    content = re.sub(
        r"@st\.cache_resource\([^)]*\)",
        "@functools.lru_cache(maxsize=32)",
        content
    )

    with open(filepath, "w", encoding="utf-8") as f:
        f.write(content)

for fname in files_to_process:
    path = os.path.join(r"C:\Users\eshwa\Repos\R7\python", fname)
    if os.path.exists(path):
        refactor_file(path)
        print(f"Refactored {fname}")
    else:
        print(f"File not found: {path}")

