// @vitest-environment jsdom
import { cleanup, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import {
  Button, Input, Badge, Card, Switch, Avatar,
  Tabs, StatCard, SearchInput, Select
} from './index'

describe('CareerOS UI Component Library', () => {
  beforeEach(() => {
    cleanup()
  })
  afterEach(cleanup)

  describe('Button', () => {
    it('renders primary gradient button by default', () => {
      render(<Button>Submit</Button>)
      const button = screen.getByRole('button', { name: 'Submit' })
      expect(button).toBeTruthy()
      expect(button.className).toContain('btn-primary-gradient')
    })

    it('renders loading spinner and disables button when isLoading is true', () => {
      render(<Button isLoading>Saving</Button>)
      const button = screen.getByRole('button') as HTMLButtonElement
      expect(button.disabled).toBe(true)
      expect(button.querySelector('svg')).toBeTruthy()
    })

    it('renders secondary and danger variants', () => {
      const { rerender } = render(<Button variant="secondary">Cancel</Button>)
      expect(screen.getByRole('button', { name: 'Cancel' }).className).toContain('btn-secondary')

      rerender(<Button variant="danger">Delete</Button>)
      expect(screen.getByRole('button', { name: 'Delete' }).className).toContain('btn-danger')
    })
  })

  describe('Input', () => {
    it('renders label, input, and helper text', () => {
      render(<Input label="Email address" helperText="We will never share your email" placeholder="you@domain.com" />)
      expect(screen.getByLabelText('Email address')).toBeTruthy()
      expect(screen.getByText('We will never share your email')).toBeTruthy()
      expect(screen.getByPlaceholderText('you@domain.com')).toBeTruthy()
    })

    it('displays error state correctly', () => {
      render(<Input label="Password" error="Password must be at least 8 characters" />)
      expect(screen.getByText('Password must be at least 8 characters')).toBeTruthy()
      const input = screen.getByLabelText('Password')
      expect(input.className).toContain('border-[#EF4444]')
    })
  })

  describe('Badge', () => {
    it('renders status badges with dot indicator', () => {
      render(<Badge variant="interview" dot>Interview Scheduled</Badge>)
      const badge = screen.getByText('Interview Scheduled')
      expect(badge).toBeTruthy()
      expect(badge.className).toContain('text-[#A7F3D0]')
    })

    it('renders offer, applied, and wishlist variants', () => {
      const { rerender } = render(<Badge variant="offer">Offer</Badge>)
      expect(screen.getByText('Offer').className).toContain('text-[#FBCFE8]')

      rerender(<Badge variant="applied">Applied</Badge>)
      expect(screen.getByText('Applied').className).toContain('text-[#93C5FD]')

      rerender(<Badge variant="wishlist">Wishlist</Badge>)
      expect(screen.getByText('Wishlist').className).toContain('text-[#C4B5FD]')
    })
  })

  describe('Card', () => {
    it('renders elevated card variant by default', () => {
      const { container } = render(<Card>Card content</Card>)
      expect((container.firstChild as HTMLElement).className).toContain('card-elevated')
    })

    it('renders subtle and interactive focus card variants', () => {
      const { container, rerender } = render(<Card variant="subtle">Subtle</Card>)
      expect((container.firstChild as HTMLElement).className).toContain('card-subtle-border')

      rerender(<Card variant="interactive">Interactive</Card>)
      expect((container.firstChild as HTMLElement).className).toContain('card-interactive-focus')
    })
  })

  describe('Switch', () => {
    it('handles toggle interactions and reflects checked state', async () => {
      const user = userEvent.setup()
      let checked = false
      const handleChange = vi.fn((e) => { checked = e.target.checked })

      render(<Switch label="Dark mode" checked={checked} onChange={handleChange} />)
      const input = screen.getByRole('checkbox') as HTMLInputElement
      expect(input.checked).toBe(false)

      await user.click(input)
      expect(handleChange).toHaveBeenCalled()
    })
  })

  describe('Avatar', () => {
    it('renders initials when no image src is provided', () => {
      render(<Avatar name="Aryan Gupta" />)
      expect(screen.getByText('AG')).toBeTruthy()
    })

    it('renders status indicator when status prop is provided', () => {
      const { container } = render(<Avatar name="Taylor Swift" status="online" />)
      expect(container.querySelector('.bg-\\[\\#10B981\\]')).toBeTruthy()
    })
  })

  describe('StatCard', () => {
    it('renders metric label, value, and trend', () => {
      render(<StatCard label="Total Applications" value="34" trend="+5 this week" />)
      expect(screen.getByText('Total Applications')).toBeTruthy()
      expect(screen.getByText('34')).toBeTruthy()
      expect(screen.getByText('+5 this week')).toBeTruthy()
    })

    it('renders highlighted variant in electric violet', () => {
      const { container } = render(<StatCard label="Interviews" value="3" highlighted />)
      expect((container.firstChild as HTMLElement).className).toContain('bg-[#885CF6]')
    })
  })

  describe('SearchInput', () => {
    it('renders shortcut badge and triggers onClear when clicked', async () => {
      const user = userEvent.setup()
      const onClear = vi.fn()
      const { rerender } = render(<SearchInput value="" placeholder="Search applications..." onChange={() => {}} />)
      expect(screen.getByText('Ctrl+K')).toBeTruthy()

      rerender(<SearchInput value="Google" onClear={onClear} placeholder="Search applications..." onChange={() => {}} />)
      expect(screen.queryByText('Ctrl+K')).toBeNull()

      const clearBtn = screen.getByRole('button', { name: 'Clear search' })
      await user.click(clearBtn)
      expect(onClear).toHaveBeenCalled()
    })
  })

  describe('Tabs', () => {
    it('renders tab items and handles selection', async () => {
      const user = userEvent.setup()
      const onChange = vi.fn()
      render(
        <Tabs
          tabs={[
            { id: 'all', label: 'All' },
            { id: 'active', label: 'Active', badge: 5 },
          ]}
          activeTab="all"
          onChange={onChange}
        />
      )
      expect(screen.getByText('All')).toBeTruthy()
      expect(screen.getByText('5')).toBeTruthy()

      await user.click(screen.getByRole('tab', { name: /Active/ }))
      expect(onChange).toHaveBeenCalledWith('active')
    })
  })

  describe('Select', () => {
    it('opens listbox, supports keyboard selection, and ignores disabled options', async () => {
      const user = userEvent.setup()
      const handleChange = vi.fn()
      render(
        <Select
          label="Stage"
          defaultValue="Applied"
          onChange={handleChange}
          options={[
            { value: 'Saved', label: 'Wishlist' },
            { value: 'Applied', label: 'Applied' },
            { value: 'Offer', label: 'Offer', disabled: true },
            { value: 'Interview', label: 'Interview' },
          ]}
        />,
      )

      const trigger = screen.getByRole('combobox', { name: 'Stage' })
      expect(trigger.textContent).toContain('Applied')

      await user.click(trigger)
      const listbox = screen.getByRole('listbox', { name: 'Stage' })
      expect(listbox).toBeTruthy()
      expect(screen.getByRole('option', { name: 'Offer' }).getAttribute('aria-disabled')).toBe('true')

      await user.keyboard('{ArrowDown}{Enter}')
      expect(handleChange).toHaveBeenCalledWith(expect.objectContaining({ target: expect.objectContaining({ value: 'Interview' }) }))
      expect(trigger.textContent).toContain('Interview')
    })

    it('renders error state and hidden form value when name is provided', () => {
      const { container } = render(
        <Select
          name="priority"
          label="Priority"
          defaultValue="High"
          error="Priority is required"
          options={[
            { value: 'Low', label: 'Low' },
            { value: 'High', label: 'High' },
          ]}
        />,
      )
      expect(screen.getByText('Priority is required')).toBeTruthy()
      const hidden = container.querySelector('input[type="hidden"][name="priority"]') as HTMLInputElement
      expect(hidden.value).toBe('High')
    })
  })
})
