import React from 'react';
import { render, screen } from '@testing-library/react';
import PrivacyPolicy from '../PrivacyPolicy';
import styles from './PrivacyPolicy.module.scss';

describe('PrivacyPolicy', () => {
  it('should render a div with the correct class name', () => {
    const { container } = render(<PrivacyPolicy />);

    expect(container.firstChild).toHaveClass(styles.privacyContainer);
  });

  it('should render a container div', () => {
    const { container } = render(<PrivacyPolicy />);

    expect(container.querySelector('div.container')).toBeInTheDocument();
  });

  it('should render a logo image with the correct props', () => {
    render(<PrivacyPolicy />);

    const logo = screen.getByAltText('SPICE');

    expect(logo.tagName).toBe('IMG');
    expect(logo).toHaveClass(styles.logo);
  });

  it('should render an h1 element with the correct class name and text', () => {
    render(<PrivacyPolicy />);

    const title = screen.getByRole('heading', { level: 1, name: 'Privacy Statement' });

    expect(title).toHaveClass(styles.privacyTitle);
  });

  it('should point to the organisation running the installation and not name a company', () => {
    const { container } = render(<PrivacyPolicy />);

    expect(container).toHaveTextContent('The organisation that runs this installation decides');
    expect(container).not.toHaveTextContent(/medtronic|uhis/i);
  });
});
