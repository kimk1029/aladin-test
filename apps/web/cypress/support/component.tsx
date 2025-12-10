import { mount } from 'cypress/react18';
import { Provider } from 'react-redux';
import { configureStore } from '@reduxjs/toolkit';
import searchReducer from '../../src/store/slices/searchSlice';

Cypress.Commands.add('mountWithRedux', (component: React.ReactElement) => {
  const store = configureStore({
    reducer: {
      search: searchReducer,
    },
  });

  return mount(<Provider store={store}>{component}</Provider>);
});

declare global {
  namespace Cypress {
    interface Chainable {
      mountWithRedux(component: React.ReactElement): Chainable;
    }
  }
}

