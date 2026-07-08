### Task 1: Backend Dependencies & PDF Generator Scaffolding

**Files:**
- Modify: `python/requirements.txt`
- Create: `python/pdf_generator.py`
- Modify: `python/api_reports.py`

**Interfaces:**
- Consumes: Raw CSV data.
- Produces: A generated PDF file path.

- [ ] **Step 1: Update requirements**
  Add `reportlab`, `plotly`, `kaleido` to `python/requirements.txt`.
- [ ] **Step 2: Create PDF Generator stub**
  Create `python/pdf_generator.py` with a simple function `generate_pdf(data_df, report_config, output_path)` that uses `reportlab.platypus` to create a basic PDF with a title.
- [ ] **Step 3: Update `api_reports.py`**
  Modify the `_run_report` function in `api_reports.py` to call `generate_pdf` instead of the hardcoded mock PDF string.
