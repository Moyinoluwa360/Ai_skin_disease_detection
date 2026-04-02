import { createGlobalStyle } from 'styled-components';

export const GlobalStyles = createGlobalStyle`
  :root {
    --bg-color: #000000;
    --accents-1: #111111;
    --accents-2: #333333;
    --accents-3: #444444;
    --accents-4: #666666;
    --accents-5: #888888;
    --accents-6: #999999;
    --accents-7: #EAEAEA;
    --accents-8: #FAFAFA;
    --fg-color: #FFFFFF;
    
    --success: #0070F3;
    --error: #FF0000;
    --warning: #F5A623;

    --font-sans: -apple-system, BlinkMacSystemFont, "Segoe UI", "Roboto", "Oxygen", "Ubuntu", "Cantarell", "Fira Sans", "Droid Sans", "Helvetica Neue", sans-serif;
    --font-mono: Menlo, Monaco, Lucida Console, Liberation Mono, DejaVu Sans Mono, Bitstream Vera Sans Mono, Courier New, monospace;
    
    --radius: 6px;
    --gap: 24px;
    --transition: all 0.2s ease;
  }

  * {
    box-sizing: border-box;
    margin: 0;
    padding: 0;
  }

  html,
  body {
    background-color: var(--bg-color);
    color: var(--fg-color);
    font-family: var(--font-sans);
    line-height: 1.5;
    -webkit-font-smoothing: antialiased;
    text-rendering: optimizeLegibility;
  }

  a {
    color: inherit;
    text-decoration: none;
    transition: var(--transition);
  }

  a:hover {
    color: var(--accents-5);
  }

  button {
    font-family: inherit;
    cursor: pointer;
  }

  h1, h2, h3, h4, h5, h6 {
    font-weight: 600;
    letter-spacing: -0.02em;
    margin-bottom: 0.5rem;
  }

  /* Utility Classes for Layout */
  .container {
    max-width: 1200px;
    margin: 0 auto;
    padding: 0 var(--gap);
  }

  .mt-1 { margin-top: var(--gap); }
  .mt-2 { margin-top: calc(var(--gap) * 2); }
  .mb-1 { margin-bottom: var(--gap); }
  .mb-2 { margin-bottom: calc(var(--gap) * 2); }
  .text-center { text-align: center; }
  
  /* Form inputs basic resets */
  input, textarea {
    font-family: var(--font-sans);
    background: transparent;
  }
`;
