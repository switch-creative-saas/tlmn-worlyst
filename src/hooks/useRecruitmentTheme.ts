import { useBrandingStore } from '@/stores/useBrandingStore';

/**
 * useRecruitmentTheme
 * Returns typed brand tokens for all recruitment components.
 * Zero hardcoded colors — everything flows from the org's BrandingSettings.
 */
export function useRecruitmentTheme() {
  const { settings } = useBrandingStore();

  // Compute readable text on primary if not explicitly set
  const textOnPrimary = settings.textOnPrimary || '#FFFFFF';

  // Soft alpha variants for backgrounds / chips
  const primaryAlpha12 = `${settings.primaryColor}1F`;   // ~12% opacity
  const primaryAlpha20 = `${settings.primaryColor}33`;   // ~20% opacity
  const secondaryAlpha12 = `${settings.secondaryColor}1F`;
  const accentAlpha15 = `${settings.accentColor}26`;     // ~15% opacity

  return {
    /** Core brand tokens */
    primary: settings.primaryColor,
    secondary: settings.secondaryColor,
    accent: settings.accentColor,
    textOnPrimary,
    font: settings.font,
    radius: settings.borderRadius,

    /** Organization identity */
    orgName: settings.organizationName,
    orgAcronym: settings.organizationAcronym,
    orgTagline: settings.tagline,
    orgLogo: settings.organizationLogo,
    orgAddress: settings.address,

    /** Derived alpha tints */
    primaryAlpha12,
    primaryAlpha20,
    secondaryAlpha12,
    accentAlpha15,

    /**
     * Pre-built style objects for common patterns.
     * Use these in `style={{ ...theme.styles.primaryBtn }}` etc.
     */
    styles: {
      /** Filled primary button */
      primaryBtn: {
        backgroundColor: settings.primaryColor,
        color: textOnPrimary,
      } as React.CSSProperties,

      /** Ghost/outline button */
      outlineBtn: {
        borderColor: settings.primaryColor,
        color: settings.primaryColor,
        backgroundColor: 'transparent',
      } as React.CSSProperties,

      /** Active nav item */
      navActive: {
        backgroundColor: `${settings.primaryColor}18`,
        color: settings.primaryColor,
      } as React.CSSProperties,

      /** Filled badge */
      badge: {
        backgroundColor: primaryAlpha12,
        color: settings.primaryColor,
      } as React.CSSProperties,

      /** Soft primary surface */
      primarySurface: {
        backgroundColor: settings.primaryColor,
        opacity: 0.1,
      } as React.CSSProperties,

      /** Secondary badge */
      badgeSecondary: {
        backgroundColor: secondaryAlpha12,
        color: settings.secondaryColor,
      } as React.CSSProperties,

      /** Accent badge */
      badgeAccent: {
        backgroundColor: accentAlpha15,
        color: settings.accentColor,
      } as React.CSSProperties,

      /** Solid secondary surface */
      secondarySurface: {
        backgroundColor: settings.secondaryColor,
        color: '#FFFFFF',
      } as React.CSSProperties,

      /** Progress / step indicator fill */
      progressFill: {
        backgroundColor: settings.primaryColor,
      } as React.CSSProperties,

      /** Hover ring focus */
      focusRing: {
        outlineColor: settings.primaryColor,
      } as React.CSSProperties,

      /** Hero gradient using brand colors */
      heroGradient: {
        background: `linear-gradient(135deg, ${settings.secondaryColor} 0%, ${settings.primaryColor} 100%)`,
      } as React.CSSProperties,
    },
  } as const;
}

export type RecruitmentTheme = ReturnType<typeof useRecruitmentTheme>;
