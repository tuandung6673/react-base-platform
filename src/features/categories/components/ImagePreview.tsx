import { PictureOutlined } from '@ant-design/icons';
import { Typography } from 'antd';
import { useState } from 'react';

import styles from './ImagePreview.module.scss';

/** Preview of the typed image URL. Give it `key={url}` so a new URL is tried again. */
export function ImagePreview({ url }: { url: string }) {
  const [failed, setFailed] = useState(false);

  return (
    <div className={styles.frame}>
      {url && !failed ? (
        <img
          className={styles.image}
          src={url}
          alt="Xem trước ảnh"
          onError={() => setFailed(true)}
        />
      ) : (
        <Typography.Text type="secondary" className={styles.placeholder}>
          <PictureOutlined className={styles.icon} />
          {failed ? 'Không tải được ảnh' : 'Chưa có ảnh'}
        </Typography.Text>
      )}
    </div>
  );
}
