import React, { createContext, useContext, useCallback } from 'react';
import { toast as rt, ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';

const ToastContext = createContext(null);

export const ToastProvider = ({ children }) => {
  const showToast = useCallback(({ message = '', variant = 'danger', duration = 3000 }) => {
    const options = { autoClose: duration, position: 'top-right' };
    if (variant === 'success') rt.success(message, options);
    else if (variant === 'info') rt.info(message, options);
    else if (variant === 'warning') rt.warn(message, options);
    else rt.error(message, options);
  }, []);

  return (
    <ToastContext.Provider value={{ showToast }}>
      {children}
  <ToastContainer newestOnTop position="top-right" />
    </ToastContext.Provider>
  );
};

export const useToast = () => {
  const ctx = useContext(ToastContext);
  if (!ctx) throw new Error('useToast must be used within ToastProvider');
  return ctx;
};

export default ToastContext;
