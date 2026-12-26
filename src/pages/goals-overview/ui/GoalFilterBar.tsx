import { useId, useRef, useState, type KeyboardEvent, type Ref } from 'react';
import {
  ArrowDownWideNarrow,
  ChevronDown,
  Search,
  SlidersHorizontal,
  X,
} from 'lucide-react';

import type { GoalFilters } from '../../../entities/goal';
import { useI18n } from '../../../shared/lib/i18n';
import { Button } from '../../../shared/ui/Button/Button';
import { SelectField } from '../../../shared/ui/SelectField/SelectField';
import styles from './GoalFilterBar.module.scss';

const fields = [
  { key: 'status', values: ['all', 'active', 'completed'] },
  { key: 'currency', values: ['all', 'RUB', 'USD'] },
  { key: 'deadline', values: ['all', 'dated', 'none', 'overdue'] },
  { key: 'sort', values: ['original', 'deadline', 'progress', 'name'] },
] as const;

type GoalFilterBarProps = {
  choices: GoalFilters;
  onChange: (key: keyof GoalFilters, value: string) => void;
  resultCount: number;
  searchRef: Ref<HTMLInputElement>;
};

export const GoalFilterBar = ({
  choices,
  onChange,
  resultCount,
  searchRef,
}: GoalFilterBarProps) => {
  const { t } = useI18n();
  const panelId = useId();
  const toggle = useRef<HTMLButtonElement>(null);
  const [expanded, setExpanded] = useState(false);
  const controls = fields.map(({ key, values }) => ({
    key,
    options: values.map((value) => ({
      value,
      label: t(`filters.option.${value}`),
    })),
  }));

  const closeOnEscape = (event: KeyboardEvent) => {
    if (expanded && event.key === 'Escape' && !event.nativeEvent.isComposing) {
      event.preventDefault();
      setExpanded(false);
      toggle.current?.focus();
    }
  };

  return (
    <div
      className={styles.filters}
      role="group"
      aria-label={t('filters.toggle')}
    >
      <div className={styles.toolbar}>
        <div className={styles.search}>
          <Search size={18} aria-hidden="true" />
          <input
            ref={searchRef}
            type="search"
            aria-label={t('filters.search')}
            placeholder={t('filters.search')}
            value={choices.search}
            onKeyDown={closeOnEscape}
            onChange={(event) => onChange('search', event.target.value)}
          />
        </div>
        <Button
          ref={toggle}
          className={styles.toggle}
          variant="secondary"
          aria-expanded={expanded}
          aria-controls={panelId}
          onKeyDown={closeOnEscape}
          onClick={() => setExpanded((open) => !open)}
        >
          <SlidersHorizontal size={17} aria-hidden="true" />
          {t('filters.toggle')}
          <ChevronDown
            className={styles.chevron}
            size={16}
            aria-hidden="true"
          />
        </Button>
      </div>
      <div
        id={panelId}
        className={styles.panel}
        inert={!expanded}
        aria-hidden={!expanded}
      >
        <div className={styles.clip}>
          <div className={styles.fields}>
            {controls.map(({ key, options }) => (
              <SelectField
                key={key}
                label={t(`filters.${key}`)}
                value={choices[key]}
                onKeyDown={closeOnEscape}
                onChange={(event) => onChange(key, event.target.value)}
              >
                {options.map(({ value, label }) => (
                  <option key={value} value={value}>
                    {label}
                  </option>
                ))}
              </SelectField>
            ))}
          </div>
        </div>
      </div>
      <div className={styles.selected}>
        {controls.map(({ key, options }) => {
          const selected = options.find(
            (option) => option.value === choices[key]
          );
          if (!selected || selected === options[0]) return null;
          return (
            <Button
              key={key}
              variant="secondary"
              className={styles.chip}
              aria-label={t('filters.remove', { value: selected.label })}
              onKeyDown={closeOnEscape}
              onClick={() => {
                onChange(key, options[0].value);
                toggle.current?.focus();
              }}
            >
              {key === 'sort' && (
                <ArrowDownWideNarrow size={16} aria-hidden="true" />
              )}
              {selected.label}
              <X size={16} aria-hidden="true" />
            </Button>
          );
        })}
      </div>
      <span className={styles.announcement} role="status">
        {t('filters.results', { count: resultCount })}
      </span>
    </div>
  );
};
