import { screen } from '@testing-library/react';
import { Route, Routes, useLocation, useNavigate } from 'react-router';

import { renderWithProviders } from '../../../../tests/render-with-providers';
import { UsersPage } from './UsersPage';

/** Exposes the current URL and history navigation, which MemoryRouter has no UI for. */
function LocationProbe() {
  const location = useLocation();
  const navigate = useNavigate();

  return (
    <div>
      <output data-testid="location">{`${location.pathname}${location.search}`}</output>
      <button type="button" onClick={() => void navigate(-1)}>
        History back
      </button>
      <button type="button" onClick={() => void navigate(1)}>
        History forward
      </button>
    </div>
  );
}

/** Renders the real UsersPage with an authenticated session and the MSW backend. */
export function renderUsersPage(url = '/users') {
  return renderWithProviders(
    <Routes>
      <Route
        path="/users"
        element={
          <>
            <UsersPage />
            <LocationProbe />
          </>
        }
      />
    </Routes>,
    { initialEntries: [url], authenticated: true },
  );
}

/** Current URL search parameters as rendered by LocationProbe. */
export function currentSearchParams() {
  const value = screen.getByTestId('location').textContent ?? '';

  return new URLSearchParams(value.split('?')[1] ?? '');
}

/** Names in the visible table rows, in order. */
export function visibleUserNames() {
  return Array.from(document.querySelectorAll('tbody tr[data-row-key] td:first-child')).map(
    (cell) => cell.textContent,
  );
}
