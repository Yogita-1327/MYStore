
import { Link } from 'react-router-dom';
import { useStore } from '../context';

export default function Toast() {
  const { notification, clearNotification } = useStore();

  if (!notification) return null;

  const isSuccess = notification.type === 'success';

  return (
    <div
      className={`toast-notification ${isSuccess ? 'toast-success' : 'toast-error'}`}
      role="status"
      aria-live="polite"
    >
      <span className="toast-icon">
        {isSuccess ? '✓' : '!'}
      </span>

      <div className="toast-content">
        <strong>{notification.title}</strong>
        <p>{notification.message}</p>
      </div>

      {isSuccess && (
        <Link to="/cart" onClick={clearNotification}>
          View cart
        </Link>
      )}

      <button
        className="toast-close"
        onClick={clearNotification}
        aria-label="Close notification"
      >
        ×
      </button>
    </div>
  );
}
