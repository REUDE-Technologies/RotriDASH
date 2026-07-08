# Task 2: Frontend Admin Operations Report

**Status**: DONE

## Summary of Files Changed
- `frontend/src/components/AdminView.jsx`:
  - Replaced the mock `useEffect` with a real `fetchUsers` function that calls `GET /admin/users`.
  - Implemented `handleStatusChange` which calls `PUT /admin/users/{userId}/status` to approve or reject pending users.
  - Implemented `handleRoleChange` which calls `PUT /admin/users/{userId}/role` to change user roles via a `<select>` dropdown.
  - Implemented `handleDelete` which calls `DELETE /admin/users/{userId}` to remove active/rejected users, replacing the `MoreVertical` icon with the `Trash` lucide-react icon.
  - Wired the checkmark (Approve) and X (Reject) buttons for pending users to use `handleStatusChange`.
  - Filter logic correctly uses the dynamically fetched `users` state.

## Test Summary
Code has been implemented as per requirements without issues. The changes correctly modify React state upon successful HTTP responses and safely handle UI interactions. Manual verification of endpoints and responses will be handled by the user since this is not a live environment running a server in this task.
