export const tables=["food_entries","water_entries","workout_sets","body_measurements","food_expenses","tasks","ai_notes","user_settings"];
const base=(t:string,cols:string)=>`create table if not exists public.${t}(id uuid primary key default gen_random_uuid(),user_id uuid not null default auth.uid() references auth.users on delete cascade,day date not null default (now() at time zone 'Asia/Kuala_Lumpur')::date,${cols},created_at timestamptz not null default now(),updated_at timestamptz not null default now());
create index if not exists ${t}_user_day on public.${t}(user_id,day);
create or replace trigger ${t}_touch before update on public.${t} for each row execute function public.touch();`;
const n=(c:string)=>`${c} numeric not null default 0 check(${c}>=0)`;
export const sql=[
"create or replace function public.touch() returns trigger language plpgsql as $$begin new.updated_at=now();return new;end$$;",
base("food_entries",`name text not null,meal text not null default 'Breakfast',time time,servings numeric not null default 1 check(servings>0),${n("calories")},${n("protein")},${n("carbs")},${n("fat")},${n("cost")},notes text`),
base("water_entries",n("ml")),
base("workout_sets",`exercise text not null,category text,${n("sets")},${n("reps")},${n("weight_kg")},${n("minutes")},notes text`),
base("body_measurements",`${n("weight_kg")},waist_cm numeric,chest_cm numeric,arm_cm numeric,thigh_cm numeric,body_fat numeric`),
base("food_expenses",`item text not null,${n("amount")}`),
base("tasks","title text not null,time time,done boolean not null default false"),
base("ai_notes","kind text not null,content text not null"),
base("user_settings",`${n("calories")},${n("protein")},${n("carbs")},${n("fat")},${n("water_ml")},${n("budget")},unique(user_id)`),
...tables.map(t=>`alter table public.${t} enable row level security;
drop policy if exists own on public.${t};
create policy own on public.${t} for all to authenticated using(user_id=auth.uid()) with check(user_id=auth.uid());
grant select,insert,update,delete on public.${t} to authenticated;`),
`create or replace function public.rls_status() returns table(name text,rls boolean) language sql security definer set search_path='' as $$select c.relname::text,c.relrowsecurity from pg_catalog.pg_class c join pg_catalog.pg_namespace s on s.oid=c.relnamespace where s.nspname='public' and c.relkind='r'$$;`
].join("\n");
