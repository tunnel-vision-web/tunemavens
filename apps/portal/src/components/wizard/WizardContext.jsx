import React, { createContext, useContext, useState, useCallback } from 'react';

const WizardContext = createContext({
  wizard: null,
  setWizardState: () => {},
  applyWizardState: () => {},
  clearWizard: () => {},
});

export function WizardProvider({ children }) {
  const [wizard, setWizard] = useState(null);

  const setWizardState = useCallback((state) => {
    setWizard((prev) => ({
      ...(prev || {}),
      state: { ...(prev?.state || {}), ...state },
    }));
  }, []);

  const applyWizardState = useCallback((appId, state) => {
    setWizard({
      appId,
      appliedFromWizard: true,
      state: state || {},
      appliedAt: Date.now(),
    });
  }, []);

  const clearWizard = useCallback(() => {
    setWizard(null);
  }, []);

  return (
    <WizardContext.Provider value={{ wizard, setWizardState, applyWizardState, clearWizard }}>
      {children}
    </WizardContext.Provider>
  );
}

export function useWizard() {
  return useContext(WizardContext);
}

export default WizardContext;
