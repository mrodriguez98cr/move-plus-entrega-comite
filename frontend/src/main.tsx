import React from 'react';
import ReactDOM from 'react-dom/client';
import Swal from 'sweetalert2';
import App from './App';
import './index.css';



window.alert = (message?: unknown) => {
  const text = String(message ?? '').replace(/^[✅❌🗑️]\s*/u, '');
  const isError = /error|no se pudo|falló/i.test(text);
  void Swal.fire({
    icon: isError ? 'error' : 'success',
    title: isError ? 'Ocurrió un error' : 'Operación completada',
    text,
    confirmButtonColor: '#aa0000',
  });
};

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);
