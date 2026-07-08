# Calculators UI Refinements Task

**Objective:** Add the missing UI elements for calculators to match the Streamlit version.

**Files to Modify:**
- `frontend/src/components/Calculators.jsx`
- `frontend/src/components/calculators/BemtCalculator.jsx`
- `feature_gap_analysis.md`

**Requirements for `Calculators.jsx`:**
1. Add reference links per calculator. For example, below the compute button in each calculator (except BEMT, which is handled in its own file), add a small link or text like:
   - Static Thrust: `Ref: Momentum theory scaling`
   - Tip Speed: `Ref: Tip speed = ω * R`
   - Motor KV: `Ref: Unloaded RPM = KV * V`
   - Flight Time: `Ref: Hover-average capacity estimation`
   - Battery C-Rate: `Ref: Current / Capacity in Ah`
2. Update the `feature_gap_analysis.md` 5a, 5b, and 5c to show ✅ for all implemented features. (I will do this part myself).

**Requirements for `BemtCalculator.jsx`:**
1. Add a "How this maps to the Excel sheet" expander (a `<details>`/`<summary>` block) near the top explaining the mapping.
2. Add the Airfoil Properties table output. `result` contains `airfoil_table` and `airfoil_table_alt`. Render them below the geometry table. You can add a Lab/Altitude tab toggle or just render one of them (or both).
3. Add the Blade Elements table output (`result.blade_elemental_lab` and `result.blade_elemental_alt`). Render below the airfoil properties table.
4. Add a "Run Metadata" expander (JSON output of `result.meta`) at the very bottom of the results.
5. Add reference links (e.g. `Ref: Drone_Propeller_Blade_Design_sheet.xlsx`).
