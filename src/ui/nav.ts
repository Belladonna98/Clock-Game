import { createContext, useContext } from 'react';
import type { Route } from '../App';

export const NavContext = createContext<(r: Route) => void>(() => {});
export const useNav = () => useContext(NavContext);
