import AdminTemplatesView from '@/components/admin/AdminTemplatesView';

export default function AdminVideosPage() {
  return (
    <AdminTemplatesView
      defaultKind="video"
      pageTitle="Video Templates"
      pageSubtitle="Manage reels, product showcases, intros, and motion assets"
    />
  );
}
