import { describe, it, expect, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import Home from '../../app/page';

// Mock next/image
vi.mock('next/image', () => ({
  default: ({ src, alt, ...props }: { src: string; alt: string; [key: string]: unknown }) => (
    // eslint-disable-next-line @next/next/no-img-element
    <img src={src} alt={alt} {...props} />
  ),
}));

describe('Home Page', () => {
  it('renders without crashing', () => {
    render(<Home />);
    expect(document.body).toBeDefined();
  });

  it('displays the Next.js logo', () => {
    render(<Home />);
    const logo = screen.getByAltText('Next.js logo');
    expect(logo).toBeInTheDocument();
  });

  it('displays the main heading', () => {
    render(<Home />);
    const heading = screen.getByRole('heading', { level: 1 });
    expect(heading).toHaveTextContent('To get started, edit the page.tsx file.');
  });

  it('contains link to Templates', () => {
    render(<Home />);
    const templatesLink = screen.getByRole('link', { name: /templates/i });
    expect(templatesLink).toHaveAttribute('href', expect.stringContaining('vercel.com/templates'));
  });

  it('contains link to Learning center', () => {
    render(<Home />);
    const learningLink = screen.getByRole('link', { name: /learning/i });
    expect(learningLink).toHaveAttribute('href', expect.stringContaining('nextjs.org/learn'));
  });

  it('contains Deploy Now button', () => {
    render(<Home />);
    const deployLink = screen.getByRole('link', { name: /deploy now/i });
    expect(deployLink).toHaveAttribute('href', expect.stringContaining('vercel.com/new'));
    expect(deployLink).toHaveAttribute('target', '_blank');
  });

  it('contains Documentation link', () => {
    render(<Home />);
    const docsLink = screen.getByRole('link', { name: /documentation/i });
    expect(docsLink).toHaveAttribute('href', expect.stringContaining('nextjs.org/docs'));
    expect(docsLink).toHaveAttribute('target', '_blank');
  });

  it('has proper accessibility attributes for external links', () => {
    render(<Home />);
    const externalLinks = screen.getAllByRole('link').filter(
      link => link.getAttribute('target') === '_blank'
    );
    
    externalLinks.forEach(link => {
      expect(link).toHaveAttribute('rel', expect.stringContaining('noopener'));
    });
  });

  it('renders with proper structure', () => {
    const { container } = render(<Home />);
    
    // Should have main element
    const main = container.querySelector('main');
    expect(main).toBeInTheDocument();
    
    // Should have flex container
    const flexDiv = container.querySelector('.flex');
    expect(flexDiv).toBeInTheDocument();
  });
});
