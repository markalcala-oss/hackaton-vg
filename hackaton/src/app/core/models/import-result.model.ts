export interface ImportRowError {
  row: number;
  detail: string;
}

export interface ImportResultDto {
  totalProcessed: number;
  successful: number;
  failed: number;
  errors: ImportRowError[];
}
