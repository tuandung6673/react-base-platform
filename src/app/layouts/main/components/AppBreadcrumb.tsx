import { HomeOutlined } from '@ant-design/icons';
import { Breadcrumb } from 'antd';
import { Link, useLocation } from 'react-router';

import { getActiveNavigationItem } from '../navigation';

export function AppBreadcrumb() {
  const { pathname } = useLocation();

  const activeItem = getActiveNavigationItem(pathname);

  return (
    <Breadcrumb
      items={[
        {
          title: (
            <Link to="/admin">
              <HomeOutlined /> Home
            </Link>
          ),
        },
        ...(activeItem
          ? [
              {
                title: activeItem.label,
              },
            ]
          : []),
      ]}
    />
  );
}
