// SOURCE: written new — ApiError + errorBody mengikuti kontrak B1-01 (kode/status) tanpa padanan adopt/*.
export class ApiError extends Error {
  readonly status: number;
  readonly code: string;
  constructor(status: number, code: string, message: string) {
    super(message);
    this.name = "ApiError";
    this.status = status;
    this.code = code;
  }
}

export const apiError = (status: number, code: string, message: string) =>
  new ApiError(status, code, message);

export const errors = {
  noToken: () => apiError(401, "NO_TOKEN", "Header Authorization: Bearer <token> wajib diisi."),
  invalidToken: () => apiError(401, "INVALID_TOKEN", "Token tidak dikenal atau sudah kedaluwarsa."),
  forbidden: () => apiError(403, "FORBIDDEN", "Token bukan milik trip ini."),
  roleLocked: () => apiError(403, "ROLE_LOCKED", "Hanya ADULT yang dapat melakukan aksi ini."),
  tripNotFound: (id: string) => apiError(404, "TRIP_NOT_FOUND", `Trip ${id} tidak ditemukan.`),
  itemNotFound: () => apiError(404, "ITEM_NOT_FOUND", "Item tidak ditemukan di trip ini."),
  stopNotFound: () => apiError(404, "STOP_NOT_FOUND", "Stop tidak ditemukan di trip ini."),
  codeNotFound: (code: string) => apiError(404, "CODE_NOT_FOUND", `Kode ${code} tidak cocok dengan trip mana pun.`),
  memberNotFound: () => apiError(404, "MEMBER_NOT_FOUND", "Member tidak ada di roster kode itu."),
  notFound: () => apiError(404, "NOT_FOUND", "Path tidak dikenal."),
  methodNotAllowed: () => apiError(405, "METHOD_NOT_ALLOWED", "Method tidak diizinkan untuk path ini."),
  validation: (message: string) => apiError(400, "VALIDATION", message),
  apiErrorUpstream: (message: string) => apiError(502, "UPSTREAM", message),
  payloadTooLarge: () => apiError(413, "PAYLOAD_TOO_LARGE", "Body melebihi 2 MB."),
  invalidTransition: (message: string) => apiError(409, "INVALID_TRANSITION", message),
  conflict: (code: string, message: string) => apiError(409, code, message),
};

export function errorBody(error: ApiError): { error: { code: string; message: string } } {
  return { error: { code: error.code, message: error.message } };
}
