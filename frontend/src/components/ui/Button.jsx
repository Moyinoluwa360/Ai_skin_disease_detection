import styled, { css } from 'styled-components';

export const Button = styled.button`
  display: inline-flex;
  align-items: center;
  justify-content: center;
  border-radius: var(--radius);
  font-weight: 500;
  font-size: 0.875rem;
  padding: 0 1rem;
  height: 40px;
  transition: var(--transition);
  outline: none;
  border: 1px solid transparent;

  ${(props) => props.$variant === 'primary' && css`
    background-color: var(--fg-color);
    color: var(--bg-color);
    &:hover {
      background-color: var(--accents-7);
    }
  `}

  ${(props) => props.$variant === 'secondary' && css`
    background-color: var(--bg-color);
    color: var(--fg-color);
    border-color: var(--accents-2);
    &:hover {
      background-color: var(--accents-1);
      border-color: var(--accents-3);
    }
  `}

  ${(props) => props.$variant === 'ghost' && css`
    background-color: transparent;
    color: var(--accents-5);
    &:hover {
      color: var(--fg-color);
      background-color: var(--accents-1);
    }
  `}
  
  &:disabled {
    cursor: not-allowed;
    opacity: 0.5;
  }
`;
