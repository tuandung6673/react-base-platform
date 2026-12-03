import { Flex, Spin } from 'antd';

import type { CSSProperties } from 'react';

interface PageLoaderProps {
  /** Height of the centered loading area, e.g. '100vh' for a full screen. */
  minHeight?: CSSProperties['minHeight'];
}

/** Centered loading indicator for route-level Suspense fallbacks. */
export function PageLoader({ minHeight }: PageLoaderProps) {
  return (
    <Flex
      align="center"
      justify="center"
      role="status"
      aria-label="Loading page"
      style={{ minHeight }}
    >
      <Spin size="large" />
    </Flex>
  );
}
