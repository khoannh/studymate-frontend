// heuristics to determine if an API response indicates success
export function isSuccessResponse(resp) {
  if (!resp) return false;

  // If backend uses numeric code (0 for success, 200, etc.)
  if (typeof resp.code !== 'undefined' && resp.code !== null) {
    const n = Number(resp.code);
    if (!Number.isNaN(n)) {
      return n === 0 || n === 200 || n === 201;
    }
  }

  // If backend uses boolean success flag
  if (typeof resp.success !== 'undefined') return !!resp.success;

  // If backend returns result payload on success
  if (typeof resp.result !== 'undefined') return !!resp.result;

  return false;
}

export default isSuccessResponse;
