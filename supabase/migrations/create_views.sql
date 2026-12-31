-- attendee details view
create view public.attendee_details as
select
  registrations.id as registration_id,
  registrations.event_id,
  registrations.student_id,
  registrations.attended,
  registrations.registered_at,
  users.id as profile_id,
  users.name as student_name,
  users.email as student_email
from
  registrations
  join users on registrations.student_id = users.id;

-- event details view
create or replace view public.event_details as
select
  events.id,
  events.organizer_id,
  events.title,
  events.description,
  events.category,
  events.venue,
  events.poster_url,
  events.start_date,
  events.capacity,
  events.state,
  events.created_at,
  events.points,
  events.start_time,
  events.end_time,
  events.point_component,
  events.attendance_code,
  events.agenda,
  events.end_date,
  users.name as organizer_name
from
  events
  join users on events.organizer_id = users.id;

-- organizer event details view
create or replace view public.organizer_event_details as
select
  events.id,
  events.organizer_id,
  events.title,
  events.description,
  events.category,
  events.venue,
  events.poster_url,
  events.start_date,
  events.capacity,
  events.state,
  events.created_at,
  events.points,
  events.start_time,
  events.end_time,
  events.point_component,
  events.attendance_code,
  events.agenda,
  events.end_date,
  users.name as organizer_name,
  count(registrations.id) as attendee_count
from
  events
  join users on events.organizer_id = users.id
  left join registrations on events.id = registrations.event_id
group by
  events.id,
  users.name;

  