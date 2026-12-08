/** Pure availability helpers shared by the browser and the server. */

export type UnavailableRange = {
  roomId: string;
  checkIn: string;
  checkOut: string;
};

/** Half-open interval overlap: [aIn, aOut) intersects [bIn, bOut). */
export function rangesOverlap(
  aIn: string,
  aOut: string,
  bIn: string,
  bOut: string,
): boolean {
  return aIn < bOut && bIn < aOut;
}

export function isRoomBlocked(
  roomId: string,
  checkIn: string,
  checkOut: string,
  ranges: UnavailableRange[],
): boolean {
  return ranges.some(
    (range) =>
      range.roomId === roomId &&
      rangesOverlap(checkIn, checkOut, range.checkIn, range.checkOut),
  );
}
