/// <reference types="@testing-library/jest-dom" />

import { screen, within } from '@testing-library/react';

import { renderWithLedger } from '../../../entities/ledger/testing/renderWithLedger';
import { LocaleProvider } from '../../../shared/lib/i18n';
import { GoalsList } from './GoalsList';
import styles from './GoalsList.module.scss';

const goal = {
  id: 'goal-1',
  title: 'Отпуск',
  targetAmount: 100_000,
  createdAt: '2026-08-29T00:00:00.000Z',
};

describe('GoalsList', () => {
  it('renders a linked card with its derived balance and remaining amount', () => {
    renderWithLedger(<GoalsList />, {
      goals: [goal],
      transactions: [
        {
          id: 'transaction-1',
          goalId: 'goal-1',
          type: 'deposit',
          amount: 25_000,
          createdAt: '2026-08-29T00:00:00.000Z',
        },
      ],
    });

    const card = screen.getByRole('link', { name: /Отпуск/ });

    expect(card).toHaveAttribute('href', '/goals/goal-1');
    expect(card).toHaveTextContent('Отпуск');
    expect(card).toHaveTextContent('25%');
    expect(card).toHaveTextContent(/Осталось 75\s000 ₽/);
    expect(card).not.toHaveTextContent('Срок');
    expect(card).toHaveTextContent(/25\s000 ₽ \/ 100\s000 ₽/);
    expect(
      screen.getByRole('progressbar', { name: 'Прогресс цели Отпуск' })
    ).toHaveAttribute('aria-valuenow', '25');
    expect(within(card).queryByRole('button')).not.toBeInTheDocument();
  });

  it('keeps operation controls off an overview card', () => {
    renderWithLedger(<GoalsList />, { goals: [goal], transactions: [] });

    expect(
      screen.queryByRole('button', { name: /удалить|изменить|пополнить/i })
    ).not.toBeInTheDocument();
  });

  it('shows overdue month and USD remaining without transactions', () => {
    renderWithLedger(<GoalsList />, {
      goals: [{ ...goal, currency: 'USD', targetMonth: '2001-02' }],
      transactions: [],
    });
    expect(screen.getByRole('link')).toHaveTextContent(
      /Осталось 100\s000 .*\$/
    );
    expect(screen.getByRole('link')).toHaveTextContent(
      /Срок прошёл · февраль 2001/
    );
  });
  it('marks a fully funded goal as completed', () => {
    const completedGoal = {
      ...goal,
      id: 'completed-goal',
      title: 'Закрытая цель',
    };

    renderWithLedger(<GoalsList />, {
      goals: [completedGoal],
      transactions: [
        {
          id: 'completed-deposit',
          goalId: completedGoal.id,
          type: 'deposit',
          amount: completedGoal.targetAmount + 1,
          createdAt: '2026-08-29T00:00:00.000Z',
        },
      ],
    });

    expect(screen.getByRole('link')).toHaveTextContent('Осталось 0 ₽');
    expect(screen.getByText('Выполнено')).toHaveClass(styles.status);
    expect(
      screen.getByRole('link', { name: /Закрытая цель Выполнено/ })
    ).toHaveClass(styles.completedCard);
  });

  it('renders status, progress label, and ruble grouping in English', () => {
    localStorage.setItem('goal-tracker-locale', 'en');
    renderWithLedger(
      <LocaleProvider>
        <GoalsList />
      </LocaleProvider>,
      {
        goals: [{ ...goal, targetAmount: 100_000 }],
        transactions: [
          {
            id: 'transaction-en',
            goalId: goal.id,
            type: 'deposit',
            amount: 100_000,
            createdAt: goal.createdAt,
          },
        ],
      }
    );

    expect(screen.getByText('Completed')).toBeInTheDocument();
    expect(
      screen.getByRole('progressbar', { name: 'Progress toward Отпуск' })
    ).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /Отпуск/ })).toHaveTextContent(
      /100,000 ₽/
    );
    localStorage.removeItem('goal-tracker-locale');
  });
});
