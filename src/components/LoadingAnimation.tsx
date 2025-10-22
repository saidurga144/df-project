import React from 'react';

const LoadingAnimation: React.FC<{ className?: string; size?: number }> = ({ className, size = 20 }) => {
  const style = { width: size, height: size } as React.CSSProperties;
  return (
    <video
      src="https://v.ftcdn.net/15/45/78/02/240_F_1545780254_96HbGxCL5qBVUNRmKVhBLyyl3N0sPXDc_ST.mp4"
      autoPlay
      muted
      loop
      playsInline
      className={className}
      style={{ ...style, objectFit: 'cover' }}
      aria-hidden
    />
  );
};

export default LoadingAnimation;
