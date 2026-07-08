# Task 1: Registration UI

**Objective:** Add a registration flow to the existing login screen.

**Files to Modify:**
- `frontend/src/Login.jsx`

**Requirements:**
1. **Toggle State:** Add a boolean state `isRegister` (default `false`) to toggle between the Login and Registration views.
2. **Registration Form:**
   - When `isRegister` is true, show fields for: `Email`, `Password`, and `Confirm Password`.
   - Ensure you validate that `Password === Confirm Password` before submitting.
   - On submit, make a `POST` request to `/auth/register` with `{ email, password }`.
   - If the request succeeds, assume it returns `{ access_token, user }` just like login, and call `onLoginSuccess(data.user)` after storing the token.
3. **Toggle Link:** Add a small link or button below the form to switch views (e.g., "Don't have an account? Sign up" and "Already have an account? Sign in").
4. **Logout:** The logout functionality is already wired up correctly in `Header.jsx` and `App.jsx`, so no changes are needed there!
