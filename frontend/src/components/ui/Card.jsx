import styled from 'styled-components';

export const Card = styled.div`
  background-color: var(--bg-color);
  border: 1px solid var(--accents-2);
  border-radius: var(--radius);
  padding: 1.5rem;
  transition: var(--transition);
  box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.1), 0 2px 4px -1px rgba(0, 0, 0, 0.06);

  &:hover {
    border-color: var(--accents-3);
  }
`;
