export async function getRouteParam<T extends Record<string, string | string[] | undefined>>(
  paramsPromise: Promise<T>,
  key: keyof T,
): Promise<string> {
  const params = await paramsPromise;
  const value = params[key];
  if (value === undefined || Array.isArray(value)) {
    throw new Error(`Missing or invalid route parameter: ${String(key)}`);
  }
  return value;
}

export async function getRouteParams<T extends Record<string, string | string[] | undefined>>(
  paramsPromise: Promise<T>,
): Promise<T> {
  return await paramsPromise;
}

export const RouteParamHelper = {
  getParam: getRouteParam,
  getParams: getRouteParams,
} as const;
