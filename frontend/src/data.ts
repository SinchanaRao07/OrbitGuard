export type OrbitalObject = { id: string; name: string; kind: 'Satellite' | 'Debris'; altitude: number; inclination: number; speed: number; risk: 'Low' | 'Moderate' | 'High'; };
export const objects: OrbitalObject[] = [
 { id:'SAT-204', name:'Asteria-4', kind:'Satellite', altitude:542, inclination:53.2, speed:7.61, risk:'Moderate' },
 { id:'DEB-8821', name:'Fragment 8821', kind:'Debris', altitude:548, inclination:53.4, speed:7.58, risk:'High' },
 { id:'SAT-119', name:'OrbCom-12', kind:'Satellite', altitude:720, inclination:98.1, speed:7.45, risk:'Low' },
 { id:'DEB-1930', name:'Fragment 1930', kind:'Debris', altitude:561, inclination:51.8, speed:7.59, risk:'Moderate' },
 { id:'SAT-331', name:'TerraWatch', kind:'Satellite', altitude:610, inclination:97.6, speed:7.52, risk:'Low' },
];
export const alerts = [
 { id:'ALT-01', object:'Asteria-4 / Fragment 8821', approach:'0.84 km', window:'00:18:42', risk:'High' as const, action:'Review maneuver' },
 { id:'ALT-02', object:'OrbCom-12 / Fragment 1930', approach:'3.21 km', window:'02:41:10', risk:'Moderate' as const, action:'Continue monitoring' },
 { id:'ALT-03', object:'TerraWatch / Fragment 7710', approach:'8.60 km', window:'06:12:05', risk:'Low' as const, action:'Nominal' },
];
