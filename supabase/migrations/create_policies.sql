-- user table policies
alter table public.users enable row level security;
create policy insert_user on public.users for INSERT to authenticated with check ((auth.uid() = id));
create policy select_user on public.users for SELECT to authenticated using ((auth.uid() = id));
create policy update_user on public.users for UPDATE to authenticated using ((auth.uid() = id)) with check ((auth.uid() = id));

-- user interests table policies
alter table public.user_interests enable row level security;
create policy manage_interest on public.user_interests for ALL to authenticated using ((student_id = auth.uid())) with check ((student_id = auth.uid()));

-- events table policies
alter table public.events enable row level security;
create policy create_event on public.events for INSERT with check ((auth.uid() = organizer_id));
create policy delete_events on public.events for DELETE using ((auth.uid() = organizer_id));
create policy update_events on public.events for UPDATE using ((auth.uid() = organizer_id));
create policy view_events_org on public.events for SELECT to authenticated using ((auth.uid() = organizer_id));

-- notifications table policies
alter table public.notifications enable row level security;
create policy insert_notifications on public.notifications for INSERT to authenticated with check ((user_id = auth.uid()));
create policy update_notifications on public.notifications for UPDATE to authenticated using ((user_id = auth.uid())) with check ((user_id = auth.uid()));
create policy view_notifications on public.notifications for SELECT to authenticated using ((user_id = auth.uid()));

-- point component table policies
alter table public.point_component enable row level security;
create policy select_point_component on public.point_component for SELECT to authenticated using (true);

-- registrations table policies
create policy delete_registration on public.registrations for DELETE to authenticated using ((student_id = auth.uid()));
create policy insert_registration on public.registrations for INSERT to authenticated with check ((student_id = auth.uid()));
create policy update_registration on public.registrations for UPDATE to authenticated using ((EXISTS ( SELECT 1
   FROM events
  WHERE ((events.id = registrations.event_id) AND (events.organizer_id = auth.uid()))))) with check ((EXISTS ( SELECT 1
   FROM events
  WHERE ((events.id = registrations.event_id) AND (events.organizer_id = auth.uid())))))
create policy view_registration_org on public.registrations for SELECT to authenticated using ((EXISTS ( SELECT 1
   FROM events
  WHERE ((events.id = registrations.event_id) AND (events.organizer_id = auth.uid())))));

  alter table public.registrations enable row level security;
create policy view_registration_student on public.registrations for SELECT to authenticated using ((student_id = auth.uid()));