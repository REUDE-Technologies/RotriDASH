### Task 2: Implement PDF Cover, TOC, and Data Table

**Files:**
- Modify: `python/pdf_generator.py`
- Modify: `python/api_reports.py`

**Interfaces:**
- Consumes: DataFrame from the uploaded file.

- [ ] **Step 1: Add Cover Page logic**
  Implement `reportlab` PageTemplate for the cover page, including the company name and logo if provided in the config. (Keep it simple).
- [ ] **Step 2: Add Table of Contents**
  Add a simple TOC mechanism. You can use standard reportlab Flowables.
- [ ] **Step 3: Add Data Table**
  Generate a basic table using `reportlab.platypus.Table` and append it to the PDF flowables. Since we might not have a dataframe parser yet, just add a mock data table using `reportlab.platypus.Table` for now to prove the pipeline works, or integrate `openpyxl`/`pandas` if you prefer.
- [ ] **Step 4: Update api_reports.py**
  Ensure the data from uploaded files is passed (or at least basic info is passed) to `generate_pdf`.
