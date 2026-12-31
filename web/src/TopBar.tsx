import { useState, type ReactNode } from 'react';
import { guideSections } from './content/guide';
import { helpSections } from './content/help';
import { ruleSections } from './content/rules';
import { InfoDialog } from './InfoDialog';
import { RolesDialog } from './RolesDialog';
import type { ServerStatus } from './useServerStatus';

type InfoDialogName = 'rules' | 'roles' | 'help' | 'guide';

interface TopBarProps {
  serverStatus: ServerStatus;
  onOpenRoomList: () => void;
  children: ReactNode;
}

export function TopBar({ serverStatus, onOpenRoomList, children }: TopBarProps) {
  const [openDialog, setOpenDialog] = useState<InfoDialogName | null>(null);
  const closeDialog = () => setOpenDialog(null);
  const menuButton = (label: string, onClick: () => void) => (
    <button type="button" className="menu-button" onClick={onClick}>
      {label}
    </button>
  );

  return (
    <header className="top-bar">
      <nav className="menu">
        {menuButton('Room list', onOpenRoomList)}
        {menuButton('Rules', () => setOpenDialog('rules'))}
        {menuButton('Roles', () => setOpenDialog('roles'))}
        {menuButton('Help', () => setOpenDialog('help'))}
        {menuButton('System', () => setOpenDialog('guide'))}
      </nav>
      <div className="top-bar-right">
        <span className={serverStatus.connected ? 'connection online' : 'connection offline'}>
          {serverStatus.latencyMs !== null ? `${serverStatus.latencyMs} ms` : 'Mất kết nối'}
        </span>
        {children}
      </div>
      {openDialog === 'rules' && <InfoDialog title="Luật chơi" sections={ruleSections} onClose={closeDialog} />}
      {openDialog === 'roles' && <RolesDialog initialRole={null} onClose={closeDialog} />}
      {openDialog === 'help' && <InfoDialog title="Hướng dẫn" sections={helpSections} onClose={closeDialog} />}
      {openDialog === 'guide' && (
        <InfoDialog title="Hệ thống và cách host" sections={guideSections} onClose={closeDialog} />
      )}
    </header>
  );
}
