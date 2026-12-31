-- users table
create or replace table public.users (
  id uuid not null,
  name text not null,
  email text not null,
  phone text not null,
  role text not null,
  created_at timestamp with time zone null default now(),
  onboarding_completed boolean null default false,
  notifications_muted boolean not null default false,
  constraint users_pkey primary key (id),
  constraint users_email_key unique (email),
  constraint users_id_fkey foreign KEY (id) references auth.users (id) on delete CASCADE
) TABLESPACE pg_default;

-- user interest table
create or replace table public.user_interests (
  id uuid not null default gen_random_uuid (),
  student_id uuid not null default gen_random_uuid (),
  category text not null,
  created_at timestamp with time zone not null default now(),
  constraint user_interest_pkey primary key (id),
  constraint user_interest_student_id_fkey foreign KEY (student_id) references users (id) on delete CASCADE
) TABLESPACE pg_default;

--point component table
create or replace table public.point_component (
  component_id uuid not null default gen_random_uuid (),
  component_name text not null,
  max_point integer null,
  created_at timestamp with time zone not null default now(),
  constraint point_component_pkey primary key (component_id),
  constraint point_component_component_name_key unique (component_name)
) TABLESPACE pg_default;

-- events table
create or replace table public.events (
  id uuid not null default extensions.uuid_generate_v4 (),
  organizer_id uuid not null,
  title text not null,
  description text null,
  category text not null,
  venue text not null,
  poster_url text null,
  start_date date not null,
  capacity integer not null default 0,
  state text not null default 'Upcoming'::text,
  created_at timestamp without time zone not null default now(),
  points smallint null default '0'::smallint,
  start_time time without time zone not null,
  end_time time without time zone not null,
  point_component uuid null,
  attendance_code text null,
  agenda jsonb null,
  end_date date not null,
  constraint events_pkey primary key (id),
  constraint events_organizer_id_fkey foreign KEY (organizer_id) references users (id) on delete CASCADE,
  constraint events_point_component_fkey foreign KEY (point_component) references point_component (component_id)
) TABLESPACE pg_default;

-- trigger to notify event updated
create or replace trigger trg_event_updated
after
update on events for EACH row
execute FUNCTION notify_event_updated ();

-- registation table
create table public.registrations (
  id uuid not null default gen_random_uuid (),
  event_id uuid not null default gen_random_uuid (),
  student_id uuid not null default gen_random_uuid (),
  attended boolean not null default false,
  registered_at timestamp with time zone not null default now(),
  constraint registration_pkey primary key (id),
  constraint registration_event_id_fkey foreign KEY (event_id) references events (id) on delete CASCADE,
  constraint registration_student_id_fkey foreign KEY (student_id) references users (id) on delete CASCADE
) TABLESPACE pg_default;

-- trigger to notify organizer on join
create or replace trigger trg_notify_organizer_on_join
after INSERT on registrations for EACH row
execute FUNCTION notify_organizer_on_join ();

-- trigger to notify points awarded
create or replace trigger trg_points_awarded
after
update on registrations for EACH row
execute FUNCTION notify_points_awarded ();

-- sent reminder table
create or replace table public.sent_reminders (
  event_id uuid not null default gen_random_uuid (),
  reminder_type text not null,
  sent_at timestamp with time zone not null default now(),
  constraint sent_reminders_pkey primary key (event_id),
  constraint sent_reminders_event_id_fkey foreign KEY (event_id) references events (id) on delete CASCADE
) TABLESPACE pg_default;

-- notifications table
create or replace table public.notifications (
  id uuid not null default gen_random_uuid (),
  user_id uuid not null default gen_random_uuid (),
  title text not null,
  body text null,
  type text null,
  event_id uuid not null default gen_random_uuid (),
  read boolean not null default false,
  created_at timestamp with time zone not null default now(),
  deleted_at timestamp with time zone null,
  constraint notifications_pkey primary key (id),
  constraint notifications_event_id_fkey foreign KEY (event_id) references events (id) on delete CASCADE,
  constraint notifications_user_id_fkey foreign KEY (user_id) references users (id) on delete CASCADE
) TABLESPACE pg_default;

-- trigger to send notifications
create or replace trigger send_notifications
after INSERT on notifications for EACH row
execute FUNCTION supabase_functions.http_request (
  'https://afrnfothgfacbagdsfra.supabase.co/functions/v1/send-push',
  'POST',
  '{"Content-type":"application/json","Authorization":"Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImFmcm5mb3RoZ2ZhY2JhZ2RzZnJhIiwicm9sZSI6InNlcnZpY2Vfcm9sZSIsImlhdCI6MTc4MjgyMzIzNCwiZXhwIjoyMDk4Mzk5MjM0fQ.VXycjN4GZvz3TJ0kVCKPr2XYBMQYsarxkeNtIaMWxyA"}',
  '{}',
  '1000'
);
