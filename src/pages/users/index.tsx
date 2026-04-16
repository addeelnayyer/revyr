import { useNavigate } from 'react-router-dom';
import { useUsers } from '@/api/users';
import { PageContainer } from '@/components/layout';
import { DataTable, type Column } from '@/components/data-table';
import { Badge } from '@/components/ui/badge';
import { LoadingSkeleton, EmptyState, ErrorState } from '@/components/states';
import { getInitials } from '@/lib/utils';
import type { User, UserRole, UserStatus } from '@/types';

const roleBadgeVariant: Record<UserRole, 'info' | 'warning' | 'default'> = {
  admin: 'info',
  manager: 'warning',
  agent: 'default',
};

const statusBadgeVariant: Record<UserStatus, 'success' | 'default'> = {
  active: 'success',
  inactive: 'default',
};

export default function UsersPage() {
  const navigate = useNavigate();
  const { data: users, isLoading, isError, refetch } = useUsers();

  const columns: Column<User>[] = [
    {
      key: 'name',
      header: 'User',
      render: (user) => (
        <div className="flex items-center gap-3">
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-blue-100 text-sm font-semibold text-blue-700 dark:bg-blue-900/30 dark:text-blue-400">
            {getInitials(user.name)}
          </div>
          <div>
            <div className="font-medium text-gray-900 dark:text-white">{user.name}</div>
            <div className="text-xs text-gray-500">{user.email}</div>
          </div>
        </div>
      ),
    },
    {
      key: 'department',
      header: 'Department',
      render: (user) => (
        <span className="text-gray-600 dark:text-gray-300">{user.department}</span>
      ),
    },
    {
      key: 'role',
      header: 'Role',
      render: (user) => (
        <Badge variant={roleBadgeVariant[user.role]}>{user.role}</Badge>
      ),
    },
    {
      key: 'status',
      header: 'Status',
      render: (user) => (
        <Badge variant={statusBadgeVariant[user.status]}>{user.status}</Badge>
      ),
    },
    {
      key: 'callCount',
      header: 'Calls',
      render: (user) => (
        <span className="text-gray-600 dark:text-gray-300">{user.callCount}</span>
      ),
    },
  ];

  if (isLoading) return <PageContainer title="Users"><LoadingSkeleton rows={8} /></PageContainer>;
  if (isError) return <PageContainer title="Users"><ErrorState onRetry={() => refetch()} /></PageContainer>;

  return (
    <PageContainer
      title="Users"
      description={`${users?.length ?? 0} team members`}
    >
      {users && users.length > 0 ? (
        <DataTable
          columns={columns}
          data={users}
          keyExtractor={(user) => user.id}
          onRowClick={(user) => navigate(`/users/${user.id}`)}
        />
      ) : (
        <EmptyState title="No users" description="No users have been added yet." />
      )}
    </PageContainer>
  );
}
