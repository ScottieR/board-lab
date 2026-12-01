// The game's one font is embedded in the bundle as a data URL (nothing is fetched at runtime).
declare module "*.woff2?inline" {
  const url: string;
  export default url;
}
