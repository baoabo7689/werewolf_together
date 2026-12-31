import { useState } from 'react';
import { roleCardUrl, roleThumbnailUrl } from './content/roleImages';
import { roles, type Role } from './content/roles';
import { Modal } from './Modal';

const rolesPerPage = 18;
const pageCount = Math.ceil(roles.length / rolesPerPage);

interface RoleDetailProps {
  role: Role;
  backLabel: string;
  onBack: () => void;
}

export function RoleDetail({ role, backLabel, onBack }: RoleDetailProps) {
  const textBlocks = [
    { heading: 'Luật', lines: role.rules },
    { heading: 'Chi tiết', lines: role.details },
    { heading: 'Mẹo chơi', lines: role.tips },
  ];

  return (
    <div className="role-detail">
      <img src={roleCardUrl(role.card)} alt={`Lá bài ${role.name}`} width={771} height={1088} />
      <div className="role-text">
        <button type="button" className="secondary-button" autoFocus onClick={onBack}>
          {backLabel}
        </button>
        <h3>{role.name}</h3>
        <p className="muted">
          {role.group}
          {role.alias && ` · Tên khác: ${role.alias}`}
        </p>
        {textBlocks.map(
          ({ heading, lines }) =>
            lines && (
              <section key={heading}>
                <h4>{heading}</h4>
                {lines.map((line) => (
                  <p key={line}>{line}</p>
                ))}
              </section>
            ),
        )}
      </div>
    </div>
  );
}

export function RolesDialog({ initialRole, onClose }: { initialRole: Role | null; onClose: () => void }) {
  const [pageIndex, setPageIndex] = useState(0);
  const [selectedRole, setSelectedRole] = useState(initialRole);
  const firstRoleIndex = pageIndex * rolesPerPage;

  return (
    <Modal title={`Vai trò (${roles.length})`} isWide onClose={onClose}>
      {selectedRole && <RoleDetail role={selectedRole} backLabel="← Danh sách" onBack={() => setSelectedRole(null)} />}
      <div className="role-pages" hidden={selectedRole !== null}>
        <ul className="role-grid" key={pageIndex}>
          {roles.slice(firstRoleIndex, firstRoleIndex + rolesPerPage).map((role) => (
            <li key={role.card}>
              <button type="button" onClick={() => setSelectedRole(role)}>
                <img src={roleThumbnailUrl(role.card)} alt="" width={300} height={423} />
                <strong>{role.name}</strong>
                <span className="muted">{role.group}</span>
              </button>
            </li>
          ))}
        </ul>
        <nav className="role-paging">
          <button type="button" disabled={pageIndex === 0} onClick={() => setPageIndex(pageIndex - 1)}>
            ← Trước
          </button>
          <span>
            Trang {pageIndex + 1}/{pageCount}
          </span>
          <button type="button" disabled={pageIndex === pageCount - 1} onClick={() => setPageIndex(pageIndex + 1)}>
            Sau →
          </button>
        </nav>
      </div>
    </Modal>
  );
}
