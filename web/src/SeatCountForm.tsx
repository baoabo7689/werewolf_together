import type { FormEvent } from 'react';
import { seatCountMax, seatCountMin } from '@ww/shared';
import { socket } from './socket';

interface SeatCountFormProps {
  seatCount: number;
  isGameStarted: boolean;
}

export function SeatCountForm({ seatCount, isGameStarted }: SeatCountFormProps) {
  const changeSeatCount = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    socket.emit('changeSeatCount', Number(new FormData(event.currentTarget).get('seatCount')));
  };

  return (
    <form onSubmit={changeSeatCount}>
      <div
        className="seat-count-row"
        title={isGameStarted ? 'Kết thúc ván để đổi số ghế.' : 'Đổi số ghế sẽ đưa mọi người về danh sách chờ.'}
      >
        <label htmlFor="seat-count">Số ghế</label>
        <input
          key={seatCount}
          id="seat-count"
          name="seatCount"
          type="number"
          required
          min={seatCountMin}
          max={seatCountMax}
          defaultValue={seatCount}
          disabled={isGameStarted}
        />
        <button type="submit" className="secondary-button" disabled={isGameStarted}>
          Set
        </button>
      </div>
    </form>
  );
}
