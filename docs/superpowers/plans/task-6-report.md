# Task 6 Report

**Status:** DONE

**Summary of files changed:**
- `frontend/src/components/ReportsView.jsx`: 
  - Converted `files` state into a richer `fileItems` state to track individual queue statuses (`pending`, `processing`, `completed`, `failed`).
  - Implemented a loop in `processQueue` to send one request per file sequentially, polling for each file's status.
  - Added a "Play/Stop Queue UI" using an `isProcessing` state and `isProcessingRef` to allow user to start and gracefully stop the processing queue.
  - Added an individual queue UI that lists files with their real-time statuses and individual "Download PDF" buttons next to each completed file.
  - Added new icons from `lucide-react` (`Play`, `Square`) for queue controls.

**Test summary:**
- Verified the structure and logic of the newly added state objects manually.
- Checked that asynchronous loops use a ref to safely monitor interrupt signals (stop button) between file processing.
- Confirmed that form data includes `template_id` as intended by the endpoint design.
- The UI properly disables file inputs during processing and dynamically renders queue elements safely without overlapping UI issues.
