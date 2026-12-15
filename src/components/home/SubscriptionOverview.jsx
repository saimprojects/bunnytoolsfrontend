import { ArrowUpRight } from 'lucide-react';
import { Link } from 'react-router-dom';
import './SubscriptionOverview.css';

const groups = [
  { label: 'AI', tools: ['ChatGPT', 'Claude', 'Gemini', 'DeepSeek'] },
  { label: 'Design', tools: ['Canva'] },
  { label: 'Video editing', tools: ['CapCut'] },
];

export default function SubscriptionOverview() {
  return (
    <section className="subscription-overview" aria-labelledby="subscription-overview-title">
      <div className="subscription-overview__layout">
        <div className="subscription-overview__intro">
          <h2 id="subscription-overview-title">Pick a tool. <span>Find your plan.</span></h2>
          <p>See available plans and pricing on each tool’s page.</p>
          <Link className="subscription-overview__browse" to="/products">
            Browse plans <ArrowUpRight aria-hidden="true" size={17} />
          </Link>
        </div>
        <div className="subscription-overview__groups">
          {groups.map(({ label, tools }) => (
            <div className="subscription-overview__group" key={label}>
              <h3>{label}</h3>
              <ul aria-label={`${label} tools`}>
                {tools.map((tool) => <li key={tool}>{tool}</li>)}
              </ul>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
