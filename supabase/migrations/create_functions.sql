-- send event announcement function
CREATE OR REPLACE FUNCTION public.send_event_announcement(p_event_id uuid, p_title text, p_body text)
 RETURNS void
 LANGUAGE plpgsql
 SECURITY DEFINER
AS $function$
begin
  if not exists (select 1 from events where id = p_event_id and organizer_id = auth.uid()) then
    raise exception 'Not authorized';
  end if;

  insert into notifications (user_id, title, body, type, event_id)
  select r.student_id, p_title, p_body, 'organizer_announcement', p_event_id
  from registrations r
  where r.event_id = p_event_id;
end;
$function$

-- get organizer overview function
CREATE OR REPLACE FUNCTION public.get_organizer_overview(p_organizer_id uuid)
 RETURNS TABLE(total_events bigint, total_registrations bigint, total_attended bigint, avg_turnout_rate numeric)
 LANGUAGE sql
 STABLE
AS $function$
  select
    count(distinct e.id),
    count(r.id),
    count(r.id) filter (where r.attended),
    round(case when count(r.id) > 0
      then (count(r.id) filter (where r.attended))::numeric / count(r.id) * 100
      else 0 end, 1)
  from events e
  left join registrations r on r.event_id = e.id
  where e.organizer_id = p_organizer_id;
$function$

-- get registrations by month function
CREATE OR REPLACE FUNCTION public.get_registrations_by_month(p_organizer_id uuid)
 RETURNS TABLE(month_label text, registrations bigint)
 LANGUAGE sql
 STABLE
AS $function$
  select to_char(date_trunc('month', r.registered_at), 'Mon'), count(*)
  from registrations r
  join events e on e.id = r.event_id
  where e.organizer_id = p_organizer_id
    and r.registered_at >= (current_date - interval '6 months')
  group by date_trunc('month', r.registered_at)
  order by date_trunc('month', r.registered_at);
$function$

-- get category breakdown function
CREATE OR REPLACE FUNCTION public.get_category_breakdown(p_organizer_id uuid)
 RETURNS TABLE(category text, event_count bigint, registrations bigint, turnout_rate numeric)
 LANGUAGE sql
 STABLE
AS $function$
  select e.category, count(distinct e.id), count(r.id),
    round(case when count(r.id) > 0
      then (count(r.id) filter (where r.attended))::numeric / count(r.id) * 100
      else 0 end, 1)
  from events e
  left join registrations r on r.event_id = e.id
  where e.organizer_id = p_organizer_id
  group by e.category
  order by count(r.id) desc;
$function$

-- get organizer time slots function
CREATE OR REPLACE FUNCTION public.get_organizer_time_slots(p_organizer_id uuid)
 RETURNS TABLE(day_of_week text, time_bucket text, avg_fill_rate numeric, event_count bigint)
 LANGUAGE sql
 STABLE
AS $function$
  select
    to_char(e.start_date, 'Dy') as day_of_week,
    case
      when extract(hour from e.start_time) < 12 then 'Morning'
      when extract(hour from e.start_time) < 17 then 'Afternoon'
      else 'Evening'
    end as time_bucket,

    round(
      avg(
        (
          select count(*)
          from registrations r
          where r.event_id = e.id
        )::numeric / nullif(e.capacity, 0)
      ) * 100,
      1
    ) as avg_fill_rate,

    count(*) as event_count

  from events e

  where e.organizer_id = p_organizer_id
    and e.end_date <= current_date

  group by 1, 2

  order by 3 desc nulls last;
$function$

-- delete own account function
CREATE OR REPLACE FUNCTION public.delete_own_account()
 RETURNS void
 LANGUAGE plpgsql
 SECURITY DEFINER
AS $function$
begin
  delete from auth.users where id = auth.uid();
end;
$function$

-- generate attendance code function
CREATE OR REPLACE FUNCTION public.generate_attendance_code(p_event_id uuid)
 RETURNS text
 LANGUAGE plpgsql
 SECURITY DEFINER
AS $function$
declare
  new_code text;
begin
  if not exists (select 1 from events where id = p_event_id and organizer_id = auth.uid()) then
    raise exception 'Not authorized';
  end if;

  new_code := upper(substr(md5(random()::text || clock_timestamp()::text), 1, 6));
  update events set attendance_code = new_code where id = p_event_id;
  return new_code;
end;
$function$

-- notify event updated function
CREATE OR REPLACE FUNCTION public.notify_event_updated()
 RETURNS trigger
 LANGUAGE plpgsql
AS $function$begin

  if (new.start_date,new.end_date,new.start_time,new.venue) is distinct from (
    old.start_date,old.end_date,old.start_time,old.venue) then

    insert into notifications (user_id,title,body,type,event_id)
    select
      r.student_id,
      'Event updated',
      new.title || ' details have changed — check the new date, time, and venue.',
      'event_update',
      new.id
    from registrations r
    where r.event_id = new.id;

  end if;

  return new;

end;$function$

-- notify points awarded function
CREATE OR REPLACE FUNCTION public.notify_points_awarded()
 RETURNS trigger
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
DECLARE
  ev record;
BEGIN

  IF NEW.attended = true
     AND (OLD.attended IS DISTINCT FROM true) THEN

    SELECT title, points
    INTO ev
    FROM events
    WHERE id = NEW.event_id;

    IF COALESCE(ev.points, 0) > 0 THEN

      INSERT INTO notifications (
        user_id,
        title,
        body,
        type,
        event_id
      )
      VALUES (
        NEW.student_id,
        'Points awarded',
        'You earned ' ||
        ev.points ||
        ' points for attending "' ||
        ev.title ||
        '".',
        'points_awarded',
        NEW.event_id
      );

    END IF;

  END IF;

  RETURN NEW;

END;
$function$

-- check in attendance function
CREATE OR REPLACE FUNCTION public.check_in_attendance(p_event_id uuid, p_code text)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
AS $function$declare
  ev record;
  reg record;
  event_start timestamptz;
  event_end timestamptz;
begin
  select
    id,
    attendance_code,
    start_date,
    end_date,
    start_time,
    end_time
  into ev
  from events
  where id = p_event_id;

  if ev.id is null then
    return jsonb_build_object(
      'success', false,
      'message', 'Event not found'
    );
  end if;

  event_start :=
  (ev.start_date::text || ' ' || ev.start_time::text || '+08:00')::timestamptz;

  event_end :=
  (ev.end_date::text || ' ' || ev.end_time::text || '+08:00')::timestamptz;

  if now() < event_start then
    return jsonb_build_object(
      'success', false,
      'message', 'Attendance is not available yet. The event has not started.'
    );
  end if;

  if now() > event_end then
    return jsonb_build_object(
      'success', false,
      'message', 'Attendance is closed. The event has ended.'
    );
  end if;

  if ev.attendance_code is null
     or ev.attendance_code <> upper(p_code) then
    return jsonb_build_object(
      'success', false,
      'message', 'This code is invalid or expired'
    );
  end if;

  select id, attended
  into reg
  from registrations
  where event_id = p_event_id
    and student_id = auth.uid();

  if reg.id is null then
    return jsonb_build_object(
      'success', false,
      'message', 'You are not registered for this event'
    );
  end if;

  if reg.attended then
    return jsonb_build_object(
      'success', false,
      'message', 'Attendance already recorded'
    );
  end if;

  update registrations
  set attended = true
  where id = reg.id;

  return jsonb_build_object(
    'success', true,
    'message', 'Attendance recorded'
  );
end;
$function$

-- notify organizer on join function
CREATE OR REPLACE FUNCTION public.notify_organizer_on_join()
 RETURNS trigger
 LANGUAGE plpgsql
 SECURITY DEFINER
AS $function$
declare
  ev record;
  student_name text;
begin
  select title, organizer_id into ev from public.events where id = new.event_id;
  select name into student_name from public.users where id = new.student_id;

  insert into public.notifications (user_id, title, body, type, event_id)
  values (
    ev.organizer_id,
    'New registration',
    coalesce(student_name, 'A student') || ' joined "' || ev.title || '".',
    'new_registration',
    new.event_id
  );
  return new;
end;
$function$

-- update ended events function
CREATE OR REPLACE FUNCTION public.update_ended_events()
 RETURNS void
 LANGUAGE plpgsql
 SECURITY DEFINER
AS $function$
begin
  update events
  set state = 'Ended'
  where end_date < current_date
    and state not in ('Ended', 'Cancelled');
end;
$function$

-- send event reminders function
CREATE OR REPLACE FUNCTION public.send_event_reminders()
 RETURNS void
 LANGUAGE plpgsql
 SECURITY DEFINER
AS $function$
declare
  ev record;
begin
  -- 7-day reminders
  for ev in
    select e.id, e.title from events e
    where e.start_date = current_date + interval '7 days'
      and not exists (select 1 from sent_reminders sr where sr.event_id = e.id and sr.reminder_type = '7day')
  loop
    insert into notifications (user_id, title, body, type, event_id)
    select r.student_id, 'Upcoming in a week', ev.title || ' is happening in 7 days — check it out.', 'event_reminder', ev.id
    from registrations r where r.event_id = ev.id;

    insert into sent_reminders (event_id, reminder_type) values (ev.id, '7day');
  end loop;

  -- 1-day reminders
  for ev in
    select e.id, e.title from events e
    where e.start_date = current_date + interval '1 day'
      and not exists (select 1 from sent_reminders sr where sr.event_id = e.id and sr.reminder_type = '1day')
  loop
    insert into notifications (user_id, title, body, type, event_id)
    select r.student_id, 'Happening tomorrow', ev.title || ' starts tomorrow — don''t forget!', 'event_reminder', ev.id
    from registrations r where r.event_id = ev.id;

    insert into sent_reminders (event_id, reminder_type) values (ev.id, '1day');
  end loop;
end;
$function$

-- grant access to functions for authenticated users
grant execute on function send_event_announcement(uuid, text, text) to authenticated;
grant execute on function get_organizer_overview(uuid) to authenticated;
grant execute on function get_registrations_by_month(uuid) to authenticated;
grant execute on function generate_attendance_code(uuid) to authenticated;
grant execute on function check_in_attendance(uuid, text) to authenticated;
grant execute on function get_organizer_overview(uuid) to authenticated;
grant execute on function get_registrations_by_month(uuid) to authenticated;
grant execute on function get_category_breakdown(uuid) to authenticated;
grant execute on function get_organizer_time_slots(uuid) to authenticated;