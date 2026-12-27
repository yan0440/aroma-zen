import React, { memo } from 'react';
import DataCard from './DataCard';

function ViewCardModal({ item, onClose }) {
  if (!item) {
    return null;
  }

  return (
    <div
      style={{ width: '100%', maxWidth: 512 }}
      onClick={(event) => event.stopPropagation()}
    >
      <DataCard item={item} onClose={onClose} />
    </div>
  );
}

export default memo(ViewCardModal);