
// A simple object to control feature access.
// In a real-world scenario, this might come from a remote config service.
export const featureFlags = {
  // Set to true to require user to be signed in to use the PSD conversion feature.
  psdConversionRequiresAuth: false,
  // Set to true to require user to be signed in to use the DXF conversion feature.
  dxfConversionRequiresAuth: false,
};
