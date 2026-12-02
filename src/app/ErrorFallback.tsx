import { Button, Result } from 'antd';

interface ErrorFallbackProps {
  onReset: () => void;
}

export function ErrorFallback({ onReset }: ErrorFallbackProps) {
  return (
    <Result
      status="error"
      title="Something went wrong"
      subTitle="An unexpected error occurred. Please try again."
      extra={[
        <Button key="retry" type="primary" onClick={onReset}>
          Try again
        </Button>,

        <Button key="reload" onClick={() => window.location.reload()}>
          Reload page
        </Button>,
      ]}
    />
  );
}
