# React Base Platform – Architecture v1.0

## 1. Overview

React Base Platform is a reusable frontend foundation designed to accelerate the development of React applications while maintaining consistency, scalability, maintainability, and modularity.

The platform provides a standardized project structure, technology stack, development conventions, and application-level capabilities that can be reused across multiple projects.

### Objectives

- Reduce project initialization time.
- Standardize frontend architecture and coding conventions.
- Improve code maintainability and reusability.
- Enable independent feature development and testing.
- Minimize unnecessary dependencies between business modules.
- Support AI-assisted development.
- Avoid premature abstraction and over-engineering.

## 2. Architecture Style

The platform adopts a **Modular Monolith Architecture** with feature-based organization.

The application is developed and deployed as a single frontend application while its source code is organized into independent business modules and architectural layers.

### Design Rationale

- Clear separation of responsibilities.
- Independent business modules.
- Simple development and deployment processes.
- Reduced architectural complexity.
- Suitable for incremental application growth.
- No unnecessary micro-frontend infrastructure.

## 3. Technology Stack

| Category               | Technology            |
| ---------------------- | --------------------- |
| Framework              | React                 |
| Build Tool             | Vite                  |
| Language               | TypeScript            |
| UI Library             | Ant Design            |
| Routing                | React Router          |
| Client State           | Zustand               |
| Server State           | TanStack Query        |
| HTTP Client            | Axios                 |
| Form Management        | React Hook Form       |
| Schema Validation      | Zod                   |
| Styling                | SCSS and CSS Modules  |
| Unit Testing           | Vitest                |
| Component Testing      | React Testing Library |
| Code Quality           | ESLint                |
| Code Formatting        | Prettier              |
| Editor Consistency     | EditorConfig          |
| Git Hooks              | Husky                 |
| Staged File Validation | lint-staged           |

The technology stack represents the selected platform foundation. Individual capabilities are implemented incrementally.

Internationalization is deferred until a concrete requirement arises.

## 4. Project Structure

Target architecture:

```text
src/
├── app/
│   ├── providers/
│   ├── router/
│   ├── layouts/
│   ├── styles/
│   └── App.tsx
│
├── core/
│   ├── http/
│   ├── auth/
│   ├── config/
│   └── error/
│
├── features/
│   └── users/
│       ├── api/
│       ├── components/
│       ├── hooks/
│       ├── pages/
│       ├── types.ts
│       ├── routes.tsx
│       ├── users.test.tsx
│       └── index.ts
│
├── shared/
│   ├── ui/
│   ├── hooks/
│   └── utils/
│
└── main.tsx
```

This structure represents the target architecture rather than a mandatory set of directories.

Directories and modules should be created only when they are required.

## 5. Layer Responsibilities

### 5.1. App Layer

The App Layer is responsible for application composition and initialization.

Responsibilities:

- Application providers.
- Global routing configuration.
- Application layouts.
- Global styles.
- Integration of core capabilities and business features.

The App Layer should not contain feature-specific business logic.

### 5.2. Core Layer

The Core Layer provides application-level capabilities.

Responsibilities:

- HTTP client configuration.
- Authentication and session management.
- Environment configuration.
- Global error handling.

Core modules must remain independent of business features.

### 5.3. Features Layer

The Features Layer contains independent business modules.

Each feature owns its:

- Business logic.
- API integration.
- Feature-specific components.
- Hooks.
- Pages.
- Types.
- Routes.
- Tests.

Features must not directly depend on other features.

Each feature exposes its public interface through an index.ts file.

### 5.4. Shared Layer

The Shared Layer contains reusable, business-independent resources.

Responsibilities:

- Reusable UI components.
- Generic React hooks.
- Utility functions.

Shared modules must not contain feature-specific business logic or depend on application-specific capabilities.

## 6. Dependency Rules

### Dependency Matrix

| Source / Target | App       | Core      | Features          | Shared  |
| --------------- | --------- | --------- | ----------------- | ------- |
| App             | Allowed   | Allowed   | Public API only   | Allowed |
| Core            | Forbidden | Allowed   | Forbidden         | Allowed |
| Features        | Forbidden | Allowed   | Same feature only | Allowed |
| Shared          | Forbidden | Forbidden | Forbidden         | Allowed |

### Mandatory Rules

1. Features must not directly depend on other features.
2. Shared must not contain feature-specific business logic.
3. Core must contain application-level capabilities.
4. UI components must not directly depend on business APIs.
5. Each feature must be independently developable and testable.
6. Abstractions must not be introduced without a concrete requirement.

Circular dependencies should be avoided across all layers.

## 7. Feature Design

Each feature represents a business domain or a cohesive business capability.

### Feature Responsibilities

| Directory / File | Responsibility                       |
| ---------------- | ------------------------------------ |
| api/             | Feature-specific API requests        |
| components/      | Feature-specific UI components       |
| hooks/           | Feature logic and data orchestration |
| pages/           | Page-level composition               |
| types.ts         | Feature-specific type definitions    |
| routes.tsx       | Feature route definitions            |
| index.ts         | Feature public API                   |
| *.test.tsx       | Feature tests                        |

Additional directories such as schemas/ or stores/ may be introduced when required.

### Public API

External consumers must access a feature through its public interface.

Allowed:

```typescript
import { usersRoutes } from '@/features/users';
```

Forbidden:

```typescript
import { usersRoutes } from '@/features/users/routes';
```

Feature internals should use relative imports.

Features must not import another feature, even through its public API.

## 8. Import Conventions

Use the @/ alias for cross-layer imports.

```typescript
import { httpClient } from '@/core/http/http-client';
import { formatDate } from '@/shared/utils/date';
```

Use relative imports for modules within the same feature.

```typescript
import { useUsers } from '../hooks/useUsers';
import type { User } from '../types';
```

Avoid deep imports into feature internals and unnecessary barrel files.

## 9. State Management Strategy

State should be managed according to its responsibility and scope.

| State Type            | Solution              |
| --------------------- | --------------------- |
| Local component state | useState / useReducer |
| Shared client state   | Zustand               |
| Remote server state   | TanStack Query        |
| Form state            | React Hook Form       |
| URL state             | React Router          |

### Principles

- Keep state as close as possible to its consumers.
- Do not move local state into global stores unnecessarily.
- Do not duplicate server state in Zustand.
- Use TanStack Query for server-state caching and synchronization.
- Use React Hook Form as the single source of truth for form state.

## 10. API Integration Strategy

Axios provides the centralized HTTP client in the Core Layer.

Business-specific API functions belong to their respective features.

The intended data flow is:

Page → Feature Hook → Feature API → Core HTTP Client → Backend

UI components should receive data and event handlers through props rather than directly calling business APIs.

Avoid unnecessary service or repository abstractions when feature API functions are sufficient.

## 11. Routing

The application uses React Router in Declarative Mode with BrowserRouter, Routes, and Route.

The App Layer owns the root router, application layouts, and route guards.

Each feature owns its route definitions.

Feature routes are exposed through the feature's public API (index.ts).

The App Router explicitly composes feature routes using JSX.

Protected routes are managed by AuthGuard.

Guest-only routes are managed by GuestGuard.

Nested routes and layouts use Outlet.

Route-level code splitting is implemented using React.lazy and Suspense.

Rendering errors are handled by React Error Boundaries.

Server state and API lifecycle management are handled by TanStack Query.

Data Router APIs, including createBrowserRouter, loaders, and actions, are outside the scope of Architecture v1.0.

## 12. Styling Strategy

The platform uses SCSS and CSS Modules.

### Conventions

- Global styles belong to app/styles/.
- Component-specific styles use *.module.scss.
- Feature styles remain within their respective features.
- Shared component styles remain close to their components.
- Ant Design theme customization is centralized at the application level.

Do not wrap Ant Design components unless a concrete reusable requirement exists.

Do not introduce global variables, mixins, or a design system before they are needed.

## 13. Coding Conventions

### Naming Conventions

| Element          | Convention                |
| ---------------- | ------------------------- |
| React Component  | PascalCase                |
| Component File   | PascalCase.tsx            |
| React Hook       | useCamelCase              |
| Hook File        | useCamelCase.ts           |
| Function         | camelCase                 |
| Variable         | camelCase                 |
| Type / Interface | PascalCase                |
| Global Constant  | UPPER_SNAKE_CASE          |
| Directory        | kebab-case                |
| CSS Module       | ComponentName.module.scss |

### TypeScript Conventions

- Enable strict mode.
- Avoid explicit any.
- Use explicit type imports.
- Prefer const when reassignment is unnecessary.
- Use strict equality operators.
- Avoid unnecessary type assertions.

### Component Conventions

- Prefer functional components.
- Separate business logic from presentation where appropriate.
- Use descriptive names.
- Keep components focused on their responsibilities.
- Avoid premature abstraction.

## 14. Code Quality

The platform uses the following tools:

- TypeScript for static type checking.
- ESLint for code quality and coding rules.
- Prettier for consistent formatting.
- EditorConfig for editor consistency.
- Husky and lint-staged for pre-commit validation.

Available commands:

```bash
npm run lint
npm run lint:fix
npm run format
npm run format:check
npm run typecheck
npm run build
```

Architecture compliance is maintained through documentation, code review, and AI-assisted development guidelines.

Automated architecture dependency enforcement is outside the scope of v1.0.

## 15. Testing Strategy

The platform uses Vitest and React Testing Library.

Testing principles:

- Features should be independently testable.
- Test observable behavior rather than implementation details.
- Prioritize business logic, user interactions, and critical workflows.
- Mock external dependencies when appropriate.
- Keep feature-specific tests close to their feature.

Testing infrastructure will be configured during platform implementation.

## 16. Architecture Governance

Every architectural change should be evaluated against the following questions:

- Does it preserve feature independence?
- Does it respect layer responsibilities?
- Does it introduce an unnecessary dependency?
- Does it improve maintainability or reusability?
- Is the abstraction required by a concrete use case?
- Can the affected module be tested independently?

Architecture decisions should be reviewed and documented when significant changes are introduced.

## 17. Scope and Non-Goals

The following are outside the initial v1.0 scope:

- Micro-frontend architecture.
- Custom event bus.
- Full custom design system.
- Unnecessary UI component wrappers.
- Automated architecture dependency enforcement.
- Internationalization without concrete requirements.
- Storybook.
- End-to-end testing infrastructure.

These capabilities may be introduced in future versions when justified by actual project requirements.

## 18. Architecture Status

Version: 1.0

Status: Initial architecture baseline

The architecture defines the foundation for subsequent platform implementation.

Application-level capabilities, sample business features, and testing infrastructure will be developed incrementally.

## Application & Core Foundation

The application foundation provides the essential infrastructure required to develop and integrate independent business features.

### Application Composition

The App Layer is responsible for composing application providers, routing, layouts, navigation, and feature modules.

The application uses React Router in Declarative Mode with BrowserRouter, Routes, Route, and Outlet.

### Authentication

Authentication state is managed by Zustand.

- Access tokens and user information are stored in memory.
- AuthGuard protects authenticated routes.
- GuestGuard protects guest-only routes.
- Session changes trigger query cache cleanup.
- Authentication persistence and token refresh are deferred until backend integration.

### HTTP Infrastructure

A centralized Axios instance provides environment-based configuration, authorization headers, request timeout, response interception, and error normalization.

Feature-specific API definitions remain within their respective feature modules.

The authenticated HTTP client is restricted to the configured API origin.

### Application Layouts

The application provides two reusable layouts:

- MainLayout: authenticated application shell with header, sidebar, breadcrumb, content, and footer.
- AuthLayout: dedicated layout for authentication pages.

Feature pages are rendered through nested routes and Outlet without importing application layouts directly.

### Navigation

Navigation configuration is managed centrally within the App Layer.

Active navigation items and breadcrumbs are derived from the current URL.

### Loading and Error Handling

React.lazy and Suspense provide route-level code splitting and loading states.

React Error Boundaries handle rendering failures. API errors are normalized and handled through the HTTP infrastructure and feature-level server state management.

### Current Limitations

- Authentication is currently demonstrated using development-only mock sessions.
- Real backend authentication and authorization are not implemented.
- Role-based navigation and permission management are outside the current scope.
- Session persistence and refresh token handling require a backend contract.
- Automated testing and sample feature implementation are scheduled for subsequent development phases.
