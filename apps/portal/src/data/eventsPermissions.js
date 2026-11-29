/**
 * TuneMavens Event App — Persona & Permission Matrix
 *
 * Governs persona-driven navigation, capabilities, and UI tailoring across
 * all 11 canonical TuneMavens personas plus unauthenticated guests.
 * Strictly adheres to TuneMavens Design Standards (Remix Icons, flat solid accents).
 */

export const EVENT_PERSONAS = [
  {
    id: 'admin',
    label: 'Administrator',
    shortLabel: 'Admin',
    color: '#38bdf8',
    badge: 'FULL CONTROL',
    tagline: 'Platform-wide event moderation, Single-Featured Event pinning, Door QR Ops & Telemetry.',
    defaultTab: 'discover',
  },
  {
    id: 'creator',
    label: 'Creator / Artist',
    shortLabel: 'Creator',
    color: '#22d3ee',
    badge: 'HOST & PERFORMER',
    tagline: 'Launch paid concerts or Free-RSVP showcases, manage Smart CRM guest lists, and link your EPK.',
    defaultTab: 'discover',
  },
  {
    id: 'podcaster',
    label: 'Podcaster / Host',
    shortLabel: 'Podcaster',
    color: '#ec4899',
    badge: 'LIVE TAPING',
    tagline: 'Host live podcast tapings, Q&A salons, and strict +1/+2 listener RSVP gatherings.',
    defaultTab: 'discover',
  },
  {
    id: 'dj',
    label: 'DJ / Curator',
    shortLabel: 'DJ',
    color: '#f59e0b',
    badge: 'CLUB & SET PASSES',
    tagline: 'Publish club nights, curated listening sessions, door QR passes, and multi-talent lineups.',
    defaultTab: 'discover',
  },
  {
    id: 'label',
    label: 'Record Label',
    shortLabel: 'Label',
    color: '#a855f7',
    badge: 'ROSTER EVENTS',
    tagline: 'Coordinate roster tours, industry showcases, VIP press guest lists, and settlement telemetry.',
    defaultTab: 'discover',
  },
  {
    id: 'vc',
    label: 'Tour Venture Capital (VC)',
    shortLabel: 'VC / Investor',
    color: '#14b8a6',
    badge: 'UNDERWRITER',
    tagline: 'Audit live tour velocity, underwrite tour advances, and monitor recoupment waterfall telemetry.',
    defaultTab: 'tour-capital',
  },
  {
    id: 'corporate',
    label: 'Corporate Brand',
    shortLabel: 'Corporate',
    color: '#f97316',
    badge: 'BRAND SPONSOR',
    tagline: 'Sponsor headline tours, activate VIP hospitality lounges, and deploy event brand flights.',
    defaultTab: 'tour-capital',
  },
  {
    id: 'media_house',
    label: 'Media House',
    shortLabel: 'Media House',
    color: '#10b981',
    badge: 'PRESS & BROADCAST',
    tagline: 'Secure press credentials, livestream syndication rights, and broadcast event partnerships.',
    defaultTab: 'discover',
  },
  {
    id: 'supervisor',
    label: 'Music Supervisor',
    shortLabel: 'Supervisor',
    color: '#ec4899',
    badge: 'VIP SHOWCASE',
    tagline: 'RSVP to private industry listening rooms, discover live talent EPKs, and scout sync-ready acts.',
    defaultTab: 'discover',
  },
  {
    id: 'affiliate',
    label: 'Affiliate Partner',
    shortLabel: 'Affiliate',
    color: '#22d3ee',
    badge: '90-DAY ATTRIBUTION',
    tagline: 'Share tracked event & ticket referral links earning 3%–12% commission on every pass sold.',
    defaultTab: 'tour-capital',
  },
  {
    id: 'consumer',
    label: 'Consumer / Fan',
    shortLabel: 'Fan',
    color: '#6366f1',
    badge: 'PASS HOLDER',
    tagline: 'Discover live concerts, book M-Pesa/TunePay/Card tickets, confirm Free RSVPs, and access QR passes.',
    defaultTab: 'discover',
  },
  {
    id: 'guest',
    label: 'Guest Visitor',
    shortLabel: 'Guest',
    color: '#94a3b8',
    badge: 'PUBLIC ACCESS',
    tagline: 'Browse live concerts, explore multi-talent EPKs, and sign in to unlock personalized passes & hosting.',
    defaultTab: 'discover',
  },
];

const ROLE_ALIASES = {
  investor: 'vc',
  media: 'media_house',
  studio: 'supervisor',
};

export const EVENT_PERMISSIONS_BY_ROLE = {
  admin: {
    canDiscover: true,
    canBookTickets: true,
    canRsvp: true,
    canViewMyPasses: true,
    canCreateEvent: true,
    canEditOwnEvent: true,
    canEditAnyEvent: true,
    canFeatureEvent: true,
    canManageGuestList: true,
    canScanDoorPasses: true,
    canSponsorOrUnderwrite: true,
    canAccessAffiliateLinks: true,
    canViewFullTelemetry: true,
  },
  creator: {
    canDiscover: true,
    canBookTickets: true,
    canRsvp: true,
    canViewMyPasses: true,
    canCreateEvent: true,
    canEditOwnEvent: true,
    canEditAnyEvent: false,
    canFeatureEvent: false,
    canManageGuestList: true,
    canScanDoorPasses: true,
    canSponsorOrUnderwrite: false,
    canAccessAffiliateLinks: false,
    canViewFullTelemetry: false,
  },
  podcaster: {
    canDiscover: true,
    canBookTickets: true,
    canRsvp: true,
    canViewMyPasses: true,
    canCreateEvent: true,
    canEditOwnEvent: true,
    canEditAnyEvent: false,
    canFeatureEvent: false,
    canManageGuestList: true,
    canScanDoorPasses: true,
    canSponsorOrUnderwrite: false,
    canAccessAffiliateLinks: false,
    canViewFullTelemetry: false,
  },
  dj: {
    canDiscover: true,
    canBookTickets: true,
    canRsvp: true,
    canViewMyPasses: true,
    canCreateEvent: true,
    canEditOwnEvent: true,
    canEditAnyEvent: false,
    canFeatureEvent: false,
    canManageGuestList: true,
    canScanDoorPasses: true,
    canSponsorOrUnderwrite: false,
    canAccessAffiliateLinks: false,
    canViewFullTelemetry: false,
  },
  label: {
    canDiscover: true,
    canBookTickets: true,
    canRsvp: true,
    canViewMyPasses: true,
    canCreateEvent: true,
    canEditOwnEvent: true,
    canEditAnyEvent: false,
    canFeatureEvent: false,
    canManageGuestList: true,
    canScanDoorPasses: true,
    canSponsorOrUnderwrite: false,
    canAccessAffiliateLinks: false,
    canViewFullTelemetry: true,
  },
  vc: {
    canDiscover: true,
    canBookTickets: true,
    canRsvp: true,
    canViewMyPasses: true,
    canCreateEvent: false,
    canEditOwnEvent: false,
    canEditAnyEvent: false,
    canFeatureEvent: false,
    canManageGuestList: false,
    canScanDoorPasses: false,
    canSponsorOrUnderwrite: true,
    canAccessAffiliateLinks: false,
    canViewFullTelemetry: true,
  },
  corporate: {
    canDiscover: true,
    canBookTickets: true,
    canRsvp: true,
    canViewMyPasses: true,
    canCreateEvent: false,
    canEditOwnEvent: false,
    canEditAnyEvent: false,
    canFeatureEvent: false,
    canManageGuestList: false,
    canScanDoorPasses: false,
    canSponsorOrUnderwrite: true,
    canAccessAffiliateLinks: false,
    canViewFullTelemetry: true,
  },
  media_house: {
    canDiscover: true,
    canBookTickets: true,
    canRsvp: true,
    canViewMyPasses: true,
    canCreateEvent: false,
    canEditOwnEvent: false,
    canEditAnyEvent: false,
    canFeatureEvent: false,
    canManageGuestList: false,
    canScanDoorPasses: false,
    canSponsorOrUnderwrite: true,
    canAccessAffiliateLinks: false,
    canViewFullTelemetry: false,
  },
  supervisor: {
    canDiscover: true,
    canBookTickets: true,
    canRsvp: true,
    canViewMyPasses: true,
    canCreateEvent: false,
    canEditOwnEvent: false,
    canEditAnyEvent: false,
    canFeatureEvent: false,
    canManageGuestList: false,
    canScanDoorPasses: false,
    canSponsorOrUnderwrite: false,
    canAccessAffiliateLinks: false,
    canViewFullTelemetry: false,
  },
  affiliate: {
    canDiscover: true,
    canBookTickets: true,
    canRsvp: true,
    canViewMyPasses: true,
    canCreateEvent: false,
    canEditOwnEvent: false,
    canEditAnyEvent: false,
    canFeatureEvent: false,
    canManageGuestList: false,
    canScanDoorPasses: false,
    canSponsorOrUnderwrite: false,
    canAccessAffiliateLinks: true,
    canViewFullTelemetry: false,
  },
  consumer: {
    canDiscover: true,
    canBookTickets: true,
    canRsvp: true,
    canViewMyPasses: true,
    canCreateEvent: false,
    canEditOwnEvent: false,
    canEditAnyEvent: false,
    canFeatureEvent: false,
    canManageGuestList: false,
    canScanDoorPasses: false,
    canSponsorOrUnderwrite: false,
    canAccessAffiliateLinks: false,
    canViewFullTelemetry: false,
  },
  guest: {
    canDiscover: true,
    canBookTickets: true,
    canRsvp: true,
    canViewMyPasses: false,
    canCreateEvent: false,
    canEditOwnEvent: false,
    canEditAnyEvent: false,
    canFeatureEvent: false,
    canManageGuestList: false,
    canScanDoorPasses: false,
    canSponsorOrUnderwrite: false,
    canAccessAffiliateLinks: false,
    canViewFullTelemetry: false,
  },
};

export function resolveEventPersonaId(sessionUser, simulatedRole = null) {
  if (simulatedRole && EVENT_PERMISSIONS_BY_ROLE[simulatedRole]) {
    return simulatedRole;
  }
  if (!sessionUser) return 'guest';
  const raw = String(sessionUser.role || 'consumer').toLowerCase().trim();
  const normalized = ROLE_ALIASES[raw] || raw;
  return EVENT_PERMISSIONS_BY_ROLE[normalized] ? normalized : 'consumer';
}

export function isTrueAdminUser(sessionUser) {
  if (!sessionUser) return false;
  return Boolean(
    sessionUser.role === 'admin' ||
    sessionUser.is_admin === true ||
    sessionUser.original_role === 'admin' ||
    (Array.isArray(sessionUser.roles) && sessionUser.roles.includes('admin')) ||
    (sessionUser.admin_sandbox === true && (sessionUser.original_role === 'admin' || sessionUser.is_admin === true)) ||
    (typeof localStorage !== 'undefined' && localStorage.getItem('tunemavens_admin_verified') === 'true')
  );
}

export function getEventPermissions(sessionUser, simulatedRole = null) {
  const personaId = resolveEventPersonaId(sessionUser, simulatedRole);
  const persona = EVENT_PERSONAS.find(p => p.id === personaId) || EVENT_PERSONAS[EVENT_PERSONAS.length - 1];
  const permissions = EVENT_PERMISSIONS_BY_ROLE[personaId] || EVENT_PERMISSIONS_BY_ROLE.guest;
  return {
    personaId,
    persona,
    permissions,
    isAdmin: isTrueAdminUser(sessionUser),
    isAuthenticated: Boolean(sessionUser && (sessionUser.id || sessionUser._id || sessionUser.email)),
  };
}
