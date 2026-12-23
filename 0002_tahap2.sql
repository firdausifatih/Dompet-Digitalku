-- Budget hanya untuk kategori pengeluaran
alter table budgets add column type text not null default 'expense' check(type='expense');
alter table budgets add foreign key(category_id,user_id,type) references categories(id,user_id,type);
create view monthly_totals with(security_invoker=true) as select date_trunc('month',date)::date as month,type,category_id,sum(amount) as total from transactions group by 1,2,3;
create view goal_progress with(security_invoker=true) as select g.id,g.name,g.target,g.target_date,coalesce(sum(c.amount),0) as saved from savings_goals g left join savings_contributions c on c.goal_id=g.id group by g.id;
-- Hak akses eksplisit; baris tetap dibatasi RLS
revoke all on profiles,accounts,categories,transactions,budgets,savings_goals,savings_contributions,account_transfers,account_balances,monthly_totals,goal_progress from anon;
grant select,insert,update,delete on profiles,accounts,categories,transactions,budgets,savings_goals,savings_contributions,account_transfers to authenticated;
grant select on account_balances,monthly_totals,goal_progress to authenticated;
