import { useCallback, useEffect, useState } from 'react';
import { AppDataContext } from './contexts';

const DEFAULT_PROFILE = {
  ownerName: 'Aarav Mehta',
  businessName: 'Mehta Precision Components',
  sector: 'Manufacturing & Engineering',
  stageKey: 'small',
  annualTurnover: '₹1.8 Crore',
  udyamRegistered: true,
  city: 'Ahmedabad, Gujarat',
  email: 'aarav@mehtaprecision.in',
};

const DEFAULT_SAVED_SCHEMES = [
  { schemeId: 'mudra-pmmy', status: 'In Review', updatedAt: '2026-12-10' },
  { schemeId: 'cgtmse-guarantee', status: 'Saved', updatedAt: '2026-12-14' },
];

/**
 * Manages authentication session, role-based access, business profile, and saved scheme tracking.
 * Persists session and preferences cleanly in localStorage.
 */
export function AppDataProvider({ children }) {
  const [isLoggingOut, setIsLoggingOut] = useState(false);

  const [user, setUser] = useState(() => {
    try {
      const stored = localStorage.getItem('vm_user');
      return stored ? JSON.parse(stored) : null;
    } catch {
      return null;
    }
  });

  const [businessProfile, setBusinessProfile] = useState(() => {
    try {
      const stored = localStorage.getItem('vm_profile');
      return stored ? JSON.parse(stored) : DEFAULT_PROFILE;
    } catch {
      return DEFAULT_PROFILE;
    }
  });

  const [savedSchemes, setSavedSchemes] = useState(() => {
    try {
      const stored = localStorage.getItem('vm_saved_schemes');
      return stored ? JSON.parse(stored) : DEFAULT_SAVED_SCHEMES;
    } catch {
      return DEFAULT_SAVED_SCHEMES;
    }
  });

  useEffect(() => {
    if (user) {
      localStorage.setItem('vm_user', JSON.stringify(user));
    } else {
      localStorage.removeItem('vm_user');
    }
  }, [user]);

  useEffect(() => {
    localStorage.setItem('vm_profile', JSON.stringify(businessProfile));
  }, [businessProfile]);

  useEffect(() => {
    localStorage.setItem('vm_saved_schemes', JSON.stringify(savedSchemes));
  }, [savedSchemes]);

  const isAuthenticated = Boolean(user && user.email && user.role);

  const hasRole = (allowedRoles = []) => {
    if (!isAuthenticated) return false;
    if (!allowedRoles || allowedRoles.length === 0) return true;
    return allowedRoles.includes(user.role);
  };

  /** Authenticates user session with role metadata */
  const loginUser = ({ email, name, role = 'entrepreneur' }) => {
    setIsLoggingOut(false);
    const cleanName = name || businessProfile.ownerName || 'Business Owner';
    setUser({
      email,
      name: cleanName,
      role,
      authenticatedAt: new Date().toISOString(),
    });
  };

  /** Registers a new entrepreneur account, updates profile, and creates session */
  const registerUser = ({ ownerName, businessName, email, sector, stageKey, city }) => {
    setIsLoggingOut(false);
    setUser({
      email,
      name: ownerName,
      role: 'entrepreneur',
      authenticatedAt: new Date().toISOString(),
    });
    setBusinessProfile((prev) => ({
      ...prev,
      ownerName,
      businessName: businessName || prev.businessName,
      email,
      sector: sector || prev.sector,
      stageKey: stageKey || prev.stageKey,
      city: city || prev.city,
    }));
  };

  /** Clears authenticated session completely and flags clean logout redirect */
  const logoutUser = () => {
    setIsLoggingOut(true);
    setUser(null);
    localStorage.removeItem('vm_user');
  };

  const clearLogoutFlag = useCallback(() => setIsLoggingOut(false), []);

  const toggleSaveScheme = (schemeId) => {
    if (!isAuthenticated) return;
    setSavedSchemes((prev) => {
      const exists = prev.some((item) => item.schemeId === schemeId);
      if (exists) {
        return prev.filter((item) => item.schemeId !== schemeId);
      }
      return [
        ...prev,
        {
          schemeId,
          status: 'Saved',
          updatedAt: new Date().toISOString().slice(0, 10),
        },
      ];
    });
  };

  const updateSchemeStatus = (schemeId, status) => {
    setSavedSchemes((prev) =>
      prev.map((item) =>
        item.schemeId === schemeId
          ? { ...item, status, updatedAt: new Date().toISOString().slice(0, 10) }
          : item
      )
    );
  };

  const updateBusinessProfile = (updates) => {
    setBusinessProfile((prev) => ({ ...prev, ...updates }));
    if (updates.ownerName && user) {
      setUser((prev) => ({ ...prev, name: updates.ownerName }));
    }
  };

  const isSchemeSaved = (schemeId) =>
    isAuthenticated && savedSchemes.some((item) => item.schemeId === schemeId);

  return (
    <AppDataContext.Provider
      value={{
        user,
        isAuthenticated,
        isLoggingOut,
        hasRole,
        businessProfile,
        savedSchemes,
        loginUser,
        registerUser,
        logoutUser,
        clearLogoutFlag,
        toggleSaveScheme,
        updateSchemeStatus,
        updateBusinessProfile,
        isSchemeSaved,
      }}
    >
      {children}
    </AppDataContext.Provider>
  );
}
