# Bug Task Template

**(required)** fields must be filled. Redact tokens and personal data.

## Actual behavior (required)

<What happens.>

## Expected behavior (required)

<What should happen.>

## Reproduction steps (required)

1. <Step>

## Environment

<Browser, mode (dev/mock/test), commit or branch.>

## Evidence

<Error text, failing test name, screenshots; redacted.>

## Frequency

<Always / intermittent / once.>

## Impact

<Who or what is affected.>

## Scope

<Area of code suspected; what must not change.>

## Acceptance (required)

<How we know it is fixed, including regression test.>

## Mode (required)

investigate-only | fix authorized

## Example (illustrative only)

Actual: after deleting the only item on page 3 of a list, the page shows an empty table. Expected: the list returns to the last valid page. Steps: open list page 3, delete the single item, observe. Environment: dev with mock backend. Frequency: always. Acceptance: regression test for page correction after delete. Mode: investigate-only.
