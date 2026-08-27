import React, { useState } from 'react';
import confetti from 'canvas-confetti';
import {
  Calendar as CalendarIcon,
  ChevronLeft,
  ChevronRight,
  CheckCircle2,
  Circle,
  Clock,
} from 'lucide-react';
import { useLetters } from '../../context/LetterContext';

export const ActionCalendarView: React.FC = () => {
  const { letters, toggleActionItem, setSelectedLetter } = useLetters();
  const [currentDate, setCurrentDate] = useState<Date>(new Date());
  const [filterMode, setFilterMode] = useState<'ALL' | 'PENDING' | 'OVERDUE' | 'COMPLETED'>('ALL');

  // Compute all action items flattened with parent letter context
  const allActions = letters.flatMap((letter) =>
    letter.actionItems.map((act) => ({
      ...act,
      letterId: letter.id,
      letterTitle: letter.title,
      trackingNumber: letter.trackingNumber,
      type: letter.type,
      category: letter.category,
      urgency: letter.urgency,
      parentDate: letter.date,
      effectiveDueDate: act.dueDate || letter.deadline,
    }))
  );

  const todayStr = new Date().toISOString().split('T')[0];

  const filteredActions = allActions.filter((a) => {
    if (filterMode === 'PENDING') return !a.completed;
    if (filterMode === 'COMPLETED') return a.completed;
    if (filterMode === 'OVERDUE') {
      return !a.completed && a.effectiveDueDate && a.effectiveDueDate < todayStr;
    }
    return true;
  });

  const handleToggle = async (letterId: string, actionId: string, willBeCompleted: boolean) => {
    if (willBeCompleted) {
      // Fire confetti celebratory explosion
      confetti({
        particleCount: 60,
        spread: 60,
        origin: { y: 0.75 },
        colors: ['#06b6d4', '#10b981', '#3b82f6', '#f59e0b'],
      });
    }
    await toggleActionItem(letterId, actionId);
  };

  // Calendar math for current month view
  const year = currentDate.getFullYear();
  const month = currentDate.getMonth();
  const firstDayIndex = new Date(year, month, 1).getDay();
  const totalDaysInMonth = new Date(year, month + 1, 0).getDate();

  const monthNames = [
    'January', 'February', 'March', 'April', 'May', 'June',
    'July', 'August', 'September', 'October', 'November', 'December',
  ];

  const handlePrevMonth = () => {
    setCurrentDate(new Date(year, month - 1, 1));
  };

  const handleNextMonth = () => {
    setCurrentDate(new Date(year, month + 1, 1));
  };

  return (
    <div className="animate-fade-in" style={{ padding: '24px', display: 'flex', flexDirection: 'column', gap: '20px' }}>
      {/* Header */}
      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          flexWrap: 'wrap',
          gap: '16px',
        }}
      >
        <div>
          <h1 style={{ fontSize: '20px', fontWeight: 800, letterSpacing: '-0.02em' }}>
            Tasks & Deadlines
          </h1>
          <p style={{ fontSize: '13px', color: 'var(--text-secondary)' }}>
            Keep track of upcoming deadlines, inspections, and follow-ups.
          </p>
        </div>

        {/* Filter Pills */}
        <div className="glass-panel" style={{ display: 'flex', padding: '3px', borderRadius: '8px', gap: '4px' }}>
          {(['ALL', 'PENDING', 'OVERDUE', 'COMPLETED'] as const).map((mode) => (
            <button
              key={mode}
              onClick={() => setFilterMode(mode)}
              style={{
                border: 'none',
                background: filterMode === mode ? 'var(--glass-card-active)' : 'transparent',
                color: filterMode === mode ? 'var(--accent-cyan)' : 'var(--text-muted)',
                fontWeight: filterMode === mode ? 700 : 500,
                fontSize: '11px',
                padding: '5px 12px',
                borderRadius: '6px',
                cursor: 'pointer',
                transition: 'all 0.15s ease',
              }}
            >
              {mode === 'ALL' && 'All Tasks'}
              {mode === 'PENDING' && 'To Do'}
              {mode === 'OVERDUE' && '⚠️ Overdue'}
              {mode === 'COMPLETED' && '✓ Completed'}
            </button>
          ))}
        </div>
      </div>

      {/* Main Grid: Calendar Month vs Agenda List */}
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'minmax(0, 1.3fr) minmax(0, 1.7fr)',
          gap: '24px',
        }}
      >
        {/* Month Calendar Box */}
        <div className="glass-card" style={{ padding: '20px' }}>
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              marginBottom: '16px',
            }}
          >
            <h2 style={{ fontSize: '16px', fontWeight: 700 }}>
              {monthNames[month]} {year}
            </h2>
            <div style={{ display: 'flex', gap: '6px' }}>
              <button className="glass-button" onClick={handlePrevMonth} style={{ padding: '6px' }}>
                <ChevronLeft size={14} />
              </button>
              <button className="glass-button" onClick={handleNextMonth} style={{ padding: '6px' }}>
                <ChevronRight size={14} />
              </button>
            </div>
          </div>

          {/* Days of week header */}
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(7, 1fr)',
              gap: '4px',
              textAlign: 'center',
              fontSize: '11px',
              fontWeight: 700,
              color: 'var(--text-muted)',
              marginBottom: '8px',
            }}
          >
            {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map((d) => (
              <div key={d} style={{ padding: '4px' }}>
                {d}
              </div>
            ))}
          </div>

          {/* Calendar Day Grid */}
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(7, 1fr)',
              gap: '4px',
            }}
          >
            {Array.from({ length: firstDayIndex }).map((_, i) => (
              <div key={`empty-${i}`} style={{ height: '38px' }} />
            ))}

            {Array.from({ length: totalDaysInMonth }).map((_, i) => {
              const day = i + 1;
              const dateStr = `${year}-${String(month + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
              const hasActions = allActions.some((a) => a.effectiveDueDate === dateStr);
              const isToday = dateStr === todayStr;

              return (
                <div
                  key={day}
                  style={{
                    height: '38px',
                    borderRadius: '8px',
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'center',
                    justifyContent: 'center',
                    fontSize: '12px',
                    fontWeight: isToday ? 800 : 500,
                    background: isToday
                      ? 'rgba(6, 182, 212, 0.2)'
                      : hasActions
                      ? 'rgba(255, 255, 255, 0.05)'
                      : 'transparent',
                    border: isToday
                      ? '1px solid var(--accent-cyan)'
                      : hasActions
                      ? '1px solid rgba(255, 255, 255, 0.1)'
                      : '1px solid transparent',
                    color: isToday ? 'var(--accent-cyan)' : 'var(--text-primary)',
                    position: 'relative',
                  }}
                >
                  <span>{day}</span>
                  {hasActions && (
                    <span
                      style={{
                        width: '4px',
                        height: '4px',
                        borderRadius: '50%',
                        background: 'var(--accent-amber)',
                        marginTop: '2px',
                      }}
                    />
                  )}
                </div>
              );
            })}
          </div>
        </div>

        {/* Agenda Task List */}
        <div className="glass-card" style={{ padding: '20px', display: 'flex', flexDirection: 'column' }}>
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              marginBottom: '16px',
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <CalendarIcon size={16} color="var(--accent-cyan)" />
              <h2 style={{ fontSize: '16px', fontWeight: 700 }}>
                Tasks List ({filteredActions.length})
              </h2>
            </div>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '10px', overflowY: 'auto', flex: 1 }}>
            {filteredActions.length === 0 ? (
              <div
                style={{
                  padding: '40px 20px',
                  textAlign: 'center',
                  color: 'var(--text-muted)',
                }}
              >
                No tasks to show for this filter.
              </div>
            ) : (
              filteredActions.map((act) => {
                const isOverdue = !act.completed && act.effectiveDueDate && act.effectiveDueDate < todayStr;

                return (
                  <div
                    key={act.id}
                    className="glass-card"
                    style={{
                      padding: '12px 16px',
                      borderRadius: '10px',
                      background: act.completed ? 'rgba(16, 185, 129, 0.06)' : 'rgba(15, 23, 42, 0.4)',
                      borderColor: act.completed
                        ? 'rgba(16, 185, 129, 0.25)'
                        : isOverdue
                        ? 'rgba(244, 63, 94, 0.3)'
                        : 'var(--glass-border)',
                      display: 'flex',
                      alignItems: 'flex-start',
                      justifyContent: 'space-between',
                      gap: '12px',
                    }}
                  >
                    <div style={{ display: 'flex', alignItems: 'flex-start', gap: '12px', flex: 1 }}>
                      <button
                        onClick={() => handleToggle(act.letterId, act.id, !act.completed)}
                        style={{
                          background: 'transparent',
                          border: 'none',
                          cursor: 'pointer',
                          marginTop: '2px',
                          color: act.completed ? 'var(--accent-emerald)' : 'var(--text-muted)',
                        }}
                      >
                        {act.completed ? <CheckCircle2 size={18} /> : <Circle size={18} />}
                      </button>

                      <div>
                        <div
                          style={{
                            fontSize: '13px',
                            fontWeight: 600,
                            color: act.completed ? 'var(--text-muted)' : 'var(--text-primary)',
                            textDecoration: act.completed ? 'line-through' : 'none',
                            lineHeight: 1.4,
                          }}
                        >
                          {act.title}
                        </div>

                        <div
                          style={{
                            fontSize: '11px',
                            color: 'var(--text-secondary)',
                            display: 'flex',
                            alignItems: 'center',
                            gap: '8px',
                            marginTop: '4px',
                            flexWrap: 'wrap',
                          }}
                        >
                          <span
                            onClick={() => {
                              const parent = letters.find((l) => l.id === act.letterId);
                              if (parent) setSelectedLetter(parent);
                            }}
                            className={act.type === 'OUTGOING' ? 'badge-wc' : 'badge-vem'}
                            style={{ cursor: 'pointer', fontSize: '10px' }}
                          >
                            {act.trackingNumber}
                          </span>

                          <span style={{ color: 'var(--text-muted)' }}>{act.category}</span>

                          {act.effectiveDueDate && (
                            <span
                              style={{
                                display: 'flex',
                                alignItems: 'center',
                                gap: '3px',
                                color: isOverdue
                                  ? 'var(--accent-rose)'
                                  : act.completed
                                  ? 'var(--text-muted)'
                                  : 'var(--accent-amber)',
                                fontWeight: 600,
                              }}
                            >
                              <Clock size={11} /> Due: {act.effectiveDueDate}
                              {isOverdue && ' (OVERDUE)'}
                            </span>
                          )}
                        </div>
                      </div>
                    </div>

                    <span className={`badge-urgency-${act.urgency.toLowerCase()}`} style={{ fontSize: '10px' }}>
                      {act.urgency}
                    </span>
                  </div>
                );
              })
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
