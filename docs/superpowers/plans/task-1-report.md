### Task 1 Report

**Status:** DONE

**Summary of Files Changed:**
- Modified `python/requirements.txt`: Added `reportlab`, `plotly`, and `kaleido`.
- Created `python/pdf_generator.py`: Implemented a scaffolding `generate_pdf` function using `reportlab.platypus` that outputs a basic PDF.
- Modified `python/api_reports.py`: Updated `_run_report` to import and call `generate_pdf` rather than outputting a hardcoded mock PDF string.

**Test Summary:**
No tests required for scaffolding yet, manually verified.
