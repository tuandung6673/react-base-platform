import { screen } from '@testing-library/react';
import { Route, Routes, useLocation, useNavigate } from 'react-router';

import { renderWithProviders } from '../../../../tests/render-with-providers';
import { ProductsPage } from './ProductsPage';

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

/** Renders the real ProductsPage with an authenticated session and the MSW backend. */
export function renderProductsPage(url = '/products') {
  return renderWithProviders(
    <Routes>
      <Route
        path="/products"
        element={
          <>
            <ProductsPage />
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
export function visibleProductNames() {
  return Array.from(document.querySelectorAll('tbody tr[data-row-key] td:first-child')).map(
    (cell) => cell.textContent,
  );
}
