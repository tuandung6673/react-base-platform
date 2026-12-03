# Users Feature Design

## 1. Overview

The Users feature is a reference business module designed to demonstrate the Modular Monolith architecture and development conventions of the React Base Platform.

## 2. Functional Scope

- Users listing
- Search by name and email
- Status filtering
- Server-side pagination and sorting
- Create, update, and delete operations
- Form validation
- Loading, empty, and error states
- Success and error notifications
- URL-based filter state
- Authenticated route protection

Role-based authorization, password management, bulk operations, and import/export functionality are outside the current scope.

## 3. Domain Model

| Field     | Type               |
| --------- | ------------------ |
| id        | string             |
| name      | string             |
| email     | string             |
| role      | admin or user      |
| status    | active or inactive |
| createdAt | string             |
| updatedAt | string             |

Identifiers and timestamps are managed by the backend.

Name must contain between 2 and 100 characters. Email must be valid, unique, and no longer than 254 characters.

## 4. API Contract

| Method | Endpoint   | Success Status |
| ------ | ---------- | -------------- |
| GET    | /users     | 200            |
| GET    | /users/:id | 200            |
| POST   | /users     | 201            |
| PUT    | /users/:id | 200            |
| DELETE | /users/:id | 204            |

List parameters:

- page: defaults to 1
- pageSize: defaults to 10; supports 10, 20, and 50
- search: optional, case-insensitive name or email search
- status: optional
- sortBy: name, email, createdAt, or updatedAt; defaults to createdAt
- sortOrder: asc or desc; defaults to desc

List responses contain items, total, page, and pageSize.

The total field represents the number of matching records before pagination.

Create and update requests contain name, email, role, and status.

Expected error statuses include 400, 401, 403, 404, 409, 422, and 500.

## 5. Feature Structure

- api/: Feature-specific API definitions.
- components/: Feature presentation components.
- hooks/: Server state and mutation logic.
- pages/: Feature orchestration.
- schemas/: Form validation schemas.
- types.ts: Domain and API types.
- query-keys.ts: Feature query key definitions.
- routes.tsx: Feature route declarations.
- index.ts: Feature public API.

## 6. Component Responsibilities

UsersPage coordinates data fetching, URL state, mutations, and user interactions.

UsersTable and UsersFilter receive data and callbacks through props.

UserForm manages form state and validation using React Hook Form and Zod.

UserFormModal manages the form presentation within a modal.

Presentation components must not call business APIs directly.

## 7. State Management

- Server state: TanStack Query.
- Applied search, filtering, sorting, and pagination: React Router URL search parameters.
- Form state: React Hook Form and Zod.
- Temporary UI state: React local state.
- Authentication: existing Core authentication store.

No feature-specific global store is required.

## 8. API Integration

Feature API functions use the centralized Core HTTP Client.

API errors are normalized through the existing Core error handling infrastructure.

Mock Service Worker is planned for development and testing until a real backend is available.

Mock infrastructure must not be enabled in production.

## 9. Routing and Public API

The Users feature exposes its route declarations through index.ts.

The App Layer integrates feature routes using BrowserRouter and Routes and provides authentication guards and application layouts.

The feature must not import application-level routing or layout components.

## 10. Dependency Rules

The Users feature may depend on Core, Shared, and its own internal modules.

It must not depend on the App Layer or other business features.

Feature-specific business logic must remain inside the feature.

## 11. Acceptance Criteria

- Users CRUD operations function against the mock API.
- Search, filtering, sorting, and pagination are synchronized with the URL.
- Forms provide client-side validation.
- API loading, empty, and error states are handled.
- Successful mutations invalidate relevant queries.
- Authentication and session cache cleanup are respected.
- Presentation components remain independent of business APIs.
- The feature integrates without unnecessary changes to the existing foundation.
- Formatting, linting, type checking, and production build succeed.

## 12. Status

Proposed feature design for the initial Base Platform implementation. Backend contracts and business rules are subject to revision when real project requirements become available.
