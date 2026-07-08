# Task 2: Frontend Admin Operations (`AdminView.jsx`)

**Objective:** Wire the static UI to the new backend endpoints to manage users dynamically.

**Files to Modify:**
- `frontend/src/components/AdminView.jsx`

**Requirements:**
1. **Fetch Real Data**: Remove the mock `setTimeout` in the `useEffect`. Replace it with a `fetch` call to `GET /admin/users`. Update the `users` state with the result and handle the `loading` state correctly.
2. **Approve/Reject (Status Change)**: Wire up the existing checkmark (Approve) and X (Reject) buttons for pending users. They should call a function `handleStatusChange(userId, newStatus)` that sends a `PUT` request to `/admin/users/{userId}/status` with a JSON body `{"status": newStatus}`. Update local state on success.
3. **Change Role**: In the Role column (for active users, or all users), replace the static role text with an interactive `<select>` dropdown. Options should be: `admin`, `editor`, `viewer`. When the user changes this dropdown, call `handleRoleChange(userId, newRole)` which sends a `PUT` request to `/admin/users/{userId}/role` with JSON `{"role": newRole}`. Update local state on success.
4. **Delete User**: Replace the `MoreVertical` generic actions icon (for non-pending users) with a Delete button (e.g. using the `Trash` lucide-react icon, make sure to import it). When clicked, it should call `handleDelete(userId)` which sends a `DELETE` request to `/admin/users/{userId}`. Remove the user from the local state array on success.
5. **Search/Filter**: Ensure the existing text input that filters by name or email continues to work on the dynamically fetched `users` state.
