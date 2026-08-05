/**
 * Port for realtime notification when a staff email is verified.
 */
export abstract class EmailVerifiedNotifier {
  abstract notify(userId: string): Promise<void>;
}
