import { useState } from 'react';

import {
  calculateGoalPlan,
  forecastCompletionMonth,
  getCurrentMonth,
  type Goal,
  type GoalPlan,
} from '../../../entities/goal';
import { formatMoney } from '../../../shared/lib/money';
import { formatMonth } from '../../../shared/lib/date';
import { useI18n } from '../../../shared/lib/i18n';
import { Field } from '../../../shared/ui/Field/Field';
import styles from './SavingsPlan.module.scss';

type SavingsPlanProps = { goal: Goal; balance: number };

const statusKeys: Record<
  GoalPlan['status'],
  'plan.active' | 'plan.overdue' | 'plan.completed' | 'plan.noDeadline'
> = {
  active: 'plan.active',
  overdue: 'plan.overdue',
  completed: 'plan.completed',
  'without-deadline': 'plan.noDeadline',
};

export const SavingsPlan = ({ goal, balance }: SavingsPlanProps) => {
  const { locale, t } = useI18n();
  const [contribution, setContribution] = useState('');
  const currentMonth = getCurrentMonth();
  const plan = calculateGoalPlan(
    goal.targetAmount,
    balance,
    goal.targetMonth,
    currentMonth
  );
  const forecast = forecastCompletionMonth(
    plan.remaining,
    Number(contribution),
    currentMonth
  );

  return (
    <section className={styles.plan} aria-labelledby="savings-plan-title">
      <div className={styles.heading}>
        <h2 id="savings-plan-title">{t('plan.title')}</h2>
        <span className={`${styles.status} ${styles[plan.status] ?? ''}`}>
          {t(statusKeys[plan.status])}
        </span>
      </div>

      {goal.targetMonth === undefined ? null : (
        <p className={styles.target}>
          {t('plan.targetMonth', {
            month: formatMonth(goal.targetMonth, locale),
          })}
        </p>
      )}

      {plan.status === 'active' ? (
        <p className={styles.contribution}>
          {t('plan.monthlyContribution', {
            amount: formatMoney(
              plan.monthlyContribution,
              goal.currency,
              locale
            ),
          })}
        </p>
      ) : null}
      {plan.status === 'without-deadline' ? (
        <p className={styles.note}>{t('plan.noDeadlineHint')}</p>
      ) : null}

      {plan.status === 'completed' ? null : (
        <div className={styles.calculator}>
          <Field
            inputMode="numeric"
            label={t('plan.whatIfLabel')}
            onChange={(event) => setContribution(event.target.value)}
            placeholder={t('plan.whatIfPlaceholder')}
            value={contribution}
          />
          <p aria-live="polite" className={styles.forecast}>
            {forecast === undefined
              ? t('plan.whatIfHint')
              : t('plan.forecast', { month: formatMonth(forecast, locale) })}
          </p>
        </div>
      )}
    </section>
  );
};
