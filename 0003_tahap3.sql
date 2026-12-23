alter table categories add column color text not null default '#059669' check(color ~ '^#[0-9a-fA-F]{6}$');
