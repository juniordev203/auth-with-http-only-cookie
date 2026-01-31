export class ExpiryParser {
  static toSeconds(expiry: string): number {
    const unit = expiry.slice(-1);
    const value = parseInt(expiry.slice(0, -1), 10);

    switch (unit) {
      case 's':
        return value;
      case 'm':
        return value * 60;
      case 'h':
        return value * 3600;
      case 'd':
        return value * 86400;
      default:
        return 604800; // Default 7 days
    }
  }

  static toMilliseconds(expiry: string): number {
    return this.toSeconds(expiry) * 1000;
  }
}
