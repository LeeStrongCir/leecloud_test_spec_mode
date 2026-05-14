# Data-testid Inventory: Login & Registration

## Convention: `[feature]-[element]` — lowercase, kebab-case

This inventory covers all interactive UI elements across the authentication feature. Per constitution mandate, all interactive elements must have 100% `data-testid` coverage.

---

## Login Page (`src/app/(auth)/login/page.tsx` + `src/components/auth/login-form.tsx`)

| data-testid | Element Type | Description | Validation State Id | Page Path |
|---|---|---|---|---|
| `login-page` | Page container | Main login page wrapper | — | `src/app/(auth)/login/page.tsx` |
| `username-input` | Input (text) | Username input field | `username-error` | Login form |
| `password-input` | Input (password) | Password input field | `password-error` | Login form |
| `remember-me-checkbox` | Checkbox | "Remember Me" persistence toggle | — | Login form |
| `login-button` | Button | Submit login credentials | — | Login form |
| `login-form-submit` | Form | Login form element | — | Login form |
| `register-link` | Link | "Create account" link to /auth/register | — | Login form |
| `login-error-generic` | Alert | Top-level "Username or password incorrect" message | — | Login form |
| `login-error-rate-limit` | Alert | "Request too frequent, please try later" message | — | Login form |
| `login-success-flash` | Alert | "You have successfully logged out" / "Session expired" flash message | — | Login form |
| `login-form-loading` | Spinner | Loading indicator during submission | — | Login form |

---

## Registration Page (`src/app/(auth)/register/page.tsx` + `src/components/auth/register-form.tsx`)

| data-testid | Element Type | Description | Validation State Id | Page Path |
|---|---|---|---|---|
| `register-page` | Page container | Main registration page wrapper | — | `src/app/(auth)/register/page.tsx` |
| `username-input` | Input (text) | Username input field | `username-error` | Register form |
| `email-input` | Input (email) | Email address input field | `email-error` | Register form |
| `password-input` | Input (password) | Password input field | `password-error` | Register form |
| `confirm-password-input` | Input (password) | Password confirmation field | `confirm-password-error` | Register form |
| `register-button` | Button | Submit registration | — | Register form |
| `register-form-submit` | Form | Registration form element | — | Register form |
| `login-link` | Link | "Already have an account? Back to login" link | — | Register form |
| `register-error-username-duplicate` | Alert | "Username already registered" message | — | Register form |
| `register-error-password-mismatch` | Alert | "Passwords do not match" message | — | Register form |
| `register-error-generic` | Alert | Top-level registration failure | — | Register form |
| `register-form-loading` | Spinner | Loading indicator during submission | — | Register form |

---

## Dashboard Header (`src/components/layout/header.tsx`)

| data-testid | Element Type | Description | Validation State Id | Page Path |
|---|---|---|---|---|
| `user-avatar-button` | Button | User avatar menu toggle | — | Dashboard header |
| `user-menu` | Menu | Dropdown user menu | — | Dashboard header |
| `logout-button` | Button | "Log Out" option in user menu | — | Dashboard header |

---

## Dashboard Layout (`src/app/(dashboard)/layout.tsx`)

| data-testid | Element Type | Description | Validation State Id | Page Path |
|---|---|---|---|---|
| `dashboard-sidebar` | Sidebar | Dashboard navigation sidebar | — | Dashboard layout |
| `dashboard-content` | Main | Dashboard main content area | — | Dashboard layout |

---

## Validation State Indicators

All error indicators follow the pattern `[element]-error` and are displayed adjacent to their parent input:

| Element | Error ID | Trigger Condition |
|---|---|---|
| Username (login) | `username-error` | Empty username on submit |
| Password (login) | `password-error` | Empty password on submit |
| Username (register) | `username-error` | Empty or taken username |
| Email (register) | `email-error` | Empty or invalid email |
| Password (register) | `password-error` | Weak password or empty |
| Confirm Password | `confirm-password-error` | Mismatch with password |
