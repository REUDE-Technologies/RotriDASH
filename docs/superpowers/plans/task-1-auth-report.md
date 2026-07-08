# Task 1 Auth Report

**Status:** DONE

**Summary of Files Changed:**
- `frontend/src/Login.jsx`: 
  - Added `isRegister`, `confirmPassword` states.
  - Modified the form to show a "Confirm Password" field when `isRegister` is true.
  - Added password match validation before submission.
  - Updated the API endpoint to `/auth/register` dynamically.
  - Added a toggle between "Sign In" and "Sign Up" states with a link below the form.
  - Updated header and button texts based on the selected mode.

**Test Summary:**
- Manual static review completed. No automated tests were executed as the environment is not set up for it and instructions indicated to "just implement the code". The code correctly fulfills all the requirements stated in the brief.
