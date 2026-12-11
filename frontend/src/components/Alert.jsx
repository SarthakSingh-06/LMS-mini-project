import React from 'react';

export default function Alert({ type = 'success', text }) {
  if (!text) return null;
  return <div className={`alert alert-${type}`}>{text}</div>;
}
