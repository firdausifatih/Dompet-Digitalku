-- Uji lokal: stub skema auth Supabase, lalu jalankan migration dan cek isolasi + saldo
\set ON_ERROR_STOP on
create role anon; create role authenticated;
create schema auth; create table auth.users(id uuid primary key);
create function auth.uid() returns uuid language sql stable as $$ select nullif(current_setting('test.uid',true),'')::uuid $$;
grant usage on schema auth,public to authenticated;
\i supabase/migrations/0001_init.sql
\i supabase/migrations/0002_tahap2.sql
\i supabase/migrations/0003_tahap3.sql
insert into auth.users values('00000000-0000-0000-0000-00000000000a'),('00000000-0000-0000-0000-00000000000b');
set role authenticated; set test.uid='00000000-0000-0000-0000-00000000000a';
insert into accounts(name,type,initial_balance) values('Bank','bank',1000);
insert into transactions(type,amount,category_id,account_id,description,date,payment_method) select 'expense',100,c.id,a.id,'x',current_date,'Tunai' from categories c, accounts a where c.name='Belanja' and a.name='Bank';
insert into account_transfers(from_id,to_id,amount,date) select f.id,t.id,200,current_date from accounts f,accounts t where f.name='Bank' and t.name='Tunai';
select name,balance from account_balances order by name;
select type,total from monthly_totals;
set test.uid='00000000-0000-0000-0000-00000000000b';
select (select count(*) from transactions) tx_b,(select count(*) from account_transfers) transfer_b,(select count(*) from account_balances) rekening_b,(select count(*) from monthly_totals) total_b;
update categories set name=name||'-diretas'; delete from categories; reset role; select count(*) kategori_total, count(*) filter (where name like '%-diretas' and user_id::text like '%a') diretas_milik_a, count(*) filter (where user_id::text like '%a') milik_a_utuh from categories;
