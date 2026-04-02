import styled from 'styled-components';

export const Input = styled.input`
  width: 100%;
  padding: 0.5rem 0.75rem;
  border-radius: var(--radius);
  border: 1px solid var(--accents-2);
  background-color: var(--bg-color);
  color: var(--fg-color);
  font-size: 0.875rem;
  transition: var(--transition);
  outline: none;

  &:hover {
    border-color: var(--accents-3);
  }

  &:focus {
    border-color: var(--fg-color);
    box-shadow: 0 0 0 1px var(--fg-color);
  }

  &:disabled {
    cursor: not-allowed;
    opacity: 0.5;
  }
`;

export const Label = styled.label`
  display: block;
  font-size: 0.875rem;
  font-weight: 500;
  margin-bottom: 0.5rem;
  color: var(--accents-6);
`;
