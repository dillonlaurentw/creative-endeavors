-- Checks for industries, applications and the Fund's investors in
-- supabase/setup.sql (section 7). Creates its own test accounts and rolls back.
-- Run against a test database with setup.sql applied (see README → Tests).
\set ON_ERROR_STOP 1
begin;
insert into auth.users values
 ('11111111-1111-1111-1111-111111111111', 'platform-admin@example.com', now()),
 ('33333333-3333-3333-3333-333333333333', 'someone@example.com', now());
insert into ce_admins (email) values ('platform-admin@example.com') on conflict do nothing;

-- Admin: add a hidden industry, partners, an investor.
set local role authenticated;
select set_config('request.jwt.claims', '{"sub":"11111111-1111-1111-1111-111111111111","role":"authenticated"}', true);
do $$
declare music uuid; hidden uuid;
begin
  assert public.ce_is_admin(), 'admin is admin';
  select id into music from ce_industries where slug = 'music';
  assert music is not null, 'starting industries are there';
  insert into ce_industries (slug, name) values ('test-hidden', 'Hidden Industry') returning id into hidden;
  insert into ce_partners (name, kind, offers, industry_id, published) values ('Test Label', 'Record label', 'A&R and artist access', music, true);
  insert into ce_partners (name, industry_id, published) values ('Secret Partner', music, false);
  insert into ce_fund_investors (name, firm, industry_id, commitment, status) values ('Ivy Investor', 'Studio Co', music, 250000, 'committed');
  begin
    insert into ce_industries (slug, name) values ('Bad Slug!', 'x');
    assert false, 'bad slug allowed';
  exception when check_violation then null;
  end;
  begin
    insert into ce_fund_investors (name, status) values ('x', 'maybe');
    assert false, 'unknown investor status allowed';
  exception when check_violation then null;
  end;
end $$;

-- The public: sees published industries and partners, can apply, can't read
-- applications or investors.
set local role anon;
select set_config('request.jwt.claims', '{"role":"anon"}', true);
do $$
declare n int;
begin
  assert not exists (select 1 from ce_industries where slug = 'test-hidden'), 'public sees hidden industry';
  assert exists (select 1 from ce_industries where slug = 'music'), 'public sees published industry';
  assert exists (select 1 from ce_partners where name = 'Test Label'), 'public sees published partner';
  assert not exists (select 1 from ce_partners where name = 'Secret Partner'), 'public sees hidden partner';

  perform ce_apply('program', 'music', 'Ada Founder', ' Ada@Example.com ', 'Ada Co', 'https://ada.example', 'Building a tool for producers.');
  perform ce_apply('fund', null, 'Ben Founder', 'ben@example.com', null, '', 'Raising for a fashion platform.');
  perform ce_apply('partner', 'test-hidden', 'Cy Firm', 'cy@example.com', 'Cy Studios', null, 'We want to partner.');
  perform ce_apply('program', 'other', 'Dee Founder', 'dee@example.com', null, null, 'A tool for sports media.', ' Sports media ');
  perform ce_apply('investor', 'music', 'Eve Investor', 'eve@example.com', 'Eve Mgmt', null, 'Managed artists for ten years.', null,
    '{"What you do in the industry": "Artist manager", "How would you want to be involved?": "Investing, Introductions"}'::jsonb);
  begin
    perform ce_apply('fund', null, 'x', 'x@example.com', null, null, 'x', null, '["not", "an", "object"]'::jsonb);
    assert false, 'non-object answers allowed';
  exception when raise_exception then null;
  end;
  begin
    perform ce_apply('grant', null, 'x', 'x@example.com', null, null, 'x');
    assert false, 'unknown kind allowed';
  exception when raise_exception then null;
  end;
  begin
    perform ce_apply('fund', null, 'x', 'not-an-email', null, null, 'x');
    assert false, 'bad email allowed';
  exception when check_violation then null;
  end;
  begin
    perform ce_apply('fund', null, 'x', 'x@example.com', null, 'ftp://nope', 'x');
    assert false, 'bad website allowed';
  exception when check_violation then null;
  end;
  begin
    perform ce_apply('fund', null, 'x', 'x@example.com', null, null, '   ');
    assert false, 'empty application allowed';
  exception when check_violation then null;
  end;
  -- Five a day per email, then refused.
  perform ce_apply('fund', null, 'Ada', 'ada@example.com', null, null, 'again') from generate_series(1, 4);
  begin
    perform ce_apply('fund', null, 'Ada', 'ADA@example.com', null, null, 'one too many');
    assert false, 'sixth application in a day allowed';
  exception when raise_exception then null;
  end;

  begin
    select count(*) into n from ce_applications;
    assert false, 'public can read applications';
  exception when insufficient_privilege then null;
  end;
  begin
    select count(*) into n from ce_fund_investors;
    assert false, 'public can read investors';
  exception when insufficient_privilege then null;
  end;
  begin
    insert into ce_applications (kind, name, email, about) values ('fund', 'x', 'x@example.com', 'x');
    assert false, 'public can write applications directly';
  exception when insufficient_privilege then null;
  end;
end $$;

-- A signed-in non-admin: same as the public.
set local role authenticated;
select set_config('request.jwt.claims', '{"sub":"33333333-3333-3333-3333-333333333333","role":"authenticated"}', true);
do $$
begin
  assert not public.ce_is_admin(), 'someone is not admin';
  assert (select count(*) from ce_applications) = 0, 'non-admin reads applications';
  assert (select count(*) from ce_fund_investors) = 0, 'non-admin reads investors';
  assert not exists (select 1 from ce_industries where slug = 'test-hidden'), 'non-admin sees hidden industry';
  update ce_industries set name = 'Hacked' where slug = 'music';
  assert (select name from ce_industries where slug = 'music') = 'Music', 'non-admin changed an industry';
end $$;

-- Admin again: reads everything the public sent.
select set_config('request.jwt.claims', '{"sub":"11111111-1111-1111-1111-111111111111","role":"authenticated"}', true);
do $$
declare r record;
begin
  assert (select count(*) from ce_applications) = 9, 'admin sees all applications';
  assert (select answers->>'What you do in the industry' from ce_applications where name = 'Eve Investor') = 'Artist manager', 'investor answers kept';
  assert (select kind from ce_applications where name = 'Eve Investor') = 'investor', 'investor kind kept';
  assert (select industry_other from ce_applications where email = 'dee@example.com') = 'Sports media', 'unlisted industry kept';
  assert (select industry_other from ce_applications where email = 'ada@example.com' and industry_id is not null) is null, 'no other text for a listed industry';
  select * into r from ce_applications where name = 'Ada Founder';
  assert r.email = 'ada@example.com' and r.status = 'new' and r.industry_id = (select id from ce_industries where slug = 'music'), 'program application stored';
  select * into r from ce_applications where name = 'Ben Founder';
  assert r.website is null and r.company is null and r.industry_id is null, 'fund application stored, blanks are empty';
  select * into r from ce_applications where name = 'Cy Firm';
  assert r.industry_id is null, 'a hidden industry is not attached';
  update ce_applications set status = 'reviewing', notes = 'Call next week' where name = 'Ada Founder';
  assert (select count(*) from ce_fund_investors) = 1, 'admin sees investors';
end $$;

do $$ begin raise notice 'ALL PLATFORM CHECKS PASSED'; end $$;
rollback;
