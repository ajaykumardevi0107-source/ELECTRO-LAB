import React from 'react';
import { createRoot } from 'react-dom/client';
import htm from 'htm';

export { React, createRoot };
export const html = htm.bind(React.createElement);

export function cx(...classes) {
  return classes.filter(Boolean).join(' ');
}
