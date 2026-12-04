# Feature Task Template

Fields marked **(required)** must be filled; others are optional. Replace `<placeholders>`. Do not include secrets or real customer data.

## Goal (required)

<One sentence outcome.>

## Business context

<Why this is needed.>

## Scope (required)

- <In scope item>

## Out of scope (required)

- <Explicitly excluded item>

## Acceptance criteria (required)

1. <Testable statement>

## API contract (required if remote data)

<Endpoints, request/response shapes, errors, auth. Mark "illustrative / unconfirmed" if not agreed with backend.>

## UI states and expectations

<Loading, error, empty, success; filter/sort/pagination; responsive/accessibility notes.>

## Constraints

<Architecture, dependencies, deadlines.>

## Test expectations

<Levels and key scenarios incl. error and session cases.>

## Approval needs

<Anything requiring human approval: dependency, API, auth, architecture.>

## Mode (required)

plan-only | implementation authorized

## Example (illustrative only)

Goal: list, search, create, edit and delete products (hypothetical feature). Scope: list with search and pagination; create/edit form; delete with confirmation. Out of scope: image upload. Acceptance: 1) list shows loading, error and empty states; 2) search is debounced and reflected in the URL; 3) create validates name and price. API (illustrative, unconfirmed): `GET /products?search&page&pageSize`, `POST /products`, `PUT /products/:id`, `DELETE /products/:id`. Mode: plan-only.
