// Shared loading and message components.
import Alert from 'react-bootstrap/Alert';
import Spinner from 'react-bootstrap/Spinner';

export function Loading({ text }) {
  return (
    <p className="muted app-loading" role="status">
      <Spinner as="span" animation="border" size="sm" /> {text}
    </p>
  );
}

export function Message({ feedback }) {
  if (!feedback) return null;
  return (
    <Alert variant={feedback.type} className="app-alert">
      {feedback.text}
    </Alert>
  );
}
