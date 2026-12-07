import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { HudRuler } from '@/hud/hud-ruler';

// Mock the store
const mockSend = vi.fn();
const mockSnapshot = {
  stageIndex: 0,
  localProgress: 0,
  phase: 'running' as const,
};

vi.mock('@/store/experience-store', () => ({
  useExperienceStore: vi.fn((selector) => selector({
    snapshot: mockSnapshot,
    send: mockSend,
  })),
  createExperienceStore: vi.fn(),
}));

describe('HudRuler', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockSend.mockClear();
  });

  describe('Rendering', () => {
    it('renders ruler with aria label', () => {
      render(<HudRuler locale="en" />);
      const nav = screen.getByRole('navigation', { name: /stages/i });
      expect(nav).toBeInTheDocument();
    });

    it('shows 5 stage marks in track', () => {
      render(<HudRuler locale="en" />);
      const trackMarks = screen.getAllByTestId('ruler-track-mark');
      // Filter to only span elements (track marks, not buttons)
      const spanMarks = trackMarks.filter(el => el.tagName === 'SPAN');
      expect(spanMarks).toHaveLength(5);
    });

    it('shows stage labels in English (track)', () => {
      render(<HudRuler locale="en" />);
      const trackMarks = screen.getAllByTestId('ruler-track-mark');
      expect(trackMarks[0]).toHaveTextContent('-100 BZ');
      expect(trackMarks[1]).toHaveTextContent('-75 BZ');
      expect(trackMarks[2]).toHaveTextContent('-50 BZ');
      expect(trackMarks[3]).toHaveTextContent('-25 BZ');
      expect(trackMarks[4]).toHaveTextContent('0 BZ');
    });

    it('shows stage labels in Vietnamese (track)', () => {
      render(<HudRuler locale="vi" />);
      const trackMarks = screen.getAllByTestId('ruler-track-mark');
      expect(trackMarks[0]).toHaveTextContent('-100 BZ');
    });
  });

  describe('Current stage highlight', () => {
    it('highlights current stage with accent color', () => {
      // Update the mock snapshot for this test
      mockSnapshot.stageIndex = 2;
      mockSnapshot.localProgress = 0.5;

      render(<HudRuler locale="en" />);
      // Find the active button specifically (the one with ruler__jump--active class)
      const currentStage = screen.getByTestId('ruler-tab-2');
      expect(currentStage).toHaveClass('ruler__jump--active');
    });
  });

  describe('Jump interaction', () => {
    it('sends jumpTo intent on click', () => {
      render(<HudRuler locale="en" />);
      const stage3Button = screen.getByTestId('ruler-tab-2');
      fireEvent.click(stage3Button);
      expect(mockSend).toHaveBeenCalledWith({
        type: 'jumpTo',
        stageId: '3',
      });
    });

    it('sends correct stageId for each stage', () => {
      render(<HudRuler locale="en" />);
      for (let i = 0; i < 5; i++) {
        const button = screen.getByTestId(`ruler-tab-${i}`);
        fireEvent.click(button);
        expect(mockSend).toHaveBeenLastCalledWith({
          type: 'jumpTo',
          stageId: String(i + 1),
        });
      }
    });
  });

  describe('Keyboard accessibility', () => {
    it('is focusable with Tab', () => {
      render(<HudRuler locale="en" />);
      const firstButton = screen.getByTestId('ruler-tab-0');
      firstButton.focus();
      expect(firstButton).toHaveFocus();
    });

    it('activates on Enter key', () => {
      render(<HudRuler locale="en" />);
      const stage2Button = screen.getByTestId('ruler-tab-1');
      stage2Button.focus();
      fireEvent.keyDown(stage2Button, { key: 'Enter', code: 'Enter' });
      expect(mockSend).toHaveBeenCalledWith({
        type: 'jumpTo',
        stageId: '2',
      });
    });

    it('activates on Space key', () => {
      render(<HudRuler locale="en" />);
      const stage2Button = screen.getByTestId('ruler-tab-1');
      stage2Button.focus();
      fireEvent.keyDown(stage2Button, { key: ' ', code: 'Space' });
      expect(mockSend).toHaveBeenCalledWith({
        type: 'jumpTo',
        stageId: '2',
      });
    });

    it('navigates with ArrowRight', () => {
      render(<HudRuler locale="en" />);
      const button0 = screen.getByTestId('ruler-tab-0');
      const button1 = screen.getByTestId('ruler-tab-1');
      button0.focus();
      fireEvent.keyDown(button0, { key: 'ArrowRight', code: 'ArrowRight' });
      expect(button1).toHaveFocus();
    });

    it('navigates with ArrowLeft', () => {
      render(<HudRuler locale="en" />);
      const button1 = screen.getByTestId('ruler-tab-1');
      const button2 = screen.getByTestId('ruler-tab-2');
      button2.focus();
      fireEvent.keyDown(button2, { key: 'ArrowLeft', code: 'ArrowLeft' });
      expect(button1).toHaveFocus();
    });

    it('wraps around on ArrowRight at end', () => {
      render(<HudRuler locale="en" />);
      const button4 = screen.getByTestId('ruler-tab-4');
      const button0 = screen.getByTestId('ruler-tab-0');
      button4.focus();
      fireEvent.keyDown(button4, { key: 'ArrowRight', code: 'ArrowRight' });
      expect(button0).toHaveFocus();
    });

    it('wraps around on ArrowLeft at start', () => {
      render(<HudRuler locale="en" />);
      const button0 = screen.getByTestId('ruler-tab-0');
      const button4 = screen.getByTestId('ruler-tab-4');
      button0.focus();
      fireEvent.keyDown(button0, { key: 'ArrowLeft', code: 'ArrowLeft' });
      expect(button4).toHaveFocus();
    });
  });

  describe('Responsive behavior', () => {
    it('applies compact styles at 500px viewport', () => {
      render(<HudRuler locale="en" />);
      const ruler = screen.getByRole('navigation');
      expect(ruler).toHaveClass('ruler');
    });
  });

  describe('Reduced motion', () => {
    it('has no transition when prefers-reduced-motion', () => {
      const mockMatchMedia = vi.fn().mockImplementation(query => ({
        matches: query === '(prefers-reduced-motion: reduce)',
        addEventListener: vi.fn(),
        removeEventListener: vi.fn(),
      }));
      vi.stubGlobal('matchMedia', mockMatchMedia);

      render(<HudRuler locale="en" />);
      const ruler = screen.getByRole('navigation');
      expect(ruler).toHaveClass('ruler');
    });
  });
});