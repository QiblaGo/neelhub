import { Link } from 'react-router-dom';

export default function PageBanner({ crumb, title, children }) {
  return (
    <section className="banner grid-bg">
      <div className="container">
        <p className="crumb">
          <Link to="/">Home</Link> <span aria-hidden="true">/</span> {crumb}
        </p>
        <h1 className="banner__title">{title}</h1>
        {children && <p className="banner__lead">{children}</p>}
      </div>
    </section>
  );
}
