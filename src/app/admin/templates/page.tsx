import AdminTemplatesView from '@/components/admin/AdminTemplatesView';

export default function AdminAllTemplatesPage() {
  return (
    <AdminTemplatesView
      defaultKind="all"
      pageTitle="All Platform Templates"
      pageSubtitle="Central management for graphic, video, and wedding invitation templates"
    />
  );
}
