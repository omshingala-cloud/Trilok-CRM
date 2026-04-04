import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import { Card, Input, Select, Btn } from '../src/components/shared/UIComponents';

describe('Card', () => {
  it('renders children', () => {
    render(<Card><p>Hello World</p></Card>);
    expect(screen.getByText('Hello World')).toBeTruthy();
  });

  it('applies custom styles', () => {
    const { container } = render(<Card style={{ padding: 20 }}>Content</Card>);
    expect(container.firstChild.style.padding).toBe('20px');
  });

  it('passes through additional props', () => {
    render(<Card data-testid="my-card">Content</Card>);
    expect(screen.getByTestId('my-card')).toBeTruthy();
  });
});

describe('Input', () => {
  it('renders with label', () => {
    render(<Input label="Email" />);
    expect(screen.getByText('Email')).toBeTruthy();
  });

  it('renders without label', () => {
    const { container } = render(<Input placeholder="Type here" />);
    expect(container.querySelector('input')).toBeTruthy();
    expect(container.querySelector('label')).toBeFalsy();
  });

  it('passes props to input element', () => {
    render(<Input label="Name" placeholder="Enter name" type="text" />);
    const input = screen.getByPlaceholderText('Enter name');
    expect(input.type).toBe('text');
  });

  // Accessibility: htmlFor/id pairing
  it('associates label with input via htmlFor/id', () => {
    const { container } = render(<Input label="Username" />);
    const label = container.querySelector('label');
    const input = container.querySelector('input');
    expect(label).toBeTruthy();
    expect(input).toBeTruthy();
    expect(label.getAttribute('for')).toBeTruthy();
    expect(input.getAttribute('id')).toBeTruthy();
    expect(label.getAttribute('for')).toBe(input.getAttribute('id'));
  });

  it('uses custom id when provided', () => {
    const { container } = render(<Input label="Email" id="custom-email" />);
    const label = container.querySelector('label');
    const input = container.querySelector('input');
    expect(input.getAttribute('id')).toBe('custom-email');
    expect(label.getAttribute('for')).toBe('custom-email');
  });

  it('generates unique ids for multiple inputs', () => {
    const { container } = render(
      <div>
        <Input label="First" />
        <Input label="Second" />
      </div>
    );
    const inputs = container.querySelectorAll('input');
    expect(inputs[0].id).not.toBe(inputs[1].id);
  });
});

describe('Select', () => {
  it('renders with label and options', () => {
    render(
      <Select label="Status">
        <option value="open">Open</option>
        <option value="closed">Closed</option>
      </Select>
    );
    expect(screen.getByText('Status')).toBeTruthy();
    expect(screen.getByText('Open')).toBeTruthy();
    expect(screen.getByText('Closed')).toBeTruthy();
  });

  it('renders without label', () => {
    const { container } = render(
      <Select>
        <option>A</option>
      </Select>
    );
    expect(container.querySelector('select')).toBeTruthy();
    expect(container.querySelector('label')).toBeFalsy();
  });

  // Accessibility: htmlFor/id pairing
  it('associates label with select via htmlFor/id', () => {
    const { container } = render(
      <Select label="Country">
        <option>India</option>
      </Select>
    );
    const label = container.querySelector('label');
    const select = container.querySelector('select');
    expect(label.getAttribute('for')).toBeTruthy();
    expect(select.getAttribute('id')).toBeTruthy();
    expect(label.getAttribute('for')).toBe(select.getAttribute('id'));
  });
});

describe('Btn', () => {
  it('renders children text', () => {
    render(<Btn>Click Me</Btn>);
    expect(screen.getByText('Click Me')).toBeTruthy();
  });

  it('calls onClick handler', () => {
    let clicked = false;
    render(<Btn onClick={() => { clicked = true; }}>Go</Btn>);
    screen.getByText('Go').click();
    expect(clicked).toBe(true);
  });

  it('supports variant prop', () => {
    const { container: ghost } = render(<Btn variant="ghost">Ghost</Btn>);
    const { container: danger } = render(<Btn variant="danger">Danger</Btn>);
    expect(ghost.querySelector('button').style.background).not.toBe(danger.querySelector('button').style.background);
  });

  it('applies custom styles', () => {
    const { container } = render(<Btn style={{ width: '100%' }}>Full</Btn>);
    expect(container.querySelector('button').style.width).toBe('100%');
  });

  // Accessibility: button role
  it('renders as a button element with implicit button role', () => {
    render(<Btn>Submit</Btn>);
    expect(screen.getByRole('button', { name: 'Submit' })).toBeTruthy();
  });
});

describe('ErrorBoundary', () => {
  it('exports ErrorBoundary component', async () => {
    const mod = await import('../src/components/shared/ErrorBoundary.jsx');
    expect(mod.ErrorBoundary).toBeDefined();
    expect(typeof mod.ErrorBoundary).toBe('function');
  });

  it('renders children when no error', async () => {
    const { ErrorBoundary } = await import('../src/components/shared/ErrorBoundary.jsx');
    render(
      <ErrorBoundary>
        <div data-testid="child">OK</div>
      </ErrorBoundary>
    );
    expect(screen.getByTestId('child')).toBeTruthy();
  });
});
