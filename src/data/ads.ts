// AdSense units for the reserved slots (see DESIGN.md → Ads).
// Create a display ad unit in AdSense for each size, then paste its data-ad-slot ID here.
// A slot with an empty ID renders nothing in production and a dashed placeholder in dev.
export const AD_CLIENT = 'ca-pub-7449684160629766';

export type AdSize = 'leaderboard' | 'rectangle' | 'rail';

export const AD_SLOTS: Record<AdSize, string> = {
	leaderboard: '5512334943',
	rectangle: '6096990003',
	rail: '6230199448',
};
