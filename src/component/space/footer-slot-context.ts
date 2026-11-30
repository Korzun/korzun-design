import { createContext, useContext } from 'react';

const FooterSlotContext = createContext(false);

/** Internal. Provider marking its direct content as sitting in a Card or Modal footer. A Space resets it for its own children. Not exported from the barrel. */
export const FooterSlotProvider = FooterSlotContext.Provider;

/** Internal. True for a Space placed directly in a Card or Modal footer, where it grows to the footer's width. */
export const useInFooterSlot = (): boolean => useContext(FooterSlotContext);
