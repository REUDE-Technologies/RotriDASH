# Task 2: Polished Landing Page (DashboardOverview)

**Objective:** Upgrade the main landing page to feel premium, featuring a hero section and feature cards.

**Files to modify:**
- `frontend/src/components/DashboardOverview.jsx`

**Requirements:**
1. **Hero Section:**
   - Add a prominent, polished hero section with a gradient background (e.g., `bg-gradient-to-br from-slate-900 to-slate-800`), white text, and a strong call-to-action ("Start Analysis", "New Report", etc.).
   - Include a welcome message utilizing the user's name if available in the `user` prop.

2. **Feature Cards / Quick Actions:**
   - Create a grid of interactive, well-styled cards directing the user to the main features of the app:
     - "Data Analysis" (Links to `/analysis`)
     - "Propeller Sizing & Calculators" (Links to `/calculators`)
     - "Report Generator" (Links to `/reports`)
     - "History Archive" (Links to `/history`)
   - Use Lucide-react icons for each card. Ensure they have nice hover effects (`hover:shadow-md hover:-translate-y-1 transition-all`).

3. **Aesthetics:**
   - The design must look extremely modern, clean, and professional. Use subtle borders, lots of whitespace, and clear typography.
