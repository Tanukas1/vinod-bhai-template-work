import AdminTemplatesView from '@/components/admin/AdminTemplatesView';

export default function AdminWeddingInvitationsPage() {
  return (
    <AdminTemplatesView
      defaultKind="wedding_invitation"
      pageTitle="Wedding Invitation Videos"
      pageSubtitle="Manage all 16 ceremony categories, access tiers, and configurable fields"
    />
  );
}
