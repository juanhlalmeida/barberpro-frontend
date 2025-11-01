import React from 'react';
import Sidebar from './Sidebar';

const Layout = ({ children, activePage }) => {
  return (
    <div className="flex min-h-screen bg-dark">
      <Sidebar activePage={activePage} />
      <div className="flex-1 ml-64">
        <div className="p-8">
          {children}
        </div>
      </div>
    </div>
  );
};

export default Layout;