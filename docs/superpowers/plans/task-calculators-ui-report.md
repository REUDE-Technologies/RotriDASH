# Task: Calculators UI Refinements

**Status:** DONE

## Summary of Files Changed
- `frontend/src/components/Calculators.jsx`: Added reference texts/links below each of the calculator's compute buttons (Static Thrust, Tip Speed, Motor KV, Flight Time, Battery C-Rate).
- `frontend/src/components/calculators/BemtCalculator.jsx`:
  - Added a `<details>` expander to explain how the parameters map to the Excel sheet.
  - Added reference text under the BEMT compute button.
  - Added new instances of a custom `DataTable` component to render `airfoil_table`, `airfoil_table_alt`, `blade_elemental_lab`, and `blade_elemental_alt` from the BEMT calculation result.
  - Added a "Run Metadata" expander at the bottom of the results section showing JSON output of `result.meta`.

*Note: As instructed, `feature_gap_analysis.md` was not modified since you mentioned you would update it yourself.*
