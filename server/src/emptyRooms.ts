export const emptyRoomLifetimeMs = 5 * 60_000;

export class EmptyRooms {
  private readonly emptySince = new Map<number, number>();

  expiredAt(now: number, roomNumbers: number[], isOccupied: (roomNumber: number) => boolean): number[] {
    const emptyRoomNumbers = roomNumbers.filter((roomNumber) => !isOccupied(roomNumber));
    for (const roomNumber of this.emptySince.keys()) {
      if (!emptyRoomNumbers.includes(roomNumber)) this.emptySince.delete(roomNumber);
    }
    return emptyRoomNumbers.filter((roomNumber) => {
      const since = this.emptySince.get(roomNumber) ?? now;
      this.emptySince.set(roomNumber, since);
      return now - since >= emptyRoomLifetimeMs;
    });
  }
}
