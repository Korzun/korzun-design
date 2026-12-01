import { createContext, useContext } from 'react';

const CardHeaderActionContext = createContext(false);

/** Internal. Provider marking everything inside as sitting in a Card's `headerAction` slot. Not exported from the barrel. */
export const CardHeaderActionProvider = CardHeaderActionContext.Provider;

/** Internal. True inside a Card's `headerAction`, where a Switch defaults to the pill track. */
export const useInCardHeaderAction = (): boolean => useContext(CardHeaderActionContext);
