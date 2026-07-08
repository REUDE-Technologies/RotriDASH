# Task 2: Profile Setup & Status Gates

**Objective:** Gate the app based on user status and implement a Profile Setup screen for new registrations.

**Files to Modify/Create:**
- Create: `frontend/src/components/ProfileSetup.jsx`
- Create: `frontend/src/components/StatusScreen.jsx`
- Modify: `frontend/src/App.jsx`

**Requirements:**
1. **Profile Setup Component (`ProfileSetup.jsx`)**:
   - A form asking for `full_name` and `company`.
   - On submit, `PUT` to `/auth/profile` with the new data.
   - Use `localStorage.getItem('access_token')` for the Authorization header.
   - On success, call `onComplete()` to trigger a re-fetch of the user data.

2. **Status Screen Component (`StatusScreen.jsx`)**:
   - A full-screen UI (similar to Login's layout) for `pending` or `rejected` states.
   - If `status === 'pending'`, show a clock/hourglass icon and a message explaining that an administrator must approve their account before they can access the dashboard.
   - If `status === 'rejected'`, show an alert/error icon with a message that their account was rejected. Add a button to "Re-submit Profile" which calls an `onResubmit()` prop.
   - Both states should have a "Sign out" button that calls `onLogout()`.

3. **Gating Logic in `App.jsx`**:
   - Import the two new components.
   - When a user logs in (i.e. `if (user)`), check `user.status`. If `user.status` is missing, assume it is `'approved'`.
   - If `user.status === 'new'`, render `<ProfileSetup user={user} onComplete={fetchUserProfile} />`. (You may need to extract the fetch logic in `useEffect` into a reusable `fetchUserProfile` function so you can pass it).
   - If `user.status === 'pending'`, render `<StatusScreen status="pending" onLogout={handleLogout} />`.
   - If `user.status === 'rejected'`, render `<StatusScreen status="rejected" onLogout={handleLogout} onResubmit={() => setUser({...user, status: 'new'})} />`.
   - If `user.status === 'approved'`, return the main `<BrowserRouter>` (the current default return).
