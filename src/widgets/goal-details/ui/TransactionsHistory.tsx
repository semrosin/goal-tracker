import { shallowEqual } from 'react-redux';

import { getCurrentMonth } from '../../../entities/goal';
import type { Transaction } from '../../../entities/transaction';
import { useLedgerSelector } from '../../../entities/ledger';
import { DeleteTransactionButton } from '../../../features/delete-transaction';
import { formatDate, formatMonth } from '../../../shared/lib/date';
import { useI18n } from '../../../shared/lib/i18n';
import { formatMoney } from '../../../shared/lib/money';
import styles from './TransactionsHistory.module.scss';

// Group adjacent entries only. Server timestamps can diverge from ledger order.
const groupByMonth = (transactions: Transaction[]) => {
  const groups: { month: string; entries: Transaction[] }[] = [];
  for (const transaction of transactions) {
    const month = getCurrentMonth(new Date(transaction.createdAt));
    const last = groups[groups.length - 1];
    if (last?.month === month) last.entries.push(transaction);
    else groups.push({ month, entries: [transaction] });
  }
  return groups;
};

type TransactionsHistoryProps = { goalId: string; isCompleted?: boolean };
export const TransactionsHistory = ({
  goalId,
  isCompleted = false,
}: TransactionsHistoryProps) => {
  const { locale, t } = useI18n();
  const currency = useLedgerSelector(
    (state) => state.goals.find((goal) => goal.id === goalId)?.currency
  );
  const transactions = useLedgerSelector(
    (state) =>
      state.transactions
        .filter((transaction) => transaction.goalId === goalId)
        .reverse(),
    shallowEqual
  );
  return (
    <section
      aria-labelledby="transactions-history-title"
      className={`${styles.panel} ${
        isCompleted ? styles.completedSurface : styles.activeSurface
      }`}
    >
      <h2 id="transactions-history-title">{t('history.title')}</h2>
      {transactions.length === 0 ? (
        <p className={styles.empty}>{t('history.empty')}</p>
      ) : (
        groupByMonth(transactions).map(({ month, entries }) => (
          <div key={entries[0].id}>
            <h3 className={styles.month}>{formatMonth(month, locale)}</h3>
            <ul className={styles.list}>
              {entries.map((transaction) => {
                const isDeposit = transaction.type === 'deposit';
                const typeLabel = t(
                  isDeposit ? 'history.deposit' : 'history.withdrawal'
                );
                const formattedDate = formatDate(transaction.createdAt, locale);
                const signedAmount = `${isDeposit ? '+' : '-'}${formatMoney(
                  transaction.amount,
                  currency,
                  locale
                )}`;
                return (
                  <li className={styles.item} key={transaction.id}>
                    <div className={styles.details}>
                      <strong>{typeLabel}</strong>
                      <span>{formattedDate}</span>
                    </div>
                    <strong
                      className={isDeposit ? styles.deposit : styles.withdrawal}
                    >
                      {signedAmount}
                    </strong>
                    <DeleteTransactionButton
                      typeLabel={typeLabel}
                      amount={signedAmount}
                      date={formattedDate}
                      ariaLabel={t('history.deleteLabel', {
                        type: t(
                          isDeposit
                            ? 'history.depositObject'
                            : 'history.withdrawalObject'
                        ),
                        amount: signedAmount,
                        date: formattedDate,
                        id: transaction.id,
                      })}
                      transactionId={transaction.id}
                    />
                  </li>
                );
              })}
            </ul>
          </div>
        ))
      )}
    </section>
  );
};
