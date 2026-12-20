import React, { useState } from 'react';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import HomePage from './pages/HomePage';
import OrdersPage from './pages/OrdersPage';

const VALID_STORES = ['Veloce Goods', 'UrbanNest USA', 'PeakStyle Co'];

export default function App() {
  const [selectedStore, setSelectedStore] = useState(() => {
    const saved = localStorage.getItem('cj_selected_store');
    return VALID_STORES.includes(saved) ? saved : 'Veloce Goods';
  });

  const handleSelectStore = (storeName) => {
    setSelectedStore(storeName);
    localStorage.setItem('cj_selected_store', storeName);
  };

  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Navigate to="/home" replace />} />
        <Route
          path="/home"
          element={<HomePage selectedStore={selectedStore} onSelectStore={handleSelectStore} />}
        />
        <Route
          path="/orders"
          element={<OrdersPage selectedStore={selectedStore} onSelectStore={handleSelectStore} />}
        />
        <Route path="*" element={<Navigate to="/home" replace />} />
      </Routes>
    </BrowserRouter>
  );
}
