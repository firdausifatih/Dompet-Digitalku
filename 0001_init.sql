create table profiles(id uuid primary key references auth.users on delete cascade, full_name text, currency text not null default 'IDR', created_at timestamptz not null default now());
create table accounts(id uuid primary key default gen_random_uuid(), user_id uuid not null default auth.uid() references auth.users on delete cascade, name text not null check(length(trim(name))>0), type text not null check(type in('cash','bank','ewallet','savings')), initial_balance numeric(15,2) not null default 0, description text, created_at timestamptz not null default now(), unique(id,user_id));
create table categories(id uuid primary key default gen_random_uuid(), user_id uuid not null default auth.uid() references auth.users on delete cascade, name text not null, type text not null check(type in('income','expense')), created_at timestamptz not null default now(), unique(id,user_id), unique(id,user_id,type), unique(user_id,name,type));
create table transactions(id uuid primary key default gen_random_uuid(), user_id uuid not null default auth.uid() references auth.users on delete cascade, type text not null check(type in('income','expense')), amount numeric(15,2) not null check(amount>0), category_id uuid not null, account_id uuid not null, description text not null, date date not null, payment_method text not null, notes text, created_at timestamptz not null default now(),
 foreign key(category_id,user_id,type) references categories(id,user_id,type), foreign key(account_id,user_id) references accounts(id,user_id));
create table budgets(id uuid primary key default gen_random_uuid(), user_id uuid not null default auth.uid() references auth.users on delete cascade, category_id uuid, month date not null check(extract(day from month)=1), amount numeric(15,2) not null check(amount>0), created_at timestamptz not null default now(), unique nulls not distinct(user_id,category_id,month), foreign key(category_id,user_id) references categories(id,user_id));
create table savings_goals(id uuid primary key default gen_random_uuid(), user_id uuid not null default auth.uid() references auth.users on delete cascade, name text not null, target numeric(15,2) not null check(target>0), target_date date, created_at timestamptz not null default now(), unique(id,user_id));
create table savings_contributions(id uuid primary key default gen_random_uuid(), user_id uuid not null default auth.uid() references auth.users on delete cascade, goal_id uuid not null, amount numeric(15,2) not null check(amount>0), date date not null, created_at timestamptz not null default now(), foreign key(goal_id,user_id) references savings_goals(id,user_id) on delete cascade);
create table account_transfers(id uuid primary key default gen_random_uuid(), user_id uuid not null default auth.uid() references auth.users on delete cascade, from_id uuid not null, to_id uuid not null check(to_id<>from_id), amount numeric(15,2) not null check(amount>0), date date not null, created_at timestamptz not null default now(), foreign key(from_id,user_id) references accounts(id,user_id), foreign key(to_id,user_id) references accounts(id,user_id));
create index on transactions(user_id,date desc);

do $$ declare t text; begin
 foreach t in array array['accounts','categories','transactions','budgets','savings_goals','savings_contributions','account_transfers'] loop
  execute format('alter table %I enable row level security',t);
  execute format('create policy own on %I for all to authenticated using(user_id=auth.uid()) with check(user_id=auth.uid())',t);
 end loop; end $$;
alter table profiles enable row level security;
create policy own on profiles for all to authenticated using(id=auth.uid()) with check(id=auth.uid());

create view account_balances with(security_invoker=true) as select a.id,a.name,a.type,
 a.initial_balance
 +coalesce((select sum(case when type='income' then amount else -amount end) from transactions where account_id=a.id),0)
 +coalesce((select sum(amount) from account_transfers where to_id=a.id),0)
 -coalesce((select sum(amount) from account_transfers where from_id=a.id),0) as balance from accounts a;

create function new_user() returns trigger language plpgsql security definer set search_path=public as $$ begin
 insert into profiles(id) values(new.id);
 insert into categories(user_id,name,type) select new.id,n,'income' from unnest(array['Gaji','Freelance','Usaha','Hasil investasi','Bonus','Pemasukan lain']) n;
 insert into categories(user_id,name,type) select new.id,n,'expense' from unnest(array['Makanan & belanja dapur','Transportasi','Tempat tinggal','Tagihan','Belanja','Hiburan','Kesehatan','Pendidikan','Perjalanan','Langganan','Perawatan diri','Pengeluaran lain']) n;
 insert into accounts(user_id,name,type) values(new.id,'Tunai','cash');
 return new; end $$;
create trigger on_signup after insert on auth.users for each row execute function new_user();
