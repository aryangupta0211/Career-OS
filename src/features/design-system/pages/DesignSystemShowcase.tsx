import { useState } from 'react'
import {
  BriefcaseBusiness, CalendarDays, ChevronRight,
  Plus, Sparkles, Star
} from 'lucide-react'
import {
  Button, Input, Textarea, Select, Badge, Card, Switch, Avatar, Tooltip, Tabs, Skeleton,
  EmptyState, PageContainer, StatCard, SearchInput
} from '../../../shared/components/ui'
import { colors } from '../../../shared/styles/tokens'

export function DesignSystemShowcase() {
  const [activeTab, setActiveTab] = useState('all')
  const [switchChecked1, setSwitchChecked1] = useState(true)
  const [switchChecked2, setSwitchChecked2] = useState(false)
  const [inputValue, setInputValue] = useState('')
  const [searchValue, setSearchValue] = useState('')
  const [selectValue, setSelectValue] = useState('all')

  const colorSwatches = [
    { name: 'Primary Background', hex: colors.background, desc: 'Deep Obsidian' },
    { name: 'Secondary Background', hex: colors.backgroundSecondary, desc: 'Charcoal Surface' },
    { name: 'Elevated Surface', hex: colors.surface, desc: 'Card Background' },
    { name: 'Primary Accent', hex: colors.accentPrimary, desc: 'Electric Violet' },
    { name: 'Secondary Accent', hex: colors.accentSecondary, desc: 'Soft Indigo' },
    { name: 'Primary Text', hex: colors.textPrimary, desc: 'Bright Off-white' },
    { name: 'Secondary Text', hex: colors.textSecondary, desc: 'Muted Slate' },
    { name: 'Border Color', hex: colors.border, desc: 'Crisp Edge' },
  ]

  const statusBadges = [
    { label: 'Wishlist', variant: 'wishlist' as const },
    { label: 'Applied', variant: 'applied' as const },
    { label: 'Assessment', variant: 'assessment' as const },
    { label: 'Interview', variant: 'interview' as const },
    { label: 'Offer', variant: 'offer' as const },
    { label: 'Rejected', variant: 'rejected' as const },
  ]

  return (
    <PageContainer className="py-8">
      {/* Header */}
      <div className="mb-8">
        <div className="flex items-center gap-2 mb-2">
          <span className="eyebrow">Phase 1: Brand Tokens & UI Components</span>
          <span className="px-2 py-0.5 text-[10px] font-bold rounded-full bg-[#885CF6]/20 text-[#C4B5FD] border border-[#885CF6]/30">
            Interactive Showcase
          </span>
        </div>
        <h1 className="text-3xl sm:text-4xl font-extrabold text-[#F5F3FF] tracking-tight font-display mb-2">
          Design System & Foundation
        </h1>
        <p className="text-sm text-[#A1A1AA] max-w-2xl">
          Centralized design tokens, semantic status indicators, glassmorphic card styles, and reusable component primitives for CareerOS.
        </p>
      </div>

      {/* Main Grid: Row 1 */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
        {/* Color Palette & Typography */}
        <Card variant="elevated" className="p-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-base font-bold text-[#F5F3FF]">Color Palette & Typography</h2>
            <Badge variant="violet" size="sm">Brand Tokens</Badge>
          </div>

          {/* Color Swatches Grid */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-6">
            {colorSwatches.map((color) => (
              <div
                key={color.hex}
                className="p-3 rounded-xl border border-[#292936] bg-[#10101A] flex flex-col justify-between"
              >
                <div
                  className="w-full h-10 rounded-lg mb-2.5 border border-white/10 shadow-inner"
                  style={{ backgroundColor: color.hex }}
                />
                <span className="text-xs font-semibold text-[#F5F3FF] truncate">{color.name}</span>
                <span className="text-[11px] font-mono text-[#A1A1AA]">{color.hex}</span>
              </div>
            ))}
          </div>

          {/* Typography Scale */}
          <div className="border-t border-[#292936] pt-4">
            <h3 className="text-xs font-bold text-[#A1A1AA] uppercase tracking-wider mb-3">
              Typography Scale (Inter & Plus Jakarta Sans)
            </h3>
            <div className="flex flex-col gap-3">
              <div className="flex items-baseline justify-between border-b border-[#292936]/40 pb-2">
                <span className="text-3xl sm:text-4xl font-extrabold text-[#F5F3FF] tracking-tight font-display">
                  Display 1
                </span>
                <span className="text-xs text-[#71717A] font-mono">48px / 800</span>
              </div>
              <div className="flex items-baseline justify-between border-b border-[#292936]/40 pb-2">
                <span className="text-2xl font-bold text-[#F5F3FF] tracking-tight font-display">
                  Display 2
                </span>
                <span className="text-xs text-[#71717A] font-mono">38px / 700</span>
              </div>
              <div className="flex items-baseline justify-between border-b border-[#292936]/40 pb-2">
                <span className="text-lg font-bold text-[#F5F3FF]">
                  Heading 1
                </span>
                <span className="text-xs text-[#71717A] font-mono">23px / 600</span>
              </div>
              <div className="flex items-baseline justify-between">
                <span className="text-xs text-[#A1A1AA]">
                  Label & Caption: Secondary muted metadata text for dates and descriptions.
                </span>
                <span className="text-xs text-[#71717A] font-mono">12px / 500</span>
              </div>
            </div>
          </div>
        </Card>

        {/* UI Components & Controls */}
        <Card variant="elevated" className="p-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-base font-bold text-[#F5F3FF]">UI Components</h2>
            <Badge variant="blue" size="sm">Interactive</Badge>
          </div>

          {/* Button Variants */}
          <div className="mb-6">
            <h3 className="text-xs font-bold text-[#A1A1AA] uppercase tracking-wider mb-3">
              Button Variants
            </h3>
            <div className="flex flex-wrap items-center gap-2.5">
              <Button variant="primary">Primary Gradient</Button>
              <Button variant="secondary">Secondary</Button>
              <Button variant="outline">Outline</Button>
              <Button variant="ghost">Ghost</Button>
              <Button variant="danger" size="sm">Danger</Button>
              <Button variant="outline" size="icon-md" aria-label="Add item">
                <Plus className="w-4 h-4" />
              </Button>
              <Button variant="primary" isLoading size="sm">Saving</Button>
            </div>
          </div>

          {/* Form Inputs & Controls */}
          <div className="mb-6">
            <h3 className="text-xs font-bold text-[#A1A1AA] uppercase tracking-wider mb-3">
              Form Controls
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-4">
              <Input
                label="Job Title"
                placeholder="e.g. Senior Frontend Engineer"
                value={inputValue}
                onChange={(e) => setInputValue(e.target.value)}
                leftIcon={<BriefcaseBusiness className="w-4 h-4" />}
              />
              <Select
                label="Application Status"
                value={selectValue}
                onChange={(e) => setSelectValue(e.target.value)}
                options={[
                  { value: 'all', label: 'All Statuses' },
                  { value: 'applied', label: 'Applied (4)' },
                  { value: 'interview', label: 'Interview (3)' },
                  { value: 'offer', label: 'Offer (2)' },
                ]}
              />
            </div>
            <div className="flex items-center gap-6 p-3 rounded-xl bg-[#10101A] border border-[#292936]">
              <Switch
                label="Email Notifications"
                checked={switchChecked1}
                onChange={(e) => setSwitchChecked1(e.target.checked)}
              />
              <Switch
                label="Auto Follow-up"
                checked={switchChecked2}
                onChange={(e) => setSwitchChecked2(e.target.checked)}
              />
            </div>
          </div>

          {/* Status Badges */}
          <div className="mb-6">
            <h3 className="text-xs font-bold text-[#A1A1AA] uppercase tracking-wider mb-3">
              Pipeline Status Badges
            </h3>
            <div className="flex flex-wrap gap-2">
              {statusBadges.map((badge) => (
                <Badge key={badge.variant} variant={badge.variant} dot>
                  {badge.label}
                </Badge>
              ))}
            </div>
          </div>

          {/* Avatars, Tooltips, & Skeleton Feedback */}
          <div>
            <h3 className="text-xs font-bold text-[#A1A1AA] uppercase tracking-wider mb-3">
              Avatars, Tooltips & Loading Skeletons
            </h3>
            <div className="flex items-center gap-4 flex-wrap">
              <Tooltip content="Aryan Gupta (Active)">
                <Avatar name="Aryan Gupta" status="online" size="md" />
              </Tooltip>
              <Tooltip content="Design System Lead">
                <Avatar name="Taylor Swift" status="busy" size="md" />
              </Tooltip>
              <Tooltip content="Figma Team">
                <Avatar name="Figma" size="sm" />
              </Tooltip>
              <div className="flex items-center gap-2 pl-4 border-l border-[#292936]">
                <Skeleton variant="circular" width={32} height={32} />
                <div className="flex flex-col gap-1.5">
                  <Skeleton variant="text" width={80} height={10} />
                  <Skeleton variant="text" width={50} height={8} />
                </div>
              </div>
            </div>
            <div className="mt-4">
              <Textarea
                label="Quick Notes / Cover Letter Snippet"
                placeholder="Type your markdown notes or feedback..."
                rows={2}
              />
            </div>
          </div>
        </Card>
      </div>

      {/* Row 2: Card Styles & Gradients + System Rules */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-6">
        {/* Card Styles from Ref 1 */}
        <div className="lg:col-span-2">
          <Card variant="subtle" className="p-6">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-base font-bold text-[#F5F3FF]">Card Styles & Gradients</h2>
              <span className="text-xs text-[#71717A]">3 Visual Elevations</span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              {/* Elevated Card */}
              <div className="card-elevated p-5 flex flex-col justify-between min-h-[140px]">
                <div>
                  <h4 className="text-sm font-bold text-[#F5F3FF] mb-1">Elevated Card</h4>
                  <p className="text-xs text-[#A1A1AA] leading-relaxed">
                    Fine transparency with glowing subtle shadows and backdrop blur.
                  </p>
                </div>
                <div className="mt-3 flex items-center gap-1.5 text-xs text-[#885CF6] font-semibold">
                  <span>Default card style</span>
                  <ChevronRight className="w-3.5 h-3.5" />
                </div>
              </div>

              {/* Subtle Border Card */}
              <div className="card-subtle-border p-5 flex flex-col justify-between min-h-[140px]">
                <div>
                  <h4 className="text-sm font-bold text-[#F5F3FF] mb-1">Subtle Border Card</h4>
                  <p className="text-xs text-[#A1A1AA] leading-relaxed">
                    Solid charcoal background with 1px border for structured sections.
                  </p>
                </div>
                <div className="mt-3 flex items-center gap-1.5 text-xs text-[#71717A] font-semibold">
                  <span>Structured surface</span>
                </div>
              </div>

              {/* Interactive Focus Card */}
              <div className="card-interactive-focus p-5 flex flex-col justify-between min-h-[140px] cursor-pointer">
                <div>
                  <div className="flex items-center justify-between mb-1">
                    <h4 className="text-sm font-bold text-[#F5F3FF]">Interactive / Focus</h4>
                    <Sparkles className="w-3.5 h-3.5 text-[#885CF6]" />
                  </div>
                  <p className="text-xs text-[#A1A1AA] leading-relaxed">
                    Electric violet halo glow on hover and keyboard focus state.
                  </p>
                </div>
                <div className="mt-3 flex items-center gap-1.5 text-xs text-[#C4B5FD] font-semibold">
                  <span>Hover to test glow</span>
                  <ChevronRight className="w-3.5 h-3.5" />
                </div>
              </div>
            </div>
          </Card>
        </div>

        {/* System Rules */}
        <Card variant="subtle" className="p-6 flex flex-col justify-between">
          <div>
            <div className="flex items-center gap-2 mb-3">
              <Sparkles className="w-4 h-4 text-[#885CF6]" />
              <h2 className="text-base font-bold text-[#F5F3FF]">System Rules</h2>
            </div>
            <ul className="space-y-3 text-xs text-[#A1A1AA] leading-relaxed">
              <li className="flex items-start gap-2">
                <span className="w-1.5 h-1.5 rounded-full bg-[#885CF6] mt-1 shrink-0" />
                <span><strong>Dark-first foundation:</strong> Deep obsidian (#09090F) canvas with vibrant electric violet gradients.</span>
              </li>
              <li className="flex items-start gap-2">
                <span className="w-1.5 h-1.5 rounded-full bg-[#6386F1] mt-1 shrink-0" />
                <span><strong>Clear visual hierarchy:</strong> Consistent typography scale with high-contrast text (#F5F3FF).</span>
              </li>
              <li className="flex items-start gap-2">
                <span className="w-1.5 h-1.5 rounded-full bg-[#10B981] mt-1 shrink-0" />
                <span><strong>Restrained feedback:</strong> Subtle glassmorphism, responsive hover states, and accessible focus rings.</span>
              </li>
            </ul>
          </div>
          <div className="mt-6 pt-4 border-t border-[#292936] flex items-center justify-between text-xs text-[#71717A]">
            <span>CareerOS v2.0 Foundation</span>
            <Badge variant="violet" size="sm">Checkpoint 2</Badge>
          </div>
        </Card>
      </div>

      {/* Row 3: Stat Cards & Search (From Ref 4) */}
      <div className="mb-6">
        <h2 className="text-base font-bold text-[#F5F3FF] mb-4">Metric Stat Cards (Reference Image 4)</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <StatCard
            label="Total Applications"
            value={34}
            trend="+5 this week"
            trendSubtext="Micro-trend tracking active"
            tone="violet"
            icon={<BriefcaseBusiness className="w-4 h-4" />}
          />
          <StatCard
            label="Active Applications"
            value={12}
            trendSubtext="Status indicator of current jobs"
            tone="blue"
            icon={<Sparkles className="w-4 h-4" />}
          />
          <StatCard
            label="Interviews Scheduled"
            value={3}
            trendSubtext="Incoming events counter"
            tone="green"
            highlighted
            icon={<CalendarDays className="w-4 h-4" />}
          />
          <StatCard
            label="Offers Received"
            value={2}
            trendSubtext="Celebratory badge formatting"
            tone="amber"
            icon={<Star className="w-4 h-4" />}
          />
        </div>
      </div>

      {/* Row 4: Search Input & Tabs */}
      <Card variant="elevated" className="p-6">
        <div className="flex flex-col sm:flex-row items-center justify-between gap-4 mb-6">
          <Tabs
            tabs={[
              { id: 'all', label: 'All Elements', badge: 12 },
              { id: 'buttons', label: 'Buttons' },
              { id: 'inputs', label: 'Inputs' },
              { id: 'cards', label: 'Cards' },
            ]}
            activeTab={activeTab}
            onChange={setActiveTab}
          />
          <div className="w-full sm:w-72">
            <SearchInput
              value={searchValue}
              onChange={(e) => setSearchValue(e.target.value)}
              onClear={() => setSearchValue('')}
              placeholder="Search components..."
            />
          </div>
        </div>

        {/* Empty state component demo */}
        <EmptyState
          icon={<Sparkles className="w-6 h-6" />}
          title="Component Playground Ready"
          description="Use these standardized components across all CareerOS modules for complete visual and functional consistency."
          action={
            <Button variant="primary" leftIcon={<Plus className="w-4 h-4" />}>
              Create New Component
            </Button>
          }
        />
      </Card>
    </PageContainer>
  )
}
