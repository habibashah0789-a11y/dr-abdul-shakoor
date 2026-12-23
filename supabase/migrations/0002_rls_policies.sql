-- ============================================================================
-- Row Level Security (RLS) Policies for Supabase PostgreSQL
-- Separates public read access (published/public rows only) from authenticated
-- administrative writes verified against public.admin_users + public.roles.
-- ============================================================================

-- Helper: check if the current Supabase Auth user is an active admin
CREATE OR REPLACE FUNCTION public.is_active_admin(allowed_roles text[] DEFAULT ARRAY['super_admin','content_admin','editor'])
RETURNS boolean
LANGUAGE sql
SECURITY DEFINER
STABLE
AS $$
  SELECT EXISTS (
    SELECT 1
    FROM public.admin_users au
    JOIN public.roles r ON r.id = au.role_id
    WHERE au.auth_user_id = auth.uid()
      AND au.is_active = true
      AND r.name::text = ANY(allowed_roles)
  );
$$;

-- Enable RLS on all tables
DO $$
DECLARE
  tbl text;
  all_tables text[] := ARRAY[
    'roles', 'admin_users', 'audit_logs',
    'academic_profile', 'qualifications', 'career_timeline', 'academic_metrics',
    'awards', 'professional_memberships', 'research_interests', 'technical_skills', 'languages',
    'publication_categories', 'publications', 'publication_authors',
    'research_projects', 'project_publications', 'supervision_records',
    'academic_profiles', 'external_profile_connections', 'integration_sync_logs', 'announcements',
    'patents', 'technology_transfer', 'sustainability_projects',
    'countries', 'institutions', 'collaborations', 'collaboration_projects',
    'event_categories', 'events', 'speaking_engagements', 'journal_reviewer_roles',
    'document_categories', 'documents', 'lab_facilities', 'research_datasets',
    'contact_messages', 'inquiry_attachments', 'email_logs', 'private_references',
    'ai_knowledge_sources', 'ai_usage_logs', 'analytics_events', 'notifications', 'website_settings'
  ];
BEGIN
  FOREACH tbl IN ARRAY all_tables LOOP
    EXECUTE format('ALTER TABLE public.%I ENABLE ROW LEVEL SECURITY;', tbl);
  END LOOP;
END $$;

-- Public READ policies for published/approved portfolio content
CREATE POLICY "public_read_academic_profile" ON public.academic_profile FOR SELECT USING (review_status = 'published');
CREATE POLICY "public_read_qualifications" ON public.qualifications FOR SELECT USING (review_status = 'published');
CREATE POLICY "public_read_career_timeline" ON public.career_timeline FOR SELECT USING (review_status = 'published');
CREATE POLICY "public_read_academic_metrics" ON public.academic_metrics FOR SELECT USING (review_status = 'published');
CREATE POLICY "public_read_awards" ON public.awards FOR SELECT USING (review_status = 'published');
CREATE POLICY "public_read_memberships" ON public.professional_memberships FOR SELECT USING (review_status = 'published' AND public_display = true);
CREATE POLICY "public_read_research_interests" ON public.research_interests FOR SELECT USING (review_status = 'published');
CREATE POLICY "public_read_technical_skills" ON public.technical_skills FOR SELECT USING (review_status = 'published');
CREATE POLICY "public_read_languages" ON public.languages FOR SELECT USING (true);
CREATE POLICY "public_read_pub_categories" ON public.publication_categories FOR SELECT USING (true);
CREATE POLICY "public_read_publications" ON public.publications FOR SELECT USING (review_status = 'published');
CREATE POLICY "public_read_pub_authors" ON public.publication_authors FOR SELECT USING (true);
CREATE POLICY "public_read_projects" ON public.research_projects FOR SELECT USING (review_status = 'published');
CREATE POLICY "public_read_project_pubs" ON public.project_publications FOR SELECT USING (true);
CREATE POLICY "public_read_supervision" ON public.supervision_records FOR SELECT USING (review_status = 'published');
CREATE POLICY "public_read_academic_profiles" ON public.academic_profiles FOR SELECT USING (public_display = true);
CREATE POLICY "public_read_announcements" ON public.announcements FOR SELECT USING (status = 'published');
CREATE POLICY "public_read_patents" ON public.patents FOR SELECT USING (review_status = 'published');
CREATE POLICY "public_read_tech_transfer" ON public.technology_transfer FOR SELECT USING (review_status = 'published');
CREATE POLICY "public_read_sustainability" ON public.sustainability_projects FOR SELECT USING (review_status = 'published');
CREATE POLICY "public_read_countries" ON public.countries FOR SELECT USING (true);
CREATE POLICY "public_read_institutions" ON public.institutions FOR SELECT USING (true);
CREATE POLICY "public_read_collaborations" ON public.collaborations FOR SELECT USING (review_status = 'published');
CREATE POLICY "public_read_collab_projects" ON public.collaboration_projects FOR SELECT USING (true);
CREATE POLICY "public_read_event_categories" ON public.event_categories FOR SELECT USING (true);
CREATE POLICY "public_read_events" ON public.events FOR SELECT USING (review_status = 'published');
CREATE POLICY "public_read_speaking" ON public.speaking_engagements FOR SELECT USING (review_status = 'published');
CREATE POLICY "public_read_reviewer_roles" ON public.journal_reviewer_roles FOR SELECT USING (review_status = 'published');
CREATE POLICY "public_read_doc_categories" ON public.document_categories FOR SELECT USING (true);
CREATE POLICY "public_read_public_documents" ON public.documents FOR SELECT USING (visibility = 'public');
CREATE POLICY "public_read_lab_facilities" ON public.lab_facilities FOR SELECT USING (visibility = 'public');
CREATE POLICY "public_read_public_datasets" ON public.research_datasets FOR SELECT USING (visibility = 'public');
CREATE POLICY "public_read_ai_sources" ON public.ai_knowledge_sources FOR SELECT USING (is_approved = true);
CREATE POLICY "public_read_settings" ON public.website_settings FOR SELECT USING (true);

-- Strict PRIVATE tables: NO public SELECT policy (service_role or active admin only)
-- roles, admin_users, audit_logs, external_profile_connections, integration_sync_logs,
-- contact_messages, inquiry_attachments, email_logs, private_references,
-- ai_usage_logs, analytics_events, notifications

-- Admin READ/WRITE policies on sensitive tables
CREATE POLICY "admin_manage_roles" ON public.roles FOR ALL USING (public.is_active_admin(ARRAY['super_admin']));
CREATE POLICY "admin_manage_users" ON public.admin_users FOR ALL USING (public.is_active_admin(ARRAY['super_admin']));
CREATE POLICY "admin_read_audit_logs" ON public.audit_logs FOR SELECT USING (public.is_active_admin(ARRAY['super_admin']));
CREATE POLICY "admin_manage_connections" ON public.external_profile_connections FOR ALL USING (public.is_active_admin(ARRAY['super_admin']));
CREATE POLICY "admin_read_sync_logs" ON public.integration_sync_logs FOR SELECT USING (public.is_active_admin(ARRAY['super_admin','content_admin']));
CREATE POLICY "admin_manage_inquiries" ON public.contact_messages FOR ALL USING (public.is_active_admin(ARRAY['super_admin','content_admin']));
CREATE POLICY "admin_manage_attachments" ON public.inquiry_attachments FOR ALL USING (public.is_active_admin(ARRAY['super_admin','content_admin']));
CREATE POLICY "admin_read_email_logs" ON public.email_logs FOR SELECT USING (public.is_active_admin(ARRAY['super_admin','content_admin']));
CREATE POLICY "admin_manage_references" ON public.private_references FOR ALL USING (public.is_active_admin(ARRAY['super_admin']));
CREATE POLICY "admin_read_analytics" ON public.analytics_events FOR SELECT USING (public.is_active_admin(ARRAY['super_admin','content_admin']));
CREATE POLICY "admin_manage_notifications" ON public.notifications FOR ALL USING (public.is_active_admin(ARRAY['super_admin','content_admin']));
CREATE POLICY "admin_read_ai_logs" ON public.ai_usage_logs FOR SELECT USING (public.is_active_admin(ARRAY['super_admin','content_admin']));

-- Content admin write access on domain tables
CREATE POLICY "content_admin_write_publications" ON public.publications FOR ALL USING (public.is_active_admin(ARRAY['super_admin','content_admin','editor']));
CREATE POLICY "content_admin_write_projects" ON public.research_projects FOR ALL USING (public.is_active_admin(ARRAY['super_admin','content_admin','editor']));
CREATE POLICY "content_admin_write_announcements" ON public.announcements FOR ALL USING (public.is_active_admin(ARRAY['super_admin','content_admin','editor']));
CREATE POLICY "content_admin_write_events" ON public.events FOR ALL USING (public.is_active_admin(ARRAY['super_admin','content_admin','editor']));
CREATE POLICY "content_admin_write_documents" ON public.documents FOR ALL USING (public.is_active_admin(ARRAY['super_admin','content_admin']));
CREATE POLICY "content_admin_write_timeline" ON public.career_timeline FOR ALL USING (public.is_active_admin(ARRAY['super_admin','content_admin','editor']));
CREATE POLICY "content_admin_write_qualifications" ON public.qualifications FOR ALL USING (public.is_active_admin(ARRAY['super_admin','content_admin']));
CREATE POLICY "content_admin_write_metrics" ON public.academic_metrics FOR ALL USING (public.is_active_admin(ARRAY['super_admin','content_admin']));
CREATE POLICY "content_admin_write_profile" ON public.academic_profile FOR ALL USING (public.is_active_admin(ARRAY['super_admin','content_admin']));
CREATE POLICY "content_admin_write_academic_profiles" ON public.academic_profiles FOR ALL USING (public.is_active_admin(ARRAY['super_admin','content_admin']));
CREATE POLICY "content_admin_write_settings" ON public.website_settings FOR ALL USING (public.is_active_admin(ARRAY['super_admin']));
