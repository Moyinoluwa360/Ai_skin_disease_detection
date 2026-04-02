import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import styled from 'styled-components';
import { useAuth } from '../../context/AuthContext';
import { Button } from '../ui/Button';

const NavContainer = styled.nav`
  position: sticky;
  top: 0;
  z-index: 100;
  background-color: rgba(0, 0, 0, 0.8);
  backdrop-filter: blur(12px);
  border-bottom: 1px solid var(--accents-2);
  padding: 0.75rem var(--gap);
`;

const NavContent = styled.div`
  max-width: 1200px;
  margin: 0 auto;
  display: flex;
  align-items: center;
  justify-content: space-between;
`;

const Logo = styled(Link)`
  font-weight: 600;
  font-size: 1.125rem;
  display: flex;
  align-items: center;
  gap: 0.5rem;
  color: var(--fg-color);
  
  svg {
    width: 24px;
    height: 24px;
  }
`;

const NavLinks = styled.div`
  display: flex;
  align-items: center;
  gap: 1rem;

  @media (max-width: 600px) {
    gap: 0.5rem;
  }
`;

const StyledLink = styled(Link)`
  font-size: 0.875rem;
  color: var(--accents-5);
  font-weight: 500;
  
  &:hover {
    color: var(--fg-color);
  }
`;

const UserProfile = styled.div`
  display: flex;
  align-items: center;
  gap: 0.75rem;
  padding-left: 1rem;
  border-left: 1px solid var(--accents-2);
`;

const Avatar = styled.div`
  width: 32px;
  height: 32px;
  border-radius: 50%;
  background-color: var(--accents-2);
  display: flex;
  align-items: center;
  justify-content: center;
  overflow: hidden;
  color: var(--fg-color);
  font-weight: 600;
  
  img {
    width: 100%;
    height: 100%;
    object-fit: cover;
  }
`;

const UserName = styled.span`
  font-size: 0.875rem;
  font-weight: 500;
  color: var(--accents-7);
`;

export default function Navbar() {
  const { user, signOut } = useAuth();
  const navigate = useNavigate();

  const handleLogout = async () => {
    await signOut();
    navigate('/');
  };

  return (
    <NavContainer>
      <NavContent>
        <Logo to="/">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <path strokeLinecap="round" strokeLinejoin="round" d="M12 2L2 7l10 5 10-5-10-5zM2 17l10 5 10-5M2 12l10 5 10-5" />
          </svg>
          Skin Disease Detection AI
        </Logo>

        <NavLinks>
          <StyledLink to="/">Home</StyledLink>
          {user && <StyledLink to="/records">Records</StyledLink>}

          {user ? (
            <UserProfile>
              <UserName>
                {user.user_metadata?.full_name?.split(' ')[0] ||
                  user.user_metadata?.name?.split(' ')[0] ||
                  user.email.split('@')[0]}
              </UserName>
              <Avatar>
                {user.user_metadata?.avatar_url ? (
                  <img src={user.user_metadata?.avatar_url} alt="Profile" />
                ) : (
                  (user.user_metadata?.full_name?.[0] || user.user_metadata?.name?.[0] || user.email[0]).toUpperCase()
                )}
              </Avatar>
              <Button $variant="secondary" onClick={handleLogout} style={{ marginLeft: '1rem' }}>Log out</Button>
            </UserProfile>
          ) : (
            <div style={{ paddingLeft: '1rem', borderLeft: '1px solid var(--accents-2)' }}>
              <Button $variant="primary" onClick={() => navigate('/login')}>Login</Button>
            </div>
          )}
        </NavLinks>
      </NavContent>
    </NavContainer>
  );
}
