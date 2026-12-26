import { Pencil } from 'lucide-react';
import { useState } from 'react';
import { useNavigate, useParams } from 'react-router';

import { GoalIcon, selectGoalById } from '../../../entities/goal';
import { useLedgerSelector } from '../../../entities/ledger';
import { calculateBalance } from '../../../entities/transaction';
import { TransactionForm } from '../../../features/add-transaction';
import { DeleteGoalButton } from '../../../features/delete-goal';
import { EditGoalDialog } from '../../../features/edit-goal';
import { Button } from '../../../shared/ui/Button/Button';
import { useGoalsPath } from '../../../shared/lib/useGoalsPath';
import { useI18n } from '../../../shared/lib/i18n';
import { AppHeader } from '../../../widgets/app-header';
import {
  GoalSummary,
  SavingsPlan,
  TransactionsHistory,
} from '../../../widgets/goal-details';
import styles from './GoalDetailPage.module.scss';

export const GoalDetailPage = () => {
  const goalsPath = useGoalsPath();
  const { t } = useI18n();
  const { id } = useParams();
  const navigate = useNavigate();
  const [isEditDialogOpen, setIsEditDialogOpen] = useState(false);
  const goal = useLedgerSelector((state) =>
    selectGoalById(state.goals, id ?? '')
  );
  const balance = useLedgerSelector((state) =>
    calculateBalance(id ?? '', state.transactions)
  );

  if (goal === undefined) {
    return (
      <>
        <AppHeader />
        <main className={styles.page}>
          <h1>{t('detail.notFound')}</h1>
        </main>
      </>
    );
  }

  const isCompleted = balance >= goal.targetAmount;

  return (
    <>
      <AppHeader />
      <main className={styles.page}>
        <div className={styles.heading}>
          <div className={styles.identity} data-color={goal.color ?? 'violet'}>
            <span className={styles.goalIcon}>
              <GoalIcon name={goal.icon} size={24} />
            </span>
            <h1>{goal.title}</h1>
          </div>
          <Button onClick={() => setIsEditDialogOpen(true)} variant="secondary">
            <Pencil size={16} aria-hidden="true" />
            {t('detail.edit')}
          </Button>
        </div>
        <div className={styles.layout}>
          <GoalSummary goal={goal} isCompleted={isCompleted} />
          <TransactionForm goalId={goal.id} isCompleted={isCompleted} />
          <SavingsPlan balance={balance} goal={goal} />
          <TransactionsHistory goalId={goal.id} isCompleted={isCompleted} />
          <div className={styles.actions}>
            <DeleteGoalButton
              goalId={goal.id}
              onDeleted={() => navigate(goalsPath)}
            />
          </div>
        </div>
        <EditGoalDialog
          goal={goal}
          isOpen={isEditDialogOpen}
          onClose={() => setIsEditDialogOpen(false)}
        />
      </main>
    </>
  );
};
