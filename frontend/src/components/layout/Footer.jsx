import React from 'react';
import styled from 'styled-components';

const FooterContainer = styled.footer`
  border-top: 1px solid var(--accents-2);
  padding: 2rem var(--gap);
  margin-top: 4rem;
`;

const FooterContent = styled.div`
  max-width: 1200px;
  margin: 0 auto;
  display: flex;
  justify-content: space-between;
  align-items: center;
  color: var(--accents-5);
  font-size: 0.875rem;

  @media (max-width: 600px) {
    flex-direction: column;
    gap: 1rem;
    text-align: center;
  }
`;

export default function Footer() {
  return (
    <FooterContainer>
      <FooterContent>
        <div>
          &copy; {new Date().getFullYear()} Skin Disease Detection AI. All rights reserved.
        </div>
        <div>
          Powered by Hugging Face
        </div>
      </FooterContent>
    </FooterContainer>
  );
}
