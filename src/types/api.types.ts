// Matches check-my-car-api's global response envelope exactly — same
// backend the customer app talks to (check-my-car-react/src/types/api.types.ts).
export interface ApiEnvelope<T> {
  success: boolean;
  statusCode: number;
  // class-validator returns an array when multiple fields fail
  // validation at once — not just a single string.
  message: string | string[];
  data: T;
  timestamp: string;
}

// Always normalized to a single string by the client's error handling,
// regardless of whether the backend sent one message or several.
export interface ApiError {
  statusCode: number;
  message: string;
}
