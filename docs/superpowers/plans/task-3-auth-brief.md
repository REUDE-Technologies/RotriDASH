# Task 3: Role-Based Routing & Profile Editor

**Objective:** Implement route protection for admin pages and allow users to edit their profile.

**Files to Modify/Create:**
- Create: `frontend/src/components/ProfileEditor.jsx`
- Modify: `frontend/src/App.jsx`
- Modify: `frontend/src/components/Layout.jsx`
- Modify: `frontend/src/components/Header.jsx`

**Requirements:**
1. **Role-Based Routing (`App.jsx`)**:
   - Create a simple wrapper component in `App.jsx` (or a separate file) called `ProtectedRoute`. It should take `allowedRoles` (array of strings) and `children`.
   - If the current `user.role` is not in `allowedRoles`, return `<Navigate to="/" replace />`.
   - Wrap the `<Route path="admin" ... />` inside this `ProtectedRoute` so only `'super_admin'` and `'org_admin'` can access it.

2. **Profile Editor Modal (`ProfileEditor.jsx`)**:
   - Create a React component that renders a modal (a fixed overlay with a white centered box).
   - The form should allow editing `full_name` and `company`. Pre-fill with the `user` object.
   - On submit, send a `PUT` request to `/auth/profile` with the updated data.
   - On success, call an `onSuccess()` callback and an `onClose()` callback.

3. **Wiring the Editor (`Header.jsx` & `Layout.jsx` & `App.jsx`)**:
   - In `App.jsx`, pass `fetchUserProfile` to `Layout` as `onProfileUpdate={fetchUserProfile}`.
   - In `Layout.jsx`, pass `onProfileUpdate` down to `Header`.
   - In `Header.jsx`, add state `isEditorOpen`.
   - Wire the "Edit Profile" dropdown button to `setIsEditorOpen(true)`.
   - When `isEditorOpen` is true, render `<ProfileEditor user={user} onClose={() => setIsEditorOpen(false)} onSuccess={() => { setIsEditorOpen(false); onProfileUpdate(); }} />`.
