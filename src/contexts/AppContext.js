import React, { createContext, useContext } from 'react';
import useLocalStorage from '../hooks/useLocalStorage';

const AppContext = createContext(null);

export const AppProvider = ({ children }) => {
  const [selectedTeamCode, setSelectedTeamCode] = useLocalStorage('selectedTeamCode', 'mi');

  return (
    <AppContext.Provider value={{ selectedTeamCode, setSelectedTeamCode }}>
      {children}
    </AppContext.Provider>
  );
};

export const useAppContext = () => {
  const context = useContext(AppContext);
  if (!context) {
    throw new Error('useAppContext must be used within AppProvider');
  }
  return context;
};
