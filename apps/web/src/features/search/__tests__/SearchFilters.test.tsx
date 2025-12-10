import { render, screen, fireEvent } from '@testing-library/react';
import { Provider } from 'react-redux';
import { configureStore } from '@reduxjs/toolkit';
import { SearchFilters } from '../components/SearchFilters';
import searchReducer from '../../../store/slices/searchSlice';

const createMockStore = () => {
  return configureStore({
    reducer: {
      search: searchReducer,
    },
  });
};

describe('SearchFilters', () => {
  it('renders all filter fields', () => {
    const store = createMockStore();
    const mockOnSearch = jest.fn();

    render(
      <Provider store={store}>
        <SearchFilters onSearch={mockOnSearch} />
      </Provider>
    );

    expect(screen.getByLabelText(/검색어/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/계정 유형/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/이름\/성명/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/이메일/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/리포지토리 수/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/위치/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/주요 언어/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/계정 생성일/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/팔로워 수/i)).toBeInTheDocument();
  });

  it('calls onSearch when form is submitted', () => {
    const store = createMockStore();
    const mockOnSearch = jest.fn();

    render(
      <Provider store={store}>
        <SearchFilters onSearch={mockOnSearch} />
      </Provider>
    );

    const searchButton = screen.getByRole('button', { name: /검색/i });
    fireEvent.click(searchButton);

    expect(mockOnSearch).toHaveBeenCalled();
  });
});

