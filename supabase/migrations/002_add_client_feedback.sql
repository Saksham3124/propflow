-- Migration: Add client_feedback column and support 'Changes Requested' status

alter table public.proposals
    add column if not exists client_feedback text;

-- Drop existing check constraint if present and re-add with 'Changes Requested'
alter table public.proposals
    drop constraint if exists proposals_status_check;

alter table public.proposals
    add constraint proposals_status_check
    check (status in ('Draft', 'Sent', 'Approved', 'Changes Requested'));
