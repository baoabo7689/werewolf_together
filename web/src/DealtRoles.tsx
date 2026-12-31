import { isDead, type DealtRole, type GamePhase } from '@ww/shared';
import { roleNameOf } from './content/roles';

export function DealtRoles({ phase, dealtRoles }: { phase: GamePhase; dealtRoles: DealtRole[] }) {
  if (dealtRoles.length === 0) return null;
  return (
    <section className="game-roles dealt-roles">
      <h3>Vai của mọi người ({dealtRoles.length})</h3>
      <ul>
        {dealtRoles.map(({ playerName, card }, index) => (
          <li key={index}>
            <span>
              {isDead(phase, playerName) && '💀 '}
              {playerName}: {roleNameOf(card)}
            </span>
          </li>
        ))}
      </ul>
    </section>
  );
}
