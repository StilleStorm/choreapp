/**
 * Ignores taps for a moment after a button is swapped for another one in the
 * same spot. A child's fast double tap on "Gotowe!" in a pack would otherwise
 * land on "Do albumu", which appears right where "Gotowe!" was.
 */
export class TapGuard {
  #until = 0;

  constructor(
    private readonly ms = 450,
    private readonly now: () => number = () => Date.now(),
  ) {}

  /** Call when the new buttons appear. */
  arm(): void {
    this.#until = this.now() + this.ms;
  }

  /** False while the second tap of a double tap could still arrive. */
  get ready(): boolean {
    return this.now() >= this.#until;
  }
}
