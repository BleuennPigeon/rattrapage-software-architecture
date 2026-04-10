export class PostContent {
  private readonly value: string;

  constructor(input: string) {
    this.validate(input);
    this.value = input.trim();
  }

  private validate(input: string) {
    if (!input || input.trim().length === 0) {
      throw new Error('Content cannot be empty');
    }

    if (input.trim().length > 10000) {
      throw new Error('Content too long (max 10000 chars)');
    }
  }

  public toString() {
    return this.value;
  }
}
