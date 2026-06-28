import { FiTrendingUp, FiStar, FiHeart, FiMapPin, FiThumbsUp } from 'react-icons/fi';

const LABEL_CONFIG = {
  'Top Rated':       { icon: FiStar,      color: '#FBBF24', bg: 'rgba(251,191,36,0.12)',  border: 'rgba(251,191,36,0.25)' },
  'Trending':        { icon: FiTrendingUp, color: '#F97316', bg: 'rgba(249,115,22,0.12)', border: 'rgba(249,115,22,0.25)' },
  'Matches Your Taste': { icon: FiHeart, color: '#EC4899', bg: 'rgba(236,72,153,0.12)',  border: 'rgba(236,72,153,0.25)' },
  'Nearby':          { icon: FiMapPin,    color: '#0D9488', bg: 'rgba(13,148,136,0.12)',  border: 'rgba(13,148,136,0.25)' },
  'Popular':         { icon: FiThumbsUp,  color: '#60A5FA', bg: 'rgba(96,165,250,0.12)',  border: 'rgba(96,165,250,0.25)' },
  'Recommended':     { icon: FiStar,      color: '#94A3B8', bg: 'rgba(148,163,184,0.12)', border: 'rgba(148,163,184,0.25)' },
};

export default function RecommendationBadge({ label }) {
  const config = LABEL_CONFIG[label] || LABEL_CONFIG['Recommended'];
  const Icon = config.icon;

  return (
    <span style={{
      display: 'inline-flex', alignItems: 'center', gap: 4,
      padding: '3px 8px', borderRadius: 999,
      fontSize: 10, fontWeight: 600,
      color: config.color,
      background: config.bg,
      border: `1px solid ${config.border}`,
    }}>
      <Icon size={9} /> {label}
    </span>
  );
}
