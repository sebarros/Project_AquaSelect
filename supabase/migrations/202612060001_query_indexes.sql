CREATE INDEX IF NOT EXISTS idx_aquaselect_app_candidate ON public.applications (candidate_id);
CREATE INDEX IF NOT EXISTS idx_aquaselect_app_vacancy ON public.applications (vacancy_id);
CREATE INDEX IF NOT EXISTS idx_aquaselect_cv_candidate_uploaded ON public.cv_documents (candidate_id, uploaded_at DESC, id DESC);
CREATE INDEX IF NOT EXISTS idx_aquaselect_user_correo_upper ON public.app_users (upper(correo));
ANALYZE public.applications;
ANALYZE public.cv_documents;
ANALYZE public.app_users;
