# Auth Flows Migration Plan

This document outlines the steps to implement the missing Authentication & User Management flows in React.

## Overview
The goal is to bring the React app up to parity with the legacy Streamlit `auth.py` flows. This includes user registration, profile setup (name, company), status gates (pending/rejected approval), and role-based routing.

## Task 1: Registration & Logout
- **Registration Form (`Register.jsx`)**: Create a sign-up page (Email, Password, Confirm Password) that posts to `/auth/register` (or similar). Add a toggle in `Login.jsx` to switch between Login and Register views.
- **Logout Wiring**: Ensure the `onLogout` function passed to `Layout.jsx` is actually triggered when a user clicks a "Logout" button in the `Header` or `Sidebar`.

## Task 2: Profile Setup & Status Gates
- **Profile Setup Form (`ProfileSetup.jsx`)**: If a newly registered user logs in, they should be prompted to complete their profile (e.g., Full Name, Company/Organization).
- **Status Gating in `App.jsx`**: Check the user's `status` field (e.g., `'new'`, `'pending'`, `'rejected'`, `'approved'`). 
  - If `'new'`, render `ProfileSetup.jsx`.
  - If `'pending'`, render a "Pending Approval" screen explaining they must wait for admin approval.
  - If `'rejected'`, render a "Rejected" screen allowing them to re-submit their profile.
  - If `'approved'`, render the main app layout.

## Task 3: Role-Based Routing
- Implement role-based route protection in `App.jsx`.
  - Super Admins / Org Admins can access `/admin`.
  - Editors/Viewers cannot access `/admin`. If they try, redirect them to `/`.
- Add a "Profile Editor" component/modal so approved users can edit their profile details later.

## Execution
We will dispatch subagents to tackle these tasks sequentially.
