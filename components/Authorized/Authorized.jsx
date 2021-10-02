import React from 'react';

const Authorized = ({
  children,
  authority,
  noMatch = null,
}) => {
  const childrenRender = typeof children === 'undefined' ? null : children;
  const dom = check(authority, childrenRender, noMatch);
  return <>{dom}</>;
};

export default Authorized;
