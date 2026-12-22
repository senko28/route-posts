# Route Posts — Social Media Web Application

A responsive social media web application built with **React 19**, **Vite**, **Tailwind CSS v4**, **React Router v7**, **Axios**, and **React Hot Toast**, integrated with the live Route Posts API (`https://route-posts.routemisr.com`).

## Features

- **Authentication & Route Guards**
  - Sign-Up (`/signup`) with full client-side and backend Joi validation (`name`, optional `username`, `email`, `dateOfBirth`, `gender`, `password`, `rePassword`).
  - Login (`/login`) storing JWT + user info in `localStorage`, automatic session-expiry handling, and protected/guest route guards.
- **Home Feed (`/`) & Post CRUD**
  - Paginated posts feed with `"Load more"` support and skeleton loading states.
  - Create Post composer with text body and optional image upload (`FormData`) + live image preview.
  - Owner-only Edit modal (update text, replace image, or remove existing image) and Delete confirmation dialog.
- **Post Details (`/posts/:id`) & Comment CRUD**
  - Full post view with paginated comments.
  - Add new comments, edit your comments inline, and delete comments with confirmation and instant count updates.
- **Profile (`/profile`) & Change Password**
  - View authenticated user details, stats, and posts with full Create/Edit/Delete support.
  - Upload and update profile photo (`PUT /users/upload-photo`) synced across the profile header and sticky navbar.
  - Change Password tab (`PATCH /users/change-password`) with seamless JWT rotation so you stay signed in.

## Project Structure

```text
src/
├── api/            # Axios client (Bearer auth interceptor) & endpoint modules
├── components/     # Reusable UI, modals, post composer/cards, comments, navbar
├── context/        # AuthContext & AuthProvider (localStorage + JWT expiry handling)
├── hooks/          # usePaginatedPosts, useObjectUrl
├── pages/          # Home, Login, Signup, PostDetails, Profile, NotFound
└── utils/          # Date/pagination formatters, post normalizers, form validators
```

## Getting Started

```bash
npm install
npm run dev
```

Build for production:

```bash
npm run lint
npm run build
```
