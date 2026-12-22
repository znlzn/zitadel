type Props = {
  darkSrc?: string;
  lightSrc?: string;
  height?: number;
  width?: number;
  /** When set, the logo is a link to this address. */
  href?: string;
};

export function Logo({ lightSrc, darkSrc, height = 40, width = 147.5, href }: Props) {
  const images = (
    <>
      {darkSrc && (
        <div className="hidden dark:flex">
          <img height={height} width={width} src={darkSrc} alt="logo" />
        </div>
      )}
      {lightSrc && (
        <div className="flex dark:hidden">
          <img height={height} width={width} src={lightSrc} alt="logo" />
        </div>
      )}
    </>
  );

  if (!href) {
    return images;
  }

  return (
    <a href={href} data-testid="logo-link" aria-label="Home">
      {images}
    </a>
  );
}
